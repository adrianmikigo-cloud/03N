"""Shared public parameter contract (the renderer reads the same JSON)."""
import json
import math
from pathlib import Path
SCHEMA=json.loads((Path(__file__).resolve().parents[1]/'assets/runtime/parameters.json').read_text(encoding='utf-8'))
def resolve_parameters(values={}, preset='default', frame=False):
    if preset not in SCHEMA['presets']:
        raise ValueError('Unknown effect preset')
    if not isinstance(values,dict):
        raise ValueError('Invalid parameters')
    result={key:float(frame) if key=='frameStrength' else 1 for key in SCHEMA['controls']}
    for key,value in {**SCHEMA['presets'][preset],**values}.items():
        if key not in result or isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value) or not 0<=value<=SCHEMA['controls'][key]['max']:
            raise ValueError('Invalid parameter: '+key)
        result[key]=value
    return result
