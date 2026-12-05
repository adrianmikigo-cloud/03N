"""Check original foreground colors in neutral browser-generated exports."""
import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image
from core import read_image

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('output')
    p.add_argument('browser_artifacts')
    args=p.parse_args()
    root=Path(args.output)
    c=json.loads((root/'presentation.json').read_text())
    original=np.array(read_image(root/c['original']))[:,:,:3]
    core=np.zeros(original.shape[:2],bool)
    for layer in c['layers']:
        visible=np.array(read_image(root/layer['src']))[:,:,3]==255
        if 'clip' in layer:
            x,y,w,h=map(int,layer['clip']);window=np.zeros_like(visible);window[y:y+h,x:x+w]=True
            visible &= window
        core|=visible
    pngs=[]
    for name in ['subtle','rainbow','pearl','cosmic','metal']:
        png=np.array(Image.open(Path(args.browser_artifacts)/(name+'.png')).convert('RGB'))
        if png.shape!=original.shape:raise ValueError('Export dimensions changed')
        if not np.array_equal(png[core],original[core]):raise ValueError(name+': opaque foreground changed')
        pngs.append(png)
    if all(np.array_equal(pngs[0],p) for p in pngs[1:]):raise ValueError('Materials produced identical images')
    print(json.dumps({'passed':6,'failed':0,'checks':['foreground original RGB in five exports','material pixels differ']}))
