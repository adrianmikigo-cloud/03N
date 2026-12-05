# NEW SEASON — AUDIO

All six trailers carry **original synthesized music beds** (no licensed third-party
music) mixed with the **original dialogue/AAC audio from the source shots**.

- Beds were synthesized with FFmpeg + NumPy (see `docs/production-archive/trailer-build/`):
  sub-bass impacts, heartbeat pulses, pad chords, plucked motifs and riser sweeps.
- SFX cues are placed on the actual shot-cut timeline of each trailer.
- Final loudness: `loudnorm I=-13 TP=-1.5 LRA=11`, 48 kHz stereo AAC.
- Source shots without audio (SHOT_24/25/26/27) are used with the bed covering their
  runs — no fake dialogue was invented.
- No external music files are shipped in this folder (trailers are self-contained).
