import unittest
import sys
import tempfile
import json
from unittest.mock import patch
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import numpy as np
from PIL import Image
from occlusion import split_occluder, safe_motion_range


class OcclusionTests(unittest.TestCase):
    def fixture(self):
        parent=np.full((32,32,4),255,np.uint8)
        front=np.zeros_like(parent);front[8:24,8:24]=255
        return parent,front

    def test_no_fill_keeps_pixels_but_locks_extra_motion(self):
        parent,front=self.fixture()
        split,bounds=split_occluder(Image.fromarray(parent),Image.fromarray(front))
        self.assertEqual(bounds['x'],0)
        self.assertEqual(bounds['lift'],0)
        self.assertTrue(np.array_equal(np.array(Image.alpha_composite(split,Image.fromarray(front))),parent))
        self.assertFalse(np.any((np.array(split)[:,:,3]>0)&(front[:,:,3]>0)))

    def test_known_safe_margin_allows_joint_xy_but_not_unproven_z(self):
        parent,front=self.fixture()
        fill=front.copy();fill[11:21,11:21]=0
        split,bounds=split_occluder(Image.fromarray(parent),Image.fromarray(front),Image.fromarray(fill),np.zeros((32,32),bool))
        self.assertEqual(bounds['x'],3)
        self.assertEqual(bounds['y'],3)
        self.assertEqual(bounds['lift'],0)
        unknown=(front[:,:,3]>0)&(fill[:,:,3]==0)
        for dx in range(-3,4):
            for dy in range(-3,4):
                shifted=np.roll(front[:,:,3],(dy,dx),(0,1))
                self.assertTrue(np.all(shifted[unknown]==255))

    def test_protected_content_cannot_be_filled(self):
        parent,front=self.fixture()
        with self.assertRaisesRegex(ValueError,'protected'):
            split_occluder(Image.fromarray(parent),Image.fromarray(front),Image.fromarray(front),front[:,:,3]>0)

    def test_wrong_coords_and_incomplete_coverage_fail(self):
        with self.assertRaises(ValueError):safe_motion_range(np.ones((4,4),np.uint8)*255,np.ones((5,5),bool))
        with self.assertRaises(ValueError):safe_motion_range(np.zeros((4,4),np.uint8),np.ones((4,4),bool))

    def test_border_contact_is_valid(self):
        parent,front=self.fixture();front[20:,8:24]=255
        _,bounds=split_occluder(Image.fromarray(parent),Image.fromarray(front))
        self.assertEqual(bounds['x'],0)

    def test_receiver_inside_occluder_has_real_margin_without_fill(self):
        parent,front=self.fixture();parent[:]=0;parent[12:20,12:20]=255
        # A separate visible main region keeps the main nonempty.
        parent[1:3,1:3]=255
        split,bounds=split_occluder(Image.fromarray(parent),Image.fromarray(front))
        self.assertEqual(bounds['x'],4)
        self.assertEqual(bounds['unknownPixels'],64)
        self.assertEqual(np.array(split)[2,2,3],255)

    def test_assembly_validates_fill_provenance_and_rejects_tampered_budget(self):
        # Synthetic extraction fixtures isolate assembly, not visual quality.
        from prepare_layers import prepare
        from validate_layers import validate
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            rgb=np.full((128,128,4),140,np.uint8);rgb[:,:,3]=255
            original=Image.fromarray(rgb);original.save(root/'original.png')
            Image.new('RGB',(128,128),'gray').save(root/'background.png')
            main=rgb.copy();main[:20]=0
            front=np.zeros_like(main);front[40:88,40:88]=rgb[40:88,40:88]
            fill=front.copy();fill[44:84,44:84]=0
            Image.fromarray(fill).save(root/'fill.png')
            Image.new('L',(128,128),0).save(root/'protected.png')
            request={'original':'original.png','background':'background.png','layers':[
                {'id':'subject','role':'main','keyed':'original.png','key':'magenta'},
                {'id':'foreground-occluder','role':'foreground_occluder','receiver':'subject','splitFrom':'subject',
                 'keyed':'original.png','key':'magenta','occlusionRisk':'low-detail',
                 'fill':{'image':'fill.png','protectedMask':'protected.png','regions':['wall'],'review':'Synthetic test wall ring; no semantic content'}}]}
            path=root/'request.json';path.write_text(json.dumps(request),encoding='utf-8')
            with patch('prepare_layers.extract',side_effect=[(Image.fromarray(main),{'coverage':.8}),(Image.fromarray(front),{})]):
                config=prepare(path,root/'output')
            self.assertTrue(validate(root/'output')['passed'])
            self.assertEqual(config['layers'][1]['occlusion']['safeMotionRange']['x'],4)
            config['layers'][1]['occlusion']['safeMotionRange']['x']=99
            (root/'output/presentation.json').write_text(json.dumps(config),encoding='utf-8')
            with self.assertRaisesRegex(ValueError,'bounds'):validate(root/'output')

if __name__=='__main__':unittest.main()
