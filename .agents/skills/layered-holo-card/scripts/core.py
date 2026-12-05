"""Image-preserving layer pipeline. No network calls or model downloads."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps, ImageFilter

MAX_PIXELS = 32_000_000
ROLES = {"midground": 0, "main": 1, "foreground_occluder": 2, "accent": 3}
MATERIALS = {"subtle", "rainbow", "pearl", "cosmic", "metal"}


def _read_image(path):
    with Image.open(path) as opened:
        source_format = opened.format
        frames = getattr(opened, "n_frames", 1)
        # JPEG/MPO are still-image containers, not temporal animation formats.
        # Pillow also sets is_animated on MPO; that flag is not decisive here.
        if frames != 1 and source_format not in {"JPEG", "MPO"}:
            raise ValueError("Animated or unsupported multi-page inputs are not supported")
        opened.seek(0)
        if opened.width * opened.height > MAX_PIXELS:
            raise ValueError("Input exceeds 32 megapixels; supply a smaller original explicitly")
        image = ImageOps.exif_transpose(opened).convert("RGBA")
        image.load()
        return image, {"format": source_format, "sourceFrames": frames,
                       "primaryFrameUsed": True, "auxiliaryFramesIgnored": frames - 1}


def read_image(path):
    return _read_image(path)[0]


def inspect(path):
    path = Path(path)
    image, source_info = _read_image(path)
    if image.getchannel("A").getextrema()[0] != 255:
        raise ValueError("Original must be opaque; do not silently flatten transparent artwork")
    if min(image.size) < 128:
        raise ValueError("Input is too small for useful layer extraction")
    return {**source_info, "width": image.width, "height": image.height,
            "ratio": image.width/image.height, "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}


def auxiliary(path, size):
    image = read_image(path)
    if image.getchannel("A").getextrema()[0] != 255:
        raise ValueError("Generated auxiliary must be opaque")
    old = image.size
    if old != size:
        if old[0]*size[1] != old[1]*size[0]:
            raise ValueError(f"Auxiliary ratio changed: {old} versus {size}; no crop/warp permitted")
        image = image.resize(size, Image.Resampling.LANCZOS)
    return image.convert("RGB"), {"inputSize": list(old), "outputSize": list(size), "resampled": old != size}


def matte(keyed, family):
    """HSV angular key distance removes the field, including enclosed gaps.

    Unlike connected-region removal, this also removes a keyed hole inside a
    handle. Keys conflicting with foreground colors must be rejected visually.
    """
    if family not in {"green", "magenta"}:
        raise ValueError("Choose green or magenta away from foreground colors")
    hsv = np.asarray(keyed.convert("HSV"), dtype=np.float64)/255
    h, s, v = np.moveaxis(hsv, -1, 0)
    target = 1/3 if family == "green" else 5/6
    angle = lambda values, center: np.abs((values-center+.5)%1-.5)
    # Estimate the explicitly chosen key from matching pixels anywhere, never
    # from an assumption that corners or image borders must be background.
    evidence=(angle(h,target)<.07)&(s>.65)&(v>.45)
    center = float(np.median(h[evidence])) if np.any(evidence) else target
    distance = angle(h,center)
    hue_membership = np.clip((.10-distance)/.065,0,1)
    saturation_membership = np.clip((s-.22)/.43,0,1)
    key_membership = hue_membership*saturation_membership
    alpha = np.rint(255*(1-key_membership)).astype(np.uint8)
    return alpha, {"family":family,"hue":center,"method":"hsv-key",
                   "keyEvidencePixels":int(evidence.sum()),
                   "warnings":[] if np.any(evidence) else ['no-saturated-key-evidence']}


def alpha_metrics(alpha):
    if alpha.ndim!=2 or not alpha.size:
        raise ValueError('Invalid alpha dimensions')
    visible = alpha > 0
    coverage = float(np.mean(visible))
    if not np.any(visible):
        raise ValueError('Foreground alpha is completely empty')
    warnings=[]
    if coverage>=.97:warnings.append('near-full-coverage')
    if np.mean(alpha==0)<.01:warnings.append('little-or-no-transparency')
    if not np.any(alpha>245):warnings.append('no-opaque-core')
    edges=[name for name,mask in [('top',visible[0,:]),('bottom',visible[-1,:]),('left',visible[:,0]),('right',visible[:,-1])] if np.any(mask)]
    corners=[name for name,value in [('top-left',visible[0,0]),('top-right',visible[0,-1]),('bottom-left',visible[-1,0]),('bottom-right',visible[-1,-1])] if value]
    ys,xs = np.nonzero(visible)
    return {"coverage":coverage,"bounds":[int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)],
            "touchesEdges":edges,"touchesCorners":corners,"warnings":warnings}


def alignment(original, keyed, alpha):
    """Check spatial structure, not auxiliary paint texture that is discarded.

    Scale-space gradients suppress changed one-pixel glaze/sensor noise while
    retaining pose and shape details. This is not registration or image warping.
    """
    radius = max(1.0, min(original.size)/300)
    erosion = max(5, int(radius*4)//2*2+1)
    core = np.array(Image.fromarray(alpha).filter(ImageFilter.MinFilter(erosion))) > 250
    if core.sum() < 256:
        return {"passed":None,"warnings":['insufficient-opaque-detail-for-alignment']}
    a,b = (np.asarray(im.convert("L").filter(ImageFilter.GaussianBlur(radius)),dtype=float)/255 for im in (original,keyed))
    ga = np.stack(np.gradient(a),axis=-1)[core]
    gb = np.stack(np.gradient(b),axis=-1)[core]
    norms = np.linalg.norm(ga,axis=1)
    strong = norms > max(.0005,float(np.quantile(norms,.65)))
    if strong.sum() < 128:
        return {"passed":None,"warnings":['insufficient-texture-for-alignment']}
    ga,gb = ga[strong],gb[strong]
    score = float(np.sum(ga*gb)/max(1e-9,np.linalg.norm(ga)*np.linalg.norm(gb)))
    if score < .80:
        raise ValueError(f"Foreground structure is not aligned; structural gradient agreement {score:.3f} < 0.80")
    return {"structuralGradientAgreement":score,"analysisRadius":radius,"passed":True}


def extract(original, keyed, family):
    if original.size!=keyed.size:
        raise ValueError('Foreground source dimensions do not match original')
    alpha, report = matte(keyed,family)
    alpha_metrics(alpha)  # Only genuinely empty evidence is rejected here.
    report["alignment"] = alignment(original,keyed,alpha)
    from refine_boundary import refine
    alpha,boundary_report = refine(original,alpha)
    report['boundary'] = boundary_report
    metrics=alpha_metrics(alpha)
    metrics['warnings']=report['warnings']+metrics['warnings']
    report.update(metrics)
    rgba = np.asarray(original.convert("RGBA")).copy()
    rgba[:,:,3] = alpha
    rgba[alpha==0,:3] = 0
    return Image.fromarray(rgba), report


def number(value, name, low, high):
    if isinstance(value,bool) or not isinstance(value,(int,float)) or not np.isfinite(value) or not low<=value<=high:
        raise ValueError(f"{name} must be between {low} and {high}")
    return value


def layer_specs(layers):
    if not isinstance(layers,list) or not 1<=len(layers)<=4:
        raise ValueError("Provide 1–4 ordered foreground layers")
    seen = {"background"}
    previous = -1
    main_count = accent_count = occluder_count = 0
    for layer in layers:
        ident,role = layer.get("id",""),layer.get("role","")
        if not re.fullmatch(r"[a-z][a-z0-9-]{0,39}",ident) or ident in seen:
            raise ValueError("Invalid or duplicate layer id")
        if role not in ROLES or ROLES[role]<previous:
            raise ValueError("Layers must be ordered midground, main, foreground_occluder, accent")
        if layer.get("receiver","background") not in seen:
            raise ValueError("Shadow receiver must be an earlier layer or background")
        clip=layer.get('clip')
        if clip is not None and (not isinstance(clip,list) or len(clip)!=4 or any(isinstance(v,bool) or not isinstance(v,(int,float)) or not np.isfinite(v) for v in clip)):
            raise ValueError('Layer clip must be [x,y,width,height] source pixels')
        main_count += role=="main"
        accent_count += role=="accent"
        occluder_count += role=="foreground_occluder"
        if role=='foreground_occluder' and (ident!='foreground-occluder' or layer.get('receiver')!='subject'):
            raise ValueError('Foreground occluder must be foreground-occluder with receiver subject')
        if role=="main" and ident!="subject":
            raise ValueError("Main layer id must be subject")
        if role=="accent" and ident!="foreground-accent":
            raise ValueError("Accent layer id must be foreground-accent")
        seen.add(ident)
        previous=ROLES[role]
    if main_count!=1 or accent_count>1 or occluder_count>1:
        raise ValueError("Exactly one main and at most one occluder/accent required")


def dump(path, data):
    Path(path).write_text(json.dumps(data,indent=2,ensure_ascii=False,allow_nan=False)+"\n",encoding="utf-8")
