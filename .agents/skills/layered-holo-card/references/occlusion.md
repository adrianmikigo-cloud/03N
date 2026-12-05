# Occlusion-aware parallax

Identity and content authenticity precede extra motion. A real foreground object covering a subject is `foreground_occluder`, not `accent`. Examples include a phone plus its holding hand, bouquet, cup or instrument. Only split when spatial order and segmentation boundaries are reliable. Do not split all limbs. All masks use the original full canvas, with no shrinking or recropping.

## No-fill route

Reuse a combined main extraction containing the visible subject and occluder. Extract the occluder from the SAME original; do not generate the person behind it. Add:

```json
{"id":"foreground-occluder","role":"foreground_occluder",
 "receiver":"subject","splitFrom":"subject",
 "keyed":"occluder-keyed.png","key":"magenta",
 "desiredParallax":1.15,"occlusionRisk":"identity-sensitive"}
```

The assembler partitions observed pixels out of the combined main. An occluder may extend outside the receiver silhouette; those pixels reveal reconstructed background, not unknown face. Preserve them rather than clipping. Save the combined receiver source as coverage evidence and inspect mismatched extraction boundaries. No original RGB is replaced and no duplicate phone remains in the receiver. Current partition requires binary alpha; translucent occluders need a separate compositing/coverage proof and are not silently flattened.

## Limited reconstruction, not a blanket permission or ban

Sky, walls, ground, plants, blurred distance and small continuous clothing texture may provide a disocclusion margin after a limited, visually reviewed fill. Never fill unknown core facial features, facial contour, lettering, logos, precise fingers or other identity/semantic content just to increase motion. Preserve observed pixels and label synthesized pixels as reconstructed, never as source photography.

Optional occluder request `fill`:

```json
{"image":"reviewed-underlay.png","protectedMask":"protected-content.png",
 "regions":["continuous-clothing-texture"],
 "review":"Describe the actual filled area and why no identity/semantic content is changed."}
```

`image` is full-canvas RGBA, binary alpha, containing ONLY reviewed filled pixels inside the occluder footprint. `protectedMask` is a full-canvas black/white image: white means no reconstruction allowed. The Agent must mark actual sensitive regions, inspect both assets and record the exact edit prompt. Never use an empty protected mask to bypass a face/logo. Regions allowed by the script are `sky`, `wall`, `ground`, `plants`, `blurred-distance`, `continuous-clothing-texture`. These labels document a human/Agent visual judgment; they are NOT automatic semantic recognition. The script checks coordinates, confinement, protected-mask intersection, provenance and reconstruction consistency. If safe fill cannot be established, omit it; do not reclassify sensitive content.

## Measured range

Unknown underlay = occluder footprint intersected with the recorded receiver source, minus reviewed known fill. The source-pixel Chebyshev distance to the opaque occluder's outside bounds a simultaneous XY translation rectangle; one pixel is reserved for bilinear sampling. This accounts for holes and diagonal movement, not just four corners or a bounding box.

The manifest records `depth` (desired ratio), `desiredParallax` (1–1.2), `safeMotionRange`, `occlusionRisk`, `fill` provenance and `finalParallax`. Final XY is the minimum of desired EXTRA displacement and proven source-pixel range, converted to canvas percentages. It is relative to the receiver, not a cap on the whole person's motion. Resizing the preview does not change the source-space bound.

Important current limit: this is a translation coverage proof, not a 3D projection proof. Extra lift is currently zero; whole-card tilt and the parent's Z lift are inherited. Do not grant extra Z from a 2D margin: perspective can expose unknown areas even at zero XY. With no fill, a complete unknown silhouette normally has zero extra XY as well. Report this honestly. Do not call a coupled third layer independently floating, artificially darken its shadow, or silently force 1.15x. A later projected-coverage solver may unlock more depth without changing this authenticity rule.

## Verification

Check separately: background, subject with its real unknown hole, occluder, neutral recomposition, no-foil internal motion and whole-card tilt. A no-fill split must recompose identically to the combined extraction. For approved fill, verify all visible observed pixels remain exact, unknown regions remain covered over the FULL motion range, and identity-critical material was not synthesized. Numerical coverage cannot certify the semantic content of a fill. Preserve zero-budget results and state their limitation, rather than inventing pixels for a more impressive demo.
