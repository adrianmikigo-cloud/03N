"""Packaging security fixtures are synthetic, never real credentials."""
import importlib.util
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

spec = importlib.util.spec_from_file_location('audit', Path(__file__).resolve().parents[1] / 'scripts/release_audit.py')
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)


class ReleaseTests(unittest.TestCase):
    def test_repack_tree_with_existing_manifest(self):
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            root = base / 'source'
            (root / 'scripts').mkdir(parents=True)
            for name in ('release_audit.py', 'pack_skill.py'):
                shutil.copy2(Path(audit.__file__).parent / name, root / 'scripts' / name)
            (root / 'README.md').write_text('Public fixture', encoding='utf-8')
            (root / 'RELEASE-MANIFEST.json').write_text('{"stale": true}', encoding='utf-8')
            with patch.object(audit, 'ROOT', root):
                self.assertNotIn('RELEASE-MANIFEST.json', [item['path'] for item in audit.inventory()])
            # Exercise the actual CLI, then repack its extracted release tree.
            for index in range(2):
                archive = base / f'release-{index}.zip'
                subprocess.run([sys.executable, '-B', str(root / 'scripts' / 'pack_skill.py'),
                                '--out', str(archive)], check=True, capture_output=True, text=True)
                with ZipFile(archive) as packed:
                    names = packed.namelist()
                    manifest_name = 'layered-holo-card/RELEASE-MANIFEST.json'
                    self.assertEqual(names.count(manifest_name), 1)
                    self.assertEqual(len(names), len(set(names)))
                    manifest = json.loads(packed.read(manifest_name))
                    self.assertNotIn('RELEASE-MANIFEST.json', [item['path'] for item in manifest['files']])
                    self.assertEqual(len(names), len(manifest['files']) + 1)
                    for item in manifest['files']:
                        self.assertEqual(hashlib.sha256(packed.read('layered-holo-card/' + item['path'])).hexdigest(), item['sha256'])
                    unpacked = base / f'unpacked-{index}'
                    packed.extractall(unpacked)
                root = unpacked / 'layered-holo-card'

    def test_clean_inventory_and_exclusions(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'README.md').write_text('Public documentation', encoding='utf-8')
            (root / '.qa').mkdir()
            (root / '.qa' / 'private.txt').write_text('private', encoding='utf-8')
            with patch.object(audit, 'ROOT', root):
                result = audit.inventory()
            self.assertEqual([row['path'] for row in result], ['README.md'])
            self.assertEqual(len(result[0]['sha256']), 64)

    def test_sensitive_values_are_rejected_and_redacted(self):
        samples = ['sk-' + 'a' * 32, 'ghp_' + 'b' * 32,
                   'X' + ':' + '/private/project',
                   'api_key = ' + chr(34) + 'c' * 32 + chr(34),
                   'person' + '@' + 'example.invalid']
        for sample in samples:
            with self.subTest(sample_type=samples.index(sample)), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                (root / 'data.txt').write_text(sample, encoding='utf-8')
                with patch.object(audit, 'ROOT', root), self.assertRaises(ValueError) as caught:
                    audit.inventory()
                self.assertNotIn(sample, str(caught.exception))

    def test_secret_file_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / '.env').write_text('private', encoding='utf-8')
            with patch.object(audit, 'ROOT', root), self.assertRaises(ValueError):
                audit.inventory()


if __name__ == '__main__':
    unittest.main()
