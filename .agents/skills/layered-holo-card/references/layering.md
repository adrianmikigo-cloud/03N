# Layer contract

One opaque background plus an ordered array of full-canvas RGBA cutouts. All arrays retain the original oriented dimensions. Roles: `midground`, `main`, `foreground_occluder`, `accent`; exactly one main named `subject`, at most one occluder named `foreground-occluder` and one accent named `foreground-accent` in v1. A layer names a previously declared `receiver` or `background` for its shadow.

Accent is a semantic spatial decision, not a fixed subject category. A fairy, isolated petal, lens-near leaf or a distinct object reaching toward the camera may qualify. If ambiguous, use a single main layer and explain the decision. A connected face/nose must not be sliced out just to add depth. No automatic monocular depth model is claimed.

Each keyed source must contain only its intended layer, except the explicitly combined main source used by `splitFrom` in the [occluder contract](occlusion.md). Extraction uses auxiliary alpha evidence and original RGB. Never leave a duplicate phone/object behind in the main layer. Opaque overlap is rejected except a separately recorded, reviewed reconstructed underlay. If an accent occludes semantic subject content, handle that risk as an occluder, not a reason to invent hidden skin.

New layer types can use the same ordered contract with an explicit receiver in a later version. The renderer is not tied to a fairy, person, 3:4 image or vertical canvas. Natural contact with any edge or corner is valid. Preserve the original crop and intended layered depth; inspect moving crop boundaries rather than automatically shrinking the subject, reducing depth or rejecting its mask.

For a photograph embedded inside a poster, album cover or printed frame, a layer may declare `clip: [x,y,width,height]` in original source pixels. The renderer applies this as a fixed viewport around the moving cutout and its shadow, including static PNG export. This preserves the printed window while internal depth moves behind it. Do not use clip to hide a bad silhouette or crop an ordinary edge-touching subject; it must correspond to a real, already-visible graphic/photo boundary.
