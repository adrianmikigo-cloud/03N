# Optional effect controls

No new visual preset replaces the approved renderer. Omitted controls have multiplier 1, preserving the existing depth, optics and motion exactly. Frame inherits the scene's existing `frame` (normally off). The shared contract is `assets/runtime/parameters.json`; Python assembly and browser use the same ranges and presets. Reject invalid/unknown values instead of silently substituting defaults.

## Agent inputs

The required user input remains one image. Add optional `preset` and `parameters` to request.json. Individual control names may also be supplied at request top level (these override nested values). Presentation JSON stores resolved `parameters`; React accepts the same object. Explicit parameter values override a preset. Preserve legacy `depth`, `foil`, `material`, `frame`, and `motion` on existing scenes; these form the baseline, not alternative sliders to multiply again.

```json
{"preset":"shimmer","parameters":{"shadowStrength":0.75}}
```

| Control | Range | Mapping |
| --- | --- | --- |
| depthStrength | 0–1.25 | Existing lift × value; does not change XY parallax |
| parallaxStrength | 0–1.25 | Existing parallaxX/Y × value; does not change lift or tilt |
| foregroundAccentStrength | 0–1.15 | Accent-only lift and XY multiplier; default retains 1.15× XY / 1.2× lift relative to main |
| rainbowStrength | 0–2 | Existing foil intensity × value, capped at 1; zero disables all background optics |
| glareStrength | 0–2 | Existing moving gloss contribution × value |
| textureStrength | 0–2 | Existing micro-grain and material sparkle × value |
| shadowStrength | 0–1.4 | Existing dynamic opacity × value, absolute cap 0.075 |
| shadowSoftness | 0–1.75 | Existing height-dependent blur × value |
| tiltStrength | 0–1.25 | Existing whole-card rotation × value; zero leaves internal depth active |
| frameStrength | 0–1 | Preview outline opacity; no layout/crop change |

Rainbow is the UI shorthand for the background foil stack, not a forced material change. Glare/texture remain beneath subjects, and follow the master foil strength. `textureStrength` controls both textureIntensity and sparkleIntensity; users need not tune them separately. Motion speed/clock and interpolation rates are unchanged. Frame remains preview-only, as in the baseline neutral PNG exporter.

## Four presets and language mapping

- Default (`default`): original baseline, all multipliers 1; frame inherits scene.
- Restrained (`restrained`): “低调一点”; lighter depth, optics, shadow and tilt.
- Shimmer (`shimmer`): “闪一点”; only foil/glare/texture increase.
- Depth (`depth`): “更有立体感”; only modest lift/parallax/accent increase.
- “阴影轻一点”: keep other settings, set shadowStrength to 0.75.
- “前景再浮一点”: if an accent actually exists, set foregroundAccentStrength to 1.1. Never create layers to satisfy a slider. For a real foreground occluder, retain the evidence-based safety constraint instead.

Use these mappings as clear starting values; an explicitly requested numeric value takes priority within the supported range. Do not regenerate assets to change a control. Missing accents have a disabled preview control.

## Safety and runtime

Occluder extra XY is recalculated as `min(desired relative XY × parallaxStrength, safe source-pixel coverage)`, separately per axis. Extra Z remains zero. The stored `occlusion.finalParallax` is the original baseline proof; effective runtime motion can be smaller or larger only within that same proven coverage. No parameter changes that proof, fills hidden faces, recolors cutouts or moves optics above foreground. Higher lift modifies shadow projection and softness through the existing height model; shadow color remains neutral.

The runtime handle provides `setParameters(partial)`, `getParameters()`, `setPreset(name)`, `resetParameters()`. Setters do not rebuild images or restart the pointer clock. Reset restores baseline multipliers, not the user's most recent custom settings. Material and layer inspection remain independent controls. Preview changes are temporary; pass parameters to request/presentation JSON to persist them. PNG export uses current optics/shadow controls in the existing neutral pose, not the dynamic pointer angle.

When copying the renderer, include all runtime files, including the JSON contract. Browser support requires JSON import attributes (current evergreen browsers); an unsupported browser fails explicitly.
