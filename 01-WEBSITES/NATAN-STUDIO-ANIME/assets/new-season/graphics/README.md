# NEW SEASON — GRAPHICS

Trailer titles and end cards are **burned into the video** at render time
(FFmpeg `drawtext`), so no external graphic overlays are needed at runtime:

- End cards (all six trailers): black plate + gold divider + "NATAN: THE HIDDEN WARRIOR"
  + "NEW SEASON — COMING SOON" / "NATAN — NEW SEASON" (official) /
  "NATAN — NEW SEASON" variants per trailer brief.
- On-cut captions: e.g. "EVERY SECRET HAS A PRICE" (02), "ONE NAME. ONE LEGEND." (03),
  "EVERY WARRIOR HAS A NAME" (04), "THE HIDDEN WARRIOR" + "NEW SEASON" (05),
  "NEW SEASON" / "WATCH THE TRAILER" (06).
- Poster JPGs in `../posters/` are derived from real trailer frames with the same
  typographic system (Bebas/Big Shoulders, gold #FFD166 on dark navy, #4DA3FF accent).
