# Surface presets

Optional [parameters](parameters.md) scale existing foil/gloss/microstructure contributions. All defaults are identity multipliers: no new shader pattern or default appearance. Material selection and effect presets are separate.

All patterns are generated procedurally by our shader; there are no third-party textures. Five user-facing presets share one optics stack: `subtle` (neutral silver, default), `rainbow` (fantasy/colorful art), `pearl` (soft interference), `cosmic` (sparse micro-sparkle), `metal` (fine directional structure).

Default foil is 0.28. Explicitly colorful fantasy/rainbow requests may use 0.78; do not select it for low-saturation skin/product photos without considering the background. Frame is off. Never alter subject RGB or add foreground glare. The background remains recognizable at rest, with broad oblique reflection and small microstructure rather than repeated loud stripes.

Public foil range is 0–1. Setting it to zero completely removes shader optics. Materials must not change depth strength or rarity tilt. A shader/context/load error is a failed preview, not permission to show a plain image and call it holographic.
