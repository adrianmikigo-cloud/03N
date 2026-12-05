# Voice profiles — registered narrator voices

Approved narrator voices for NATAN STUDIO productions. Each profile is a
registered Arena TTS voice (`add_voice` / `generate_speech`) with a stored
sample so the choice can be re-checked before a production.

## Registry

| ID | Language | Register | Gender | Use case | Status | Sample |
|---|---|---|---|---|---|---|
| `voice-04` | en | low, trailer/ad read | masculine | advertising | **APPROVED** | `samples/voice-04-sample-en.mp3` |
| `voice-05` | en | lower, character-heavy | masculine | characters | **APPROVED** | `samples/voice-05-sample-en.mp3` |
| `voice-01` | pl | cinematic trailer narrator | masculine | narration | reference | `samples/voice-01-sample-pl.mp3` |
| `voice-02` | pl | ad read | masculine | advertising | reference | `samples/voice-02-sample-pl.mp3` |

**In production use `voice-04` and `voice-05` for English narration.**
The `pl` voices are kept as reference samples only — the user has not approved
them for production.

## How to use

```
generate_speech(
  file_path="<project>/audio/<line>.mp3",
  text="<script line>",
  voice_id="voice-04",
)
```

`voice-04` and `voice-05` are English voices. Passing `language` is only needed
when the text differs from the audition language.

## Roles

| Voice | Best for |
|---|---|
| `voice-04` | Trailer / promo narration, cold opens, single-narrator pieces |
| `voice-05` | Character lines, dialogue-heavy scenes, alternate narrator take |

## Sample metrics

| Sample | Duration | Bitrate | Mean vol | Peak |
|---|---|---|---|---|
| `voice-04-sample-en.mp3` | 7.86 s | 32 kb/s | -19.4 dB | -1.9 dB |
| `voice-05-sample-en.mp3` | 9.91 s | 64 kb/s | -19.9 dB | -1.7 dB |

Both sit at a matched loudness, so switching between them needs no gain
correction in a mix.

## Constraints

- Voice IDs are session-scoped in Arena. If a fresh session does not resolve
  `voice-04` / `voice-05`, re-run `add_voice` with a `en` masculine trailer
  audition and confirm the register by ear before producing.
- No pitch control is exposed by `add_voice`. If a lower register is required
  beyond these voices, apply a pitch shift in post: ffmpeg `asetrate` + `atempo`
  (lowers the register while preserving tempo).
- Samples are approved deliverables and small enough for Git. Keep
  full-length narration in the project folder, not here.
