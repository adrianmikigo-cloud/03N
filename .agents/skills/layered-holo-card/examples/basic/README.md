# Try the included card

An original AI-generated teapot and leaf, created for this project without reference photos, brands or people. [Provenance](provenance.json). No exclusive copyright claim is made; provider terms apply.

From the repository root:

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory examples/basic/card
```

Open http://127.0.0.1:4173/preview/. Precomputed layers require no image provider and use the same runtime as new cards. Try internal-only motion, isolated layers, material switches and PNG export.

For a fresh result, attach `input.png` to an Agent with this Skill and say “Turn this image into a layered holographic card.” This requires an image editor.

Small silhouette defects remain near the lid, dark base and leaf tip. This is a runnable Beta illustration, not a perfect segmentation benchmark. Auxiliary prompts and extraction reports in `card/` provide provenance.
