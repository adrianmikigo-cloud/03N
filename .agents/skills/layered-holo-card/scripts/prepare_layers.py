"""Create a complete local card output from Agent-generated auxiliary edits."""
import argparse
import json
import shutil
from pathlib import Path
import numpy as np
from PIL import Image
from core import inspect, read_image, auxiliary, extract, layer_specs, number, dump, MATERIALS, alpha_metrics
from occlusion import split_occluder, SAFE_FILL_REGIONS
from parameters import resolve_parameters, SCHEMA


def prepare(request_path, out):
    request_path=Path(request_path).resolve()
    out=Path(out).resolve()
    if out.exists():
        raise FileExistsError('Output directory already exists; select a new path')
    request=json.loads(request_path.read_text(encoding='utf-8'))
    resolve=lambda value: (request_path.parent/value).resolve()
    original_path=resolve(request['original'])
    info=inspect(original_path)
    art=read_image(original_path)
    plate,plate_report=auxiliary(resolve(request['background']),art.size)
    preserve_mask=None
    if 'backgroundPreserveMask' in request:
        preserve_image=read_image(resolve(request['backgroundPreserveMask']))
        if preserve_image.size!=art.size:
            raise ValueError('Background preserve mask must use the exact original coordinate system')
        preserve_values=np.asarray(preserve_image.convert('L'))
        if not np.all((preserve_values==0)|(preserve_values==255)):
            raise ValueError('Background preserve mask must be binary black/white')
        preserve_mask=preserve_values==255
        if not isinstance(request.get('backgroundPreserveReason'),str) or not request['backgroundPreserveReason'].strip():
            raise ValueError('Background preservation requires a nonempty reason')
    specs=request['layers']
    layer_specs(specs)
    for spec in specs:
        if 'clip' in spec:
            x,y,w,h=spec['clip']
            if x<0 or y<0 or w<=0 or h<=0 or x+w>art.width or y+h>art.height:
                raise ValueError('Layer clip exceeds the original canvas')
    material=request.get('material','subtle')
    if material not in MATERIALS:
        raise ValueError('Unknown material')
    depth=number(request.get('depth',1),'depth',0,1.25)
    foil=number(request.get('foil',.28),'foil',0,1)
    parameter_input=request.get('parameters',{})
    if not isinstance(parameter_input,dict):
        raise ValueError('Invalid parameters')
    parameters=resolve_parameters({**parameter_input,**{k:request[k] for k in SCHEMA['controls'] if k in request}},request.get('preset','default'),request.get('frame',False))
    for option in ('frame','motion'):
        if option in request and not isinstance(request[option],bool):
            raise ValueError(f'{option} must be boolean')
    layers=[]
    reports=[]
    fill_asset=protected_asset=None
    receiver_source=None
    for spec in specs:
        keyed,normalization=auxiliary(resolve(spec['keyed']),art.size)
        rgba,report=extract(art,keyed,spec['key'])
        alpha=np.asarray(rgba)[:,:,3]
        if spec['role']=='foreground_occluder':
            if spec.get('splitFrom')!='subject':
                raise ValueError('Occluder requires explicit splitFrom subject (combined observed extraction)')
            desired=number(spec.get('desiredParallax',1.15),'desiredParallax',1,1.2)
            risk=spec.get('occlusionRisk')
            if risk not in {'identity-sensitive','semantic-sensitive','low-detail'}:
                raise ValueError('Occluder requires an explicit occlusionRisk assessment')
            index=next(i for i,(s,_) in enumerate(layers) if s['id']=='subject')
            receiver_source=layers[index][1].copy()
            fill=spec.get('fill')
            provenance='none'
            if fill is not None:
                if not fill.get('regions') or not set(fill['regions'])<=SAFE_FILL_REGIONS or not fill.get('review'):
                    raise ValueError('Fill requires safe-region classes and a visual review of identity/semantic exclusions')
                fill_asset=read_image(resolve(fill['image']))
                protected_asset=read_image(resolve(fill['protectedMask']))
                if protected_asset.size!=art.size:
                    raise ValueError('Protected mask dimensions differ')
                if risk!='low-detail' and not np.any(np.asarray(protected_asset.convert('L'))>0):
                    raise ValueError('Sensitive occlusion cannot use an empty protected-content mask')
                provenance={'image':'occlusion-fill.png','protectedMask':'occlusion-protected.png',
                            'regions':fill['regions'],'review':fill['review']}
            parent,bounds=split_occluder(layers[index][1],rgba,fill_asset,
                np.asarray(protected_asset.convert('L'))>0 if protected_asset else None)
            layers[index]=(layers[index][0],parent)
            reports[index]['combinedSourceCoverage']=reports[index]['coverage']
            reports[index].update(alpha_metrics(np.asarray(parent)[:,:,3]))
            spec={**spec,'occlusion':{'depth':1.15,'desiredParallax':desired,
                  'safeMotionRange':bounds,'occlusionRisk':risk,'fill':provenance,
                  'receiverSource':'occlusion-receiver-source.png',
                  'finalParallax':{'x':min(1.45*depth*(desired-1),bounds['x']/art.width*100),
                                   'y':min(1.25*depth*(desired-1),bounds['y']/art.height*100),
                                   'lift':0,'units':'relative-percent-and-css-px'}}}
            report['occlusion']=spec['occlusion']
        layers.append((spec,rgba))
        reports.append({'id':spec['id'],**report,'normalization':normalization})
    occupied=np.zeros((art.height,art.width),bool)
    moving_visible=np.zeros((art.height,art.width),bool)
    for spec,rgba in layers:
        alpha=np.asarray(rgba)[:,:,3]
        opaque=alpha>200
        displayed=alpha>0
        if 'clip' in spec:
            x,y,w,h=map(int,spec['clip']);window=np.zeros_like(displayed);window[y:y+h,x:x+w]=True
            displayed &= window
        moving_visible |= displayed
        allowed=np.asarray(fill_asset)[:,:,3]==255 if fill_asset is not None and spec['role']=='foreground_occluder' else np.zeros_like(opaque)
        if np.any(occupied & opaque & ~allowed):
            raise ValueError('Opaque layers overlap; explicit occluder partition is required')
        occupied |= opaque
    if preserve_mask is not None and np.any(preserve_mask & moving_visible):
        raise ValueError('Background preserve mask overlaps a moving foreground layer')
    # Use the clean plate as a coherent receiving surface. Compositing the
    # original just outside the silhouette would restore baked contact shadows
    # and create a bright seam during parallax. Original preservation applies
    # byte-for-byte to the source and RGB-for-RGB to foreground, not invented
    # claims that inpainting can leave every background pixel unchanged.
    background=plate
    preservation=None
    if preserve_mask is not None:
        plate_pixels=np.asarray(plate).copy()
        source_pixels=np.asarray(art.convert('RGB'))
        plate_pixels[preserve_mask]=source_pixels[preserve_mask]
        background=Image.fromarray(plate_pixels)
        preservation={'mask':'background-preserve-mask.png','source':'background-source.png',
                      'pixels':int(preserve_mask.sum()),'reason':request['backgroundPreserveReason']}
    # All checks precede output creation. IO failures remain explicit, never success.
    out.mkdir(parents=True)
    original_name='original'+original_path.suffix.lower()
    shutil.copy2(original_path,out/original_name)
    background.save(out/'background.png')
    if preservation is not None:
        Image.fromarray(np.where(preserve_mask,255,0).astype(np.uint8)).save(out/preservation['mask'])
        plate.save(out/preservation['source'])
    if receiver_source is not None:
        receiver_source.save(out/'occlusion-receiver-source.png')
    if fill_asset is not None:
        fill_asset.save(out/'occlusion-fill.png')
        protected_asset.save(out/'occlusion-protected.png')
    composed=background.convert('RGBA')
    manifest=[]
    for spec,rgba in layers:
        filename=spec['id']+'.png'
        rgba.save(out/filename)
        composed=Image.alpha_composite(composed,rgba)
        manifest.append({'id':spec['id'],'role':spec['role'],'src':filename,'receiver':spec.get('receiver','background'),
                         **({'clip':spec['clip']} if 'clip' in spec else {}),
                         **({'occlusion':spec['occlusion']} if 'occlusion' in spec else {})})
    composed.save(out/'recomposition.png')
    config={'version':1,'size':[art.width,art.height],'original':original_name,'background':'background.png',
            'layers':manifest,'material':material,'depth':depth,'foil':foil,'frame':request.get('frame',False),
            'motion':request.get('motion',True),'sourceHash':info['sha256']}
    if preservation is not None:
        config['backgroundPreservation']=preservation
    config['parameters']=parameters
    config['preset']=request.get('preset','default')
    dump(out/'presentation.json',config)
    dump(out/'prompts.json',request.get('prompts',{}))
    dump(out/'extraction.json',{'source':info,'background':plate_report,'layers':reports})
    preview=out/'preview'
    shutil.copytree(Path(__file__).resolve().parents[1]/'assets'/'runtime',preview)
    from validate_layers import validate
    dump(out/'validation.json',validate(out))
    return config


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('request')
    p.add_argument('--out',required=True)
    a=p.parse_args()
    print(json.dumps(prepare(a.request,a.out),indent=2))
