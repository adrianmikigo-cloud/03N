# Layered Holo Card · v0.1.0 Beta

**Turn an ordinary image into a layered 2.5D holographic collectible card.**

![Layered Holo Card — live parallax and holographic material demo](assets/demo/layered-holo-card-demo.gif)

User-supplied demonstration recording; depicted album artwork is not covered by this project's MIT license. See [asset notices](THIRD_PARTY_NOTICES.md#user-supplied-demonstration-gif).

一张照片 → 自动准备必要的背景、主体、前景遮挡物与装饰图层 → 实时视差、主体浮起、动态阴影与全息材质。

Your image keeps its original ratio, composition and foreground colors. Movement reveals the depth; foil stays **under** the subject. This is an Agent Skill, not a hosted image service.

Supplementary input → output comparison:

| Input | Layered card — static export |
| --- | --- |
| ![Original generated still life](examples/basic/input.png) | ![Rendered card](examples/basic/card/final.png) |

An original AI-generated still life, with [provenance](examples/basic/provenance.json). Small edge defects remain; a static image cannot show motion. [Run the interactive example](examples/basic/README.md).

## Install → use

Requirements: **Python 3.10+**, local shell/filesystem, an Agent with image-editing tools that return local files, and a **WebGL2** browser. Image-editing access is not bundled; provider pricing and terms are separate. Node is needed only for development tests.

1. Download this repository (`layered-holo-card-skill`). Install into your Agent's supported skills directory:

   ```sh
   python scripts/install_skill.py --destination PATH_TO_AGENT_SKILLS/layered-holo-card
   ```

2. In the **installed** directory:

   ```sh
   python -m venv .venv
   # Windows:
   .venv/Scripts/python -m pip install -r requirements.txt
   # macOS / Linux:
   .venv/bin/python -m pip install -r requirements.txt
   ```

3. Start a new Agent session, attach a photo, and say:

   > Turn this image into a layered holographic card.

   > 把这张照片做成主体浮起的全息闪卡。

The Agent follows `SKILL.md`: inspect → background reconstruction → source-aligned extraction → layer validation → interactive preview. Missing tools or failed extraction are reported, not replaced with a flat-card fallback.

## Try the effect without an image provider

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory examples/basic/card
```

Open [the local example](http://127.0.0.1:4173/preview/). Move the pointer, switch materials, export PNG, or use **Inspect actual layers → Internal parallax only** to see depth without foil or whole-card tilt. Do not use `file://`.

## Capabilities

- Original file bytes, aspect ratio, crop, identity, coordinates and observed foreground RGB preserved.
- Background → optional midground → subject → optional `foreground_occluder` → optional accent. Extra layers require reliable boundaries and depth order.
- Continuously interpolated internal parallax independent of whole-card tilt and inertia. Pointer, touch, keyboard and reduced motion supported.
- Subtle neutral inter-layer shadows and background-only foil/glare/texture. No rainbow skin or colored rim lights.
- [Occlusion-aware safe motion](references/occlusion.md): desired extra motion is constrained by measured coverage. Do not invent hidden faces, text, logos or fingers for larger parallax.
- Static HDR JPEG/MPO auxiliary images accepted; full originals retained. Processing uses primary frame 0 as SDR, not gain-map HDR. True animated GIF/WebP/APNG remain rejected.
- Stationary printed regions and fixed embedded-photo windows can preserve text and composition.

Defaults preserve the approved effect without tuning. Expand **调整效果 / Adjust effects** for lift, parallax, accent depth, foil, glare, grain, shadow strength/softness, tilt and frame. Choose **默认 / 克制 / 更闪 / 更立体**, or **重置默认**. Missing accents are disabled; occluder motion never exceeds proven coverage. Natural edge/corner contact is valid, not a failure.

Agent requests such as “闪一点”, “更有立体感”, “阴影轻一点” map to the same [public parameter contract](references/parameters.md), not new images or another shader. For example, `"preset":"shimmer", "parameters":{"shadowStrength":0.75}` in request.json. Existing material (`subtle`, `rainbow`, `pearl`, `cosmic`, `metal`), depth, foil, frame and motion inputs remain compatible.

### Occlusion-aware foreground depth

Real foreground objects can sit in front of the subject with constrained safe motion: `background → subject → foreground_occluder`.

![Layered foreground depth — character and fairy accent demonstration](assets/demo/layered-holo-card-occlusion-demo.gif)

This user-supplied reference recording illustrates character/foreground-accent separation. The fairy is an accent, not a real foreground occluder; this recording is not evidence of measured occluder safe motion. For the actual constraint contract, see [occlusion-aware parallax](references/occlusion.md). Depicted character artwork is outside the MIT license; see [asset notices](THIRD_PARTY_NOTICES.md#additional-layered-depth-recording).

## Output

```text
output/
├── original.*                  # original bytes and metadata
├── background.png
├── subject.png                 # original RGB + alpha
├── foreground-occluder.png      # optional real obstruction
├── foreground-accent.png        # optional decoration
├── presentation.json
├── extraction.json / validation.json / prompts.json
├── recomposition.png
└── preview/
```

Occlusion/preservation evidence is added when needed. Preview exports a neutral-pose `final.png`. Review metadata and image rights before sharing personal outputs.

## Integration and tests

`SKILL.md` is the Agent contract; `scripts/` handles deterministic processing; `assets/runtime/` is the shared renderer. `assets/react-template/` wraps that same renderer. The example UI is not the Skill core.

```sh
python -m unittest discover -s tests -p "test_*.py"
npm ci
npm test
npx tsc
python scripts/release_audit.py
```

Browser tests: `npx playwright install chromium`, serve an output, then `npm run test:browser -- PREVIEW_URL NEW_ARTIFACT_DIRECTORY`. Select an installed channel using `LHC_BROWSER_CHANNEL`. Keep test artifacts outside the repository.

## Beta scope and license

[Known Limitations](references/known-limitations.md) · [Release notes](CHANGELOG.md) · [Release checklist](RELEASING.md)

Code/documentation: [MIT](LICENSE). [Dependency and provenance notices](THIRD_PARTY_NOTICES.md). The user-supplied demonstration GIFs are separate from the generated still-life example and are not licensed under MIT. No upstream implementation or texture assets are included. Numerical validation does not replace visual review.
