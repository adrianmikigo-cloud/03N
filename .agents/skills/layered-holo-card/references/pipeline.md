# Image-preserving pipeline

Use an isolated Python environment and `python -m pip install -r requirements.txt`. There is no API key requirement for local processing. Image editing is performed by the host Agent's available tool; local scripts cannot invent occluded background on their own. If no editing tool is present, explain that missing capability before doing work.

## Prompts (replace semantic descriptions only)

For HDR JPEG/MPO, first run `python scripts/inspect_image.py IMAGE --primary-out NEW_PRIMARY.png` and use that primary SDR PNG as the image-editor target when the editor cannot decode MPO. This is an automatic lossless decode of frame 0, not a regenerated or resized image. Keep request.json `original` pointing to the original HDR file: extraction reads its primary pixels and output copies its complete bytes. All auxiliary edits must use the same primary visual; do not send the gain map as a second reference.

Background: “Edit this exact image. Remove [main subject and selected accent] and their cast/contact shadows, and reconstruct the scene hidden behind them. Keep all other already-visible background as unchanged as possible. Preserve exact canvas ratio, camera, crop, lighting and colors. No replacement subjects, new props, text, frame, foil or residual subject shadows. Return a saved full-resolution opaque image.”

Extraction: “Edit this exact image. Keep ONLY [one named layer] at precisely the same coordinates, scale, pose and silhouette. Replace the actual background with a uniform saturated [green OR magenta] field, including genuine background gaps inside the silhouette. Preserve subject pixels at every touched edge or corner; never shrink, crop, pad or recompose to expose a background corner. No shadows, gradients, checkerboard, new padding or outlines. Do not move, beautify or redraw the subject. Preserve complete visible details; do not complete cropped parts. Return a saved opaque full-canvas image.”

Choose green or magenta away from the target's edge colors; do not choose green for green foliage/clothing. If neither cleanly separates the foreground, explain the limitation instead of manufacturing a mask. Request all background/foreground edits from the SAME original, never from a previously generated edit. Save the exact prompts and tool/provider name; do not log secret credentials.

## Request file

Paths resolve relative to the request JSON. No fixed local paths or source-image names are required.

```json
{
  "original": "photo.jpg",
  "background": "background-edit.png",
  "layers": [
    {"id":"subject", "role":"main", "keyed":"main-keyed.png", "key":"magenta", "receiver":"background"},
    {"id":"foreground-accent", "role":"accent", "keyed":"accent-keyed.png", "key":"green", "receiver":"subject"}
  ],
  "material":"subtle",
  "depth":1,
  "foil":0.28,
  "frame":false,
  "motion":true,
  "prompts":{"provider":"host image editor", "background":"exact prompt", "subject":"exact prompt", "foreground-accent":"exact prompt"}
}
```

Omit the accent entry when not reliable. Required public input is the original image; the Agent supplies all auxiliary fields. Optional presets and intuitive controls follow [parameters](parameters.md); legacy material/depth/foil/frame/motion remain compatible. Do not ask users to understand keyed images.

For a real foreground object covering main, use [occlusion-aware assembly](occlusion.md). Reuse the combined main extraction plus one occluder extraction; never generate an unoccluded face. `splitFrom` partitions original pixels explicitly. Optional reviewed safe-region underlays need protected masks and recorded provenance; they are not subject replacements.

`prepare_layers.py` writes a new result directory, never in-place. Failed processing leaves an explicit error and no completed output. Intermediate edits stay outside that directory. `recomposition.png` is an inspection artifact, not a foil export. Serve the output root, not the preview subfolder, so relative layer URLs resolve.

The clean background is the generated plate, not an original-background patchwork. Re-inserting original background beside the silhouette restores baked contact shadows and can cause seams when the subject moves. Preserve background composition, lighting and palette through generation constraints and visual checks; do not claim pixel-exact background inpainting. Foreground RGB and original source bytes remain exact. A constrained OpenCV GrabCut step uses original pixels to refine only a narrow uncertain boundary band, never the certain interior/exterior or subject pose.

Composite graphics such as album covers may contain printed titles, labels or codes outside the moving photograph. To protect them from generative rewriting, `backgroundPreserveMask` may name an exact-size binary mask: white pixels are copied from the original, black pixels use the generated plate. This is only for stationary regions that do not overlap any foreground alpha; overlap is a hard failure. Record `backgroundPreserveReason`. The assembler exports the mask and uncomposited `background-source.png`, and validation rechecks both provenance branches. Do not use this mechanism around a subject silhouette or its baked shadow.
