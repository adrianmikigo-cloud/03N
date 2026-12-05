"""Encoded fixtures exercise real Pillow decoders, not mocked frame metadata."""
import hashlib
import sys
import tempfile
import unittest
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from core import read_image, inspect


class InputFormatTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.main = Image.new('RGB', (192, 160), (160, 90, 40))
        self.other = Image.new('RGB', (192, 160), (20, 190, 100))

    def tearDown(self):
        self.tmp.cleanup()

    def test_plain_jpeg_png(self):
        for fmt in ['JPEG', 'PNG']:
            with self.subTest(fmt=fmt):
                path = self.root / fmt
                self.main.save(path, format=fmt)
                report = inspect(path)
                self.assertEqual(report['format'], fmt)
                self.assertEqual(report['sourceFrames'], 1)
                self.assertEqual(report['auxiliaryFramesIgnored'], 0)
                self.assertTrue(report['primaryFrameUsed'])
                self.assertEqual(read_image(path).size, self.main.size)

    def test_static_mpo_primary_and_source_unchanged(self):
        path = self.root / 'photo.jpg'
        self.main.save(path, format='MPO', save_all=True, append_images=[self.other])
        before = path.read_bytes()
        with Image.open(path) as opened:
            self.assertEqual(opened.format, 'MPO')
            self.assertEqual(opened.n_frames, 2)
            self.assertTrue(opened.is_animated)  # The old false-positive condition.
            opened.seek(0)
            expected = ImageOps.exif_transpose(opened).convert('RGBA')
        report = inspect(path)
        self.assertEqual(report['sourceFrames'], 2)
        self.assertEqual(report['auxiliaryFramesIgnored'], 1)
        self.assertTrue(np.array_equal(np.array(read_image(path)), np.array(expected)))
        self.assertEqual(report['sha256'], hashlib.sha256(before).hexdigest())
        self.assertEqual(path.read_bytes(), before)

    def test_temporal_formats_rejected(self):
        for fmt in ['GIF', 'WEBP', 'PNG']:
            with self.subTest(fmt=fmt):
                path = self.root / ('animation-' + fmt)
                self.main.save(path, format=fmt, save_all=True, append_images=[self.other], duration=100, loop=0)
                with Image.open(path) as opened:
                    self.assertGreater(opened.n_frames, 1)
                with self.assertRaises(ValueError): read_image(path)
                with self.assertRaises(ValueError): inspect(path)

    def test_multipage_tiff_not_blanket_allowed(self):
        path = self.root / 'pages.tiff'
        self.main.save(path, save_all=True, append_images=[self.other])
        with self.assertRaises(ValueError): read_image(path)

    def test_primary_export_is_lossless_and_refuses_overwrite(self):
        from inspect_image import export_primary
        source = self.root / 'source.jpg'
        self.main.save(source, format='MPO', save_all=True, append_images=[self.other])
        original_bytes = source.read_bytes()
        target = self.root / 'primary.png'
        export_primary(source, target)
        self.assertTrue(np.array_equal(np.array(read_image(source)), np.array(read_image(target))))
        self.assertEqual(source.read_bytes(), original_bytes)
        with self.assertRaises(FileExistsError): export_primary(source, target)


if __name__ == '__main__': unittest.main()
