# Subtle physical depth

The values below are the unchanged default baseline. Optional [user parameters](parameters.md) independently scale lift, XY, accent, shadow and tilt; they never change interpolation rates or occlusion evidence.

Pointer values are in [-1,1]. A single RAF clock advances two independent interpolators: internal depth uses rate 22/s, whole-card tilt uses 10/s for gentle inertia. Pointer events update the target and never cancel queued frames or reset elapsed time. Idle/visibility resume starts a new clock interval; animation stops after both states settle. The hierarchy is perspective host → whole-card tilt plane → background optics / receiver shadows / independently translated subjects. Limit whole-card tilt to 7 degrees. Depth 1 gives main x/y excursion 1.45%/1.25%, lift up to 19px; midground 0.55x, accent 1.15x parallax and 1.2x lift. Default depth is 1; use about 0.8–1 for the intended layered-object feel, not inferred photographic depth. Reduced motion freezes tilt and parallax at zero, retaining static optics.

Shadow is projected onto the named lower receiver. Its position combines a lagged fraction of caster-to-receiver parallax and a small opposite-pointer light projection scaled by relative height. Increasing height slightly increases offset and blur and decreases opacity. Opacity stays <=0.056; accent <=0.042, capped at the previous low-depth photo opacity so restored motion does not darken its shadows. The source alpha is blackened and blurred; its original color is never used as the shadow color. Shadows on a cutout receiver are clipped to that receiver's alpha. No rim light, no spring overshoot, no heavy drop-shadow.

Preview has a fixed-card toggle to prove this is internal depth, not just whole-card tilt. Touch uses Pointer Events; two-dimensional motion does not require a device sensor. Page hidden/unmounted stops animation and releases graphics resources.

Inspect actual layers provides background, main and optional accent isolation, internal-only (tilt and foil forced off), and tilt-only (internal transforms and foil forced off). A separate Foil checkbox leaves depth intact. Missing accents are explicitly unavailable, never fabricated. Inspection is temporary; the saved scene layers remain intact.

`motion: false` freezes material pointer, internal displacement, lift and whole-card tilt. It differs from the preview's whole-card tilt toggle, which leaves internal motion enabled for inspection.

`foreground_occluder` follows [occlusion-aware bounds](occlusion.md), not the accent multiplier. Its desired relative XY is clamped independently per axis to measured coverage. This first coverage solver keeps extra Z at zero; no-fill cases may couple exactly to the receiver. Do not manufacture a shadow when relative height is zero. Inspect actual layers also provides occluder isolation and displays the measured budget.
