"""Synthetic fixtures test invariants only, never count as visual acceptance."""
import json
import sys
import tempfile
import unittest
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from core import extract,auxiliary,layer_specs,matte,alpha_metrics
from prepare_layers import prepare
from validate_layers import validate

class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.root=Path(self.tmp.name)
        rng=np.random.default_rng(13)
        pixels=np.full((256,192,3),75,dtype=np.uint8)
        # Selected key must be absent from the subject, as in a real request.
        texture=rng.integers(60,190,(170,130,1),dtype=np.uint8)
        pixels[40:210,30:160]=np.repeat(texture,3,axis=2)
        self.art=Image.fromarray(pixels)
        keyed=np.zeros_like(pixels);keyed[:]=[255,0,255];keyed[40:210,30:160]=pixels[40:210,30:160]
        self.keyed=Image.fromarray(keyed)
    def tearDown(self):self.tmp.cleanup()
    def test_rgb_and_alpha(self):
        cut,report=extract(self.art,self.keyed,'magenta')
        a=np.array(cut);src=np.array(self.art)
        self.assertTrue(np.array_equal(a[a[:,:,3]>0,:3],src[a[:,:,3]>0]))
        self.assertEqual(int(a[0,0,3]),0)
        self.assertGreater(report['alignment']['structuralGradientAgreement'],.99)
    def test_shift_rejected(self):
        shifted=Image.fromarray(np.roll(np.array(self.keyed),12,axis=1))
        with self.assertRaises(ValueError):extract(self.art,shifted,'magenta')
    def test_missing_key_is_diagnostic_not_corner_gate(self):
        _,report=matte(self.keyed,'green')
        self.assertIn('no-saturated-key-evidence',report['warnings'])
    def test_edge_and_corner_foreground(self):
        rng=np.random.default_rng(21)
        rgb=np.repeat(rng.integers(70,180,(256,192,1),dtype=np.uint8),3,axis=2)
        # All four corners belong to foreground; background is an interior gap.
        key=rgb.copy();key[80:140,70:120]=[255,0,255]
        cut,report=extract(Image.fromarray(rgb),Image.fromarray(key),'magenta')
        self.assertEqual(cut.size,(192,256))
        self.assertEqual(np.array(cut)[0,0,3],255)
        self.assertEqual(len(report['touchesCorners']),4)
    def test_full_frame_is_warning_and_preserves_pixels(self):
        cut,report=extract(self.art,self.art,'magenta')
        self.assertIn('near-full-coverage',report['warnings'])
        self.assertTrue(np.array_equal(np.array(cut)[:,:,:3],np.array(self.art)))
    def test_only_empty_alpha_is_invalid_coverage(self):
        with self.assertRaises(ValueError):alpha_metrics(np.zeros((20,20),np.uint8))
        alpha=np.zeros((20,20),np.uint8);alpha[0,0]=1
        self.assertGreater(alpha_metrics(alpha)['coverage'],0)
        self.assertIn('near-full-coverage',alpha_metrics(np.full((20,20),255,np.uint8))['warnings'])
    def test_boundary_solver_preserves_seeds_and_corrects_background_leak(self):
        from refine_boundary import refine
        pixels=np.zeros((160,200,3),np.uint8);pixels[:]=[50,80,100];pixels[40:120,50:150]=[210,160,80]
        evidence=np.zeros((160,200),np.uint8);evidence[39:121,49:151]=255
        corrected,report=refine(Image.fromarray(pixels),evidence)
        expected=np.zeros_like(evidence);expected[40:120,50:150]=255
        self.assertTrue(np.array_equal(corrected,expected))
        self.assertTrue(report['interiorSeedsPreserved'])
    def test_ratio_change_rejected(self):
        path=self.root/'key.png';self.keyed.resize((200,256)).save(path)
        with self.assertRaises(ValueError):auxiliary(path,self.art.size)
    def test_no_same_ratio_requirement(self):
        path=self.root/'key.png';self.keyed.resize((384,512)).save(path)
        image,report=auxiliary(path,self.art.size)
        self.assertEqual(image.size,self.art.size);self.assertTrue(report['resampled'])
    def test_receiver_cycle_rejected(self):
        with self.assertRaises(ValueError):layer_specs([{'id':'subject','role':'main','receiver':'subject'}])
        with self.assertRaises(ValueError):layer_specs([{'id':'subject','role':'main','clip':[0,0,10]}])
    def test_installer_rejects_recursive_destination(self):
        from install_skill import install,ROOT
        with self.assertRaises(ValueError):install(ROOT/'assets'/'nested-install-test')
    def test_complete_output_and_corruption(self):
        self.art.save(self.root/'original.png');self.keyed.save(self.root/'keyed.png')
        Image.new('RGB',self.art.size,(95,95,95)).save(self.root/'plate.png')
        request={'original':'original.png','background':'plate.png','layers':[{'id':'subject','role':'main','keyed':'keyed.png','key':'magenta'}]}
        path=self.root/'request.json';path.write_text(json.dumps(request))
        request['preset']='shimmer';request['parallaxStrength']=1.1
        path.write_text(json.dumps(request))
        out=self.root/'result';prepare(path,out)
        config=json.loads((out/'presentation.json').read_text())
        self.assertEqual(config['parameters']['parallaxStrength'],1.1)
        self.assertEqual(config['parameters']['rainbowStrength'],1.5)
        self.assertTrue(validate(out)['passed'])
        self.assertTrue((out/'preview/card.js').is_file())
        self.assertTrue(np.array_equal(np.array(Image.open(out/'background.png')),np.array(Image.open(self.root/'plate.png'))))
        with self.assertRaises(FileExistsError):prepare(path,out)
        Image.new('RGB',self.art.size).save(out/'original.png')
        with self.assertRaises(ValueError):validate(out)

    def test_background_preservation_is_exact_and_cannot_overlap_foreground(self):
        self.art.save(self.root/'original.png');self.keyed.save(self.root/'keyed.png')
        Image.new('RGB',self.art.size,(95,95,95)).save(self.root/'plate.png')
        mask=np.zeros((256,192),np.uint8);mask[:20]=255;Image.fromarray(mask).save(self.root/'mask.png')
        request={'original':'original.png','background':'plate.png','backgroundPreserveMask':'mask.png',
                 'backgroundPreserveReason':'synthetic stationary header','layers':[{'id':'subject','role':'main','keyed':'keyed.png','key':'magenta','clip':[0,0,192,256]}]}
        path=self.root/'request.json';path.write_text(json.dumps(request))
        out=self.root/'preserved';prepare(path,out);report=validate(out)
        bg=np.array(Image.open(out/'background.png').convert('RGB'));src=np.array(self.art)
        self.assertTrue(np.array_equal(bg[:20],src[:20]));self.assertTrue(np.all(bg[20:]==95))
        self.assertEqual(report['backgroundPreservedPixels'],192*20)
        mask[50:60,50:60]=255;Image.fromarray(mask).save(self.root/'overlap.png')
        request['backgroundPreserveMask']='overlap.png';path.write_text(json.dumps(request))
        with self.assertRaisesRegex(ValueError,'overlaps'):prepare(path,self.root/'rejected')

if __name__=='__main__':unittest.main()
