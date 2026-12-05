# Known Limitations · v0.1.0 Beta

- **Provider-dependent extraction.** New pictures require an image editor; generated auxiliaries may shift details or reconstruct backgrounds imperfectly. Inspect actual outputs. No bundled segmentation model or learned depth estimator is claimed.
- **Fine/translucent boundaries.** The current source-guided solver emits binary alpha. Fine hair, stems, glow, smoke and transparent surfaces may lose detail. The included generated still-life has small defects at the lid, dark base and leaf tip; it illustrates workflow and motion, not perfect extraction.
- **Conservative occluder motion.** Coverage proof handles translation only. Extra Z is locked to the receiver; unknown underlay can reduce extra XY to zero. A third asset does not guarantee independent visible motion. Reviewed safe-region fill can increase margins; do not invent identity-sensitive content.
- **SDR derivatives.** HDR JPEG/MPO originals and metadata are saved byte-for-byte. PNG/WebGL derivatives use primary frame 0, without HDR gain-map dynamic range. Animation and unsupported multi-page inputs are rejected.
- **Browser requirements.** WebGL2, JSON import attributes and local HTTP are required (current evergreen browsers). GPU/browser appearance may vary. PNG export uses a neutral pose, not the current tilted perspective; the adjustable preview outline is not included.
- **Privacy.** Original metadata remains in output. Review before sharing.

Natural edge/corner contact and high subject coverage are supported compositions, not limitations. Structural failures remain explicit. Numerical checks do not certify visual quality. Generated hidden scenery is not observed source content.

## Later work (not release blockers)

Improve fine/translucent alpha fidelity, broaden cross-provider image trials and investigate perspective-aware occlusion proof. These do not justify changing the accepted Beta optical or motion parameters.
