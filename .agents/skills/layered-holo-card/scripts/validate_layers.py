"""Validate exported data independently of extraction; no visual pass implied."""
import argparse
import hashlib
import json
from pathlib import Path
import numpy as np
from core import read_image, alpha_metrics, layer_specs, number
from occlusion import split_occluder, SAFE_FILL_REGIONS
from parameters import resolve_parameters


def validate(root):
    root=Path(root).resolve()
    config=json.loads((root/'presentation.json').read_text(encoding='utf-8'))
    resolve_parameters(config.get('parameters',{}),config.get('preset','default'),config.get('frame',False))
    def local(name):
        path=(root/name).resolve()
        if not path.is_relative_to(root):
            raise ValueError('Asset path escapes output')
        return path
    original_path=local(config['original'])
    if hashlib.sha256(original_path.read_bytes()).hexdigest()!=config['sourceHash']:
        raise ValueError('Original bytes changed')
    original=read_image(original_path)
    if list(original.size)!=config['size']:
        raise ValueError('Source dimensions changed')
    background=read_image(local(config['background']))
    if background.size!=original.size or background.getchannel('A').getextrema()[0]!=255:
        raise ValueError('Invalid background dimensions/opacity')
    preservation=config.get('backgroundPreservation')
    preserve_mask=np.zeros((original.height,original.width),bool)
    if preservation is not None:
        if not isinstance(preservation.get('reason'),str) or not preservation['reason'].strip():
            raise ValueError('Missing background preservation reason')
        mask=read_image(local(preservation['mask']))
        source=read_image(local(preservation['source']))
        if mask.size!=original.size or source.size!=original.size:
            raise ValueError('Background preservation coordinates differ')
        values=np.array(mask.convert('L'))
        if not np.all((values==0)|(values==255)):
            raise ValueError('Background preserve mask is not binary')
        preserve_mask=values==255
        if int(preserve_mask.sum())!=preservation.get('pixels'):
            raise ValueError('Background preservation count changed')
        bg=np.array(background)[:,:,:3];src=np.array(source)[:,:,:3]
        original_rgb=np.array(original)[:,:,:3]
        if not np.array_equal(bg[preserve_mask],original_rgb[preserve_mask]):
            raise ValueError('Protected background pixels differ from original')
        if not np.array_equal(bg[~preserve_mask],src[~preserve_mask]):
            raise ValueError('Generated background pixels differ from recorded source')
    layer_specs(config['layers'])
    rgb=np.array(original)[:,:,:3]
    occupied=np.zeros(rgb.shape[:2],bool)
    displayed_union=np.zeros(rgb.shape[:2],bool)
    fill_known=np.zeros(rgb.shape[:2],bool)
    fill_pixels=None
    occluder=next((l for l in config['layers'] if l['role']=='foreground_occluder'),None)
    expected_parent=bounds=None
    if occluder and occluder['occlusion']['fill']!='none':
        fill=occluder['occlusion']['fill']
        if not fill.get('regions') or not set(fill['regions'])<=SAFE_FILL_REGIONS or not fill.get('review'):
            raise ValueError('Missing safe-fill review')
        fill_image=read_image(local(fill['image']))
        protected=read_image(local(fill['protectedMask']))
        if fill_image.size!=original.size or protected.size!=original.size:
            raise ValueError('Fill/protected coordinates differ')
        if occluder['occlusion']['occlusionRisk']!='low-detail' and not np.any(np.array(protected.convert('L'))>0):
            raise ValueError('Sensitive occlusion cannot use an empty protected-content mask')
        fill_pixels=np.array(fill_image)
        if not np.all((fill_pixels[:,:,3]==0)|(fill_pixels[:,:,3]==255)):
            raise ValueError('Invalid fill coverage')
        fill_known=fill_pixels[:,:,3]==255
        front=np.array(read_image(local(occluder['src'])))
        if not np.any(fill_known) or np.any(fill_known & (front[:,:,3]!=255)) or np.any(fill_known & (np.array(protected.convert('L'))>0)):
            raise ValueError('Fill outside occlusion or inside protected content')
    if occluder:
        combined=read_image(local(occluder['occlusion']['receiverSource']))
        if combined.size!=original.size:
            raise ValueError('Receiver source dimensions differ')
        cp=np.array(combined);cv=cp[:,:,3]>0
        if not np.array_equal(cp[:,:,:3][cv],rgb[cv]):
            raise ValueError('Receiver source is not observed original RGB')
        expected_parent,bounds=split_occluder(combined,read_image(local(occluder['src'])),
            fill_image if fill_pixels is not None else None,
            np.array(protected.convert('L'))>0 if fill_pixels is not None else None)
    checks=[]
    for layer in config['layers']:
        if 'clip' in layer:
            x,y,w,h=layer['clip']
            if x<0 or y<0 or w<=0 or h<=0 or x+w>original.width or y+h>original.height:
                raise ValueError('Layer clip exceeds the original canvas')
        image=read_image(local(layer['src']))
        if image.size!=original.size:
            raise ValueError('Layer dimensions changed')
        pixels=np.array(image)
        if layer['id']=='subject' and expected_parent is not None and not np.array_equal(pixels,np.array(expected_parent)):
            raise ValueError('Subject is not the recorded occlusion partition')
        visible=pixels[:,:,3]>0
        displayed=visible.copy()
        if 'clip' in layer:
            x,y,w,h=map(int,layer['clip']);window=np.zeros_like(displayed);window[y:y+h,x:x+w]=True
            displayed &= window
        displayed_union |= displayed
        source_visible=visible & ~fill_known if layer['id']=='subject' else visible
        if not np.array_equal(rgb[source_visible],pixels[:,:,:3][source_visible]):
            raise ValueError(f"{layer['id']}: foreground RGB is not original")
        if layer['id']=='subject' and fill_pixels is not None and not np.array_equal(pixels[fill_known],fill_pixels[fill_known]):
            raise ValueError('Underlay differs from recorded fill')
        opaque=pixels[:,:,3]>200
        if layer['role']=='foreground_occluder':
            metadata=layer.get('occlusion',{})
            if bounds!=metadata.get('safeMotionRange'):
                raise ValueError('Occluder safety bounds do not match actual alpha')
            desired=number(metadata['desiredParallax'],'desiredParallax',1,1.2)
            expected={'x':min(1.45*config['depth']*(desired-1),bounds['x']/original.width*100),
                      'y':min(1.25*config['depth']*(desired-1),bounds['y']/original.height*100),
                      'lift':0,'units':'relative-percent-and-css-px'}
            if metadata.get('finalParallax')!=expected:
                raise ValueError('Final parallax exceeds or differs from proven budget')
        allowed=fill_known if layer['role']=='foreground_occluder' else np.zeros_like(opaque)
        if np.any(opaque & occupied & ~allowed):
            raise ValueError('Duplicate opaque pixels across layers')
        occupied |= opaque
        checks.append({'id':layer['id'],'originalRgb':not (layer['id']=='subject' and np.any(fill_known)),
                       'originalVisibleRgb':True,'reconstructedPixels':int(fill_known.sum()) if layer['id']=='subject' else 0,**alpha_metrics(pixels[:,:,3])})
    if np.any(preserve_mask & displayed_union):
        raise ValueError('Background preservation overlaps moving foreground')
    return {'passed':True,'originalUnchanged':True,'size':config['size'],'layers':checks,
            'backgroundPreservedPixels':int(preserve_mask.sum()),
            'visualInspection':'pending','interactiveInspection':'pending'}


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('output')
    args=p.parse_args()
    print(json.dumps(validate(args.output),indent=2))
