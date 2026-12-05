import json
import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from parameters import resolve_parameters, SCHEMA

class ParameterTests(unittest.TestCase):
    def test_defaults_and_presets(self):
        self.assertEqual(resolve_parameters()['depthStrength'],1)
        self.assertEqual(resolve_parameters()['frameStrength'],0)
        self.assertEqual(resolve_parameters(frame=True)['frameStrength'],1)
        self.assertEqual(resolve_parameters({'rainbowStrength':0},'shimmer')['rainbowStrength'],0)
        for name in SCHEMA['presets']:
            self.assertEqual(len(resolve_parameters(preset=name)),10)
    def test_invalid_values(self):
        for key,spec in SCHEMA['controls'].items():
            for value in [-1,spec['max']+.01,True,'1',float('nan'),float('inf')]:
                with self.assertRaises(ValueError):resolve_parameters({key:value})
        with self.assertRaises(ValueError):resolve_parameters({'typo':1})
        with self.assertRaises(ValueError):resolve_parameters(None)

if __name__=='__main__':unittest.main()
