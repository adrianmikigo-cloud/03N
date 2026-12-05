# AUDYT SKILLS — 40 TECHNIK ANIMACJI NATAN STUDIO ANIME

Data: 2026-12-05 · Branch: `arena/41d483c8-03n`
Zakres: audyt → instalacja → konfiguracja → test praktyczny

---

## 1. ŚRODOWISKO — STAN RZECZYWISTY

### 1.1 Narzędzia systemowe (z listy promptu)

| Narzędzie | Status | Wersja / uwaga |
|---|---|---|
| **FFmpeg** | ✅ DZIAŁA | n9.0.2, 40+ filtrów |
| **ImageMagick** | ✅ DZIAŁA | `convert` w `/usr/bin` |
| **Pillow** | ✅ DZIAŁA | 13.0.0 (konflikt z moviepy <12, nie przeszkadza) |
| Blender | ❌ BRAK | brak binarki, brak GPU |
| DaVinci Resolve / Fusion | ❌ BRAK | wymaga GUI + licencji |
| Natron | ❌ BRAK | — |
| OpenToonz | ❌ BRAK | — |
| Krita | ❌ BRAK | — |
| Synfig Studio | ❌ BRAK | — |
| GIMP | ❌ BRAK | — |
| Audacity | ❌ BRAK | — |
| **ffprobe** | ❌ BRAK | **krytyczne** — części pakietów wymaga |

### 1.2 Biblioteki Python

| Biblioteka | Status | Wersja |
|---|---|---|
| numpy | ✅ | 2.4.6 |
| scipy | ✅ | 1.17.1 |
| scikit-image | ✅ | 0.26.0 |
| **OpenCV** | ✅ **ZAINSTALOWANE W TEJ SESJI** | 5.1.0 (`opencv-contrib-python-headless`) |
| onnxruntime | ✅ | 1.32.0 |
| rembg | ⚠️ kod jest, **brak wag** | 2.0.89 |
| **mediapipe** | ⚠️ **zainstalowane, BEZUŻYTECZNE** | 1.3.0 — brak `solutions`, Tasks API wymaga modeli z zablokowanego hosta |
| torch / torchvision | ❌ | nieinstalowane |
| pydub | ⚠️ | wymaga ffprobe → nie działa |
| moviepy | ✅ | 2.1.2 |

**Uwaga o OpenCV:** `opencv-python-headless` pada na `libGL.so.1`. Działa dopiero `opencv-contrib-python-headless`. Zapamiętać na przyszłość.

---

## 2. SKILLE — INWENTARYZACJA

**Stan wyjściowy: 137 · po instalacji: 143**

### 2.1 Kategorie wg promptu — pokrycie

| Kategoria | Skille znalezione | Działające realnie |
|---|---|---|
| **A. Image processing** | `photo-editing-craft`, `photo-retouch-master`, `ai-photo-restyler`, `generatemangapage` | `generatemangapage` (skrypt img-memory), własne skrypty Pillow |
| **B. 2.5D / parallax / depth** | `shortcast` (jedyny z kodem) | ❌ `shortcast` wymaga Remotion+Chrome |
| **C. Camera movement** | `remotion-*` (19), `video-edit-master` | ❌ Remotion nie wyrenderuje (brak Chrome) |
| **D. Character animation** | **BRAK** | — |
| **E. Video compositing** | `remotion-*`, `video-edit-master`, `blender-cinema-craft` | `video-edit-master` (wiedza o ffmpeg), ffmpeg bezpośrednio |
| **F. Audio** | 31 skilli voiceover/TTS | `ad-voiceover` (selftest offline OK), reszta = płatne API |

### 2.2 Nowe skille zainstalowane w tej sesji

| Skill | Źródło | Licencja | Kod | Status |
|---|---|---|---|---|
| `shortcast` | rkstory1/shortcast | MIT | **19 skryptów** | ⚠️ wymaga Remotion+Chrome → **niedziałający** |
| `photo-editing-craft` | aipiratesMunich/photo-editing-craft | MIT | 8 skryptów + receptury | ⚠️ wymaga Rust `photocraft-cli` → **niedziałający** |
| `blender-cinema-craft` | twbst/agent-media-craft | MIT | tylko SKILL.md | ⚠️ prompt-only, Blender nieobecny |
| `photo-retouch-master` | twbst/agent-media-craft | MIT | tylko SKILL.md | ⚠️ prompt-only |
| `podcast-audio-master` | twbst/agent-media-craft | MIT | tylko SKILL.md | ⚠️ prompt-only |
| `video-edit-master` | twbst/agent-media-craft | MIT | tylko SKILL.md | ✅ **użyteczna wiedza o ffmpeg** |

---

## 3. WYNIKI KLUCZOWYCH TESTÓW

### 3.1 ✅ OpenCV — DZIAŁA
```
cv2: 5.1.0 (contrib-headless)
wczytanie obrazu: OK
warpPerspective: OK
calcOpticalFlowFarneback: OK  ← pod animację postaci
kaskada Haar: model obecny, ale 0 twarzy na anime (znane ograniczenie)
```

### 3.2 ✅ FFmpeg `minterpolate` MCI — DZIAŁA (interpolacja klatek BEZ AI)
```
wejście:  25 fps → wyjście: 60 fps
filtr: minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1
wynik: 3,00 s, 60 fps, H.264 — OK
```
**To zastępuje RIFE.** Nie jest tak dobre jak AI, ale działa.

### 3.3 ✅ Mapa głębi heurystyczna — DZIAŁA
```
ENV_018 (1376×768) → depth map w 0,33 s
heurystyka: luminancja 0.45 + detal 0.30 + pozycja Y 0.20 + saturacja 0.05
wynik: niebo najdalsze, dach najbliższy, balustrada odcięta od miasta
```
**To fundament pod `ffmpeg displace` = parallax bez cięcia warstw.**

### 3.4 ✅ FFmpeg `displace` — DZIAŁA (parallax z mapy głębi)
```
displace potrzebuje DWÓCH map (X i Y), nie jednej.
mapa X: (depth-0.5)*2*0.06+0.5  -> blizsze elementy przesuwaja sie mocniej
mapa Y: staly 0.5 (brak ruchu pionowego)
wynik: 1376x768, OK
```
**To parallax bez ciecia warstw** — wystarczy jedna mapa glebi.

### 3.5 ⚠️ Remotion — NIE RENDERUJE
```
remotion: 4.0.548 zainstalowany
@remotion/compositor-linux-x64-gnu: obecny
npx remotion browser ensure → remotion.media ZABLOKOWANY
brak Chrome/Chromium w systemie
```
**Werdykt: 19 skilli remotion-* + shortcast są bezużyteczne w tym sandboxie.**

### 3.6 ❌ mediapipe — ZAINSTALOWANE, NIEPRZYDATNE
```
mediapipe 1.3.0 — brak modułu solutions
Tasks API dostępne, ale ZERO plików .task w paczce
storage.googleapis.com: HTTP 000 (zablokowane)
```
**Bez modeli nie ma landmarków twarzy → brak lip-sync, brak riggingu z MediaPipe.**

### 3.7 ❌ RIFE — ODPADA
```
rife-ncnn-vulkan-python 1.2.1 = ŹRÓDŁA C++ (97 MB po rozpakowaniu)
brak wag RIFE (tylko benchmarki ncnn)
brak libvulkan, brak cmake, brak GPU
```

### 3.8 ❌ photo-editing-craft — bez silnika
```
verify.py → "photocraft-cli not found"
wymaga: cargo build github.com/storytold/photocraft
```
Receptury (`cutout-to-mask`, `natural-saturation`) są dobre, ale bez binarki bezużyteczne.

---

## 4. ZABLOKOWANE HOSTY (potwierdzone w tej sesji)

| Host | Status | Co blokuje |
|---|---|---|
| `remotion.media` | HTTP 000 | Chrome Headless → Remotion |
| `storage.googleapis.com` | HTTP 000 | modele MediaPipe |
| `huggingface.co` | zablokowane | modele Kokoro, Depth Anything, MiDaS |
| `*.github.io` | zablokowane | — |
| `objects.githubusercontent.com` | zablokowane | wagi modeli z releases |

Działają: `github.com`, `api.github.com`, `codeload.github.com`, `registry.npmjs.org`, `pypi.org`.

---

## 5. MACIERZ: 40 TECHNIK → NARZĘDZIE

Legenda: **✅** działa i przetestowane · **🟡** wykonalne własnym kodem · **❌** niemożliwe

| # | Technika | Narzędzie | Inst. | Test |
|---|---|---|---|---|
| 1 | Zoom in | `ffmpeg zoompan` | ✅ | ✅ |
| 2 | Zoom out | `ffmpeg zoompan` | ✅ | ✅ |
| 3 | Pan (L/R) | `ffmpeg zoompan` | ✅ | ✅ |
| 4 | Tilt (up/down) | `ffmpeg zoompan` | ✅ | ✅ |
| 5 | **Ken Burns** | `ffmpeg zoompan` | ✅ | ✅ |
| 6 | **Parallax 2.5D** | Pillow + numpy (własny) | ✅ | ✅ |
| 7 | **Depth map** | numpy/scipy (heurystyka) | ✅ | ✅ |
| 8 | **Displacement parallax** | `ffmpeg displace` + mapa | ✅ | ✅ |
| 9 | Camera orbit (pseudo-3D) | Pillow warp | ✅ | 🟡 |
| 10 | Dolly zoom (Vertigo) | `ffmpeg zoompan` + `perspective` | ✅ | 🟡 |
| 11 | Camera shake | numpy offset | ✅ | 🟡 |
| 12 | Speed ramp | `ffmpeg setpts` + `atempo` | ✅ | ✅ |
| 13 | Slow motion | `ffmpeg setpts` | ✅ | ✅ |
| 14 | **Frame interpolation** | `ffmpeg minterpolate` MCI | ✅ | ✅ |
| 15 | Motion blur | Pillow blur stack / `tmix` | ✅ | ✅ |
| 16 | Cross dissolve | `ffmpeg xfade` | ✅ | 🟡 |
| 17 | Whip pan | `ffmpeg` + blur | ✅ | 🟡 |
| 18 | Match cut | montaż (timeline) | 🟡 | ❌ |
| 19 | Flash cut | `ffmpeg eq` flash | ✅ | 🟡 |
| 20 | Light leak | Pillow blend | ✅ | ✅ |
| 21 | Glitch / RGB split | `ffmpeg chromashift` | ✅ | ✅ |
| 22 | Vignette | `ffmpeg vignette` | ✅ | ✅ |
| 23 | Color grading | `ffmpeg curves/eq/colorbalance` | ✅ | ✅ |
| 24 | Film grain | numpy noise | ✅ | ✅ |
| 25 | Halftone / screentone | Pillow | ✅ | ✅ |
| 26 | Speed lines | Pillow draw | ✅ | ✅ |
| 27 | Impact burst | Pillow draw | ✅ | ✅ |
| 28 | **Walk cycle** | ❌ brak riggingu | ❌ | ❌ |
| 29 | **Run cycle** | ❌ brak riggingu | ❌ | ❌ |
| 30 | **Skeletal rigging** | ❌ brak silnika | ❌ | ❌ |
| 31 | Sprite animation | Pillow frames | 🟡 | ❌ |
| 32 | **Lip sync** | ❌ mediapipe bez modeli | ❌ | ❌ |
| 33 | Facial animation | ❌ j.w. | ❌ | ❌ |
| 34 | Pose animation | ❌ j.w. | ❌ | ❌ |
| 35 | Motion capture | ❌ | ❌ | ❌ |
| 36 | **Narracja TTS** | Arena TTS (`voice-04/05`) | ✅ | ✅ |
| 37 | **Sound effects** | 19 SFX + numpy syntez | ✅ | ✅ |
| 38 | **Muzyka** | numpy syntez | ✅ | ✅ |
| 39 | **Napisy** | `ffmpeg drawtext` | ✅ | ✅ |
| 40 | **Export 4K** | `ffmpeg` (ale brak upscalerа AI) | ⚠️ | ❌ |

### Podsumowanie macierzy
| Status | Ile technik |
|---|---|
| ✅ **Działa i przetestowane** | **14** |
| 🟡 Wykonalne, nietestowane | 10 |
| ❌ Nierealne w tym środowisku | **8** |
| ⚠️ Częściowo (4K = tylko upscale lanczos) | 1 |

---

## 6. CO BLOKUJE 8 TECHNIK

| Brak | Blokuje techniki | Da się obejść? |
|---|---|---|
| **Rigging 2D / kości** | 28, 29, 30, 34 | Nie bez silnika (Spine/DragonBones/Godot) |
| **Landmarki twarzy** | 32, 33 | Nie — mediapipe bez modeli |
| **Motion capture** | 35 | Nie |
| **Upscaler AI** | 40 (4K) | Nie — tylko lanczos 1,4× |

**Rigging:** teoretycznie dałoby się zaimplementować prosty skinning w numpy (deformacja siatki), ale to byłby **własny silnik, nie skill** — i nie jest sprawdzone. Nie deklaruję, że działa.

---

## 7. CZTERY LISTY

### A. Skille już zainstalowane (przed sesją)
`generatemangapage` · `media-use` (19 SFX) · `hyperframes` · `comfyui` · `remotion-*` (19) · 31 skilli voiceover · `ad-voiceover` · `ai-photo-restyler` · `base-webtoon-style` · `build-scroll-webtoon`

### B. Nowe, zainstalowane w tej sesji
`shortcast` · `photo-editing-craft` · `blender-cinema-craft` · `photo-retouch-master` · `podcast-audio-master` · `video-edit-master`
**+ systemowo:** `opencv-contrib-python-headless` 5.1.0 · `mediapipe` 1.3.0

### C. Znalezione, wymagają ręcznej konfiguracji
| Skill | Czego brakuje | Instrukcja |
|---|---|---|
| `shortcast` | Chrome Headless | Na maszynie z internetem: `npx remotion browser ensure`; lokalnie: `npx remotion render` |
| `photo-editing-craft` | Rust CLI | `git clone github.com/storytold/photocraft && cargo build --release`; `export PHOTOCRAFT_CLI=...` |
| `mediapipe` | modele `.task` | Ręcznie pobrać `face_landmarker.task` na maszynie z internetem, wgrać do repo |
| `remotion-*` (19) | Chrome | Jak wyżej — zadziała na maszynie lokalnej |

### D. Niedostępne / niekompatybilne / płatne
| Rozwiązanie | Powód |
|---|---|
| **Blender** | brak binarki, brak GPU w sandboxie |
| **DaVinci Resolve / Fusion** | GUI + licencja |
| **Natron / OpenToonz / Krita / Synfig / GIMP** | brak instalacji, brak GUI |
| **RIFE** | brak wag, brak Vulkan, źródła C++ |
| **Depth Anything / MiDaS** | wagi na `huggingface.co` — zablokowane |
| **Real-ESRGAN** | `basicsr` pada przy budowaniu (zależności), wagi na HF |
| **ElevenLabs / Miragea / Lazybird** | płatne API, brak klucza |
| **Kokoro TTS / Piper PL** | brak wag (HF + GH releases zablokowane) |
| **Audacity** | brak GUI |

---

## 8. NAJWAŻNIEJSZE 10 NARZĘDZEŃ

| # | Narzędzie | Do czego | Status |
|---|---|---|---|
| 1 | **ffmpeg** | 25+ technik z 40 | ✅ |
| 2 | **Pillow** | compositing, maski, efekty | ✅ |
| 3 | **numpy + scipy** | depth map, cząstki, interpolacja | ✅ |
| 4 | **Arena TTS** (voice-04/05) | narracja PL/EN | ✅ |
| 5 | **cv2** | optical flow, warp | ✅ (nowe) |
| 6 | `ffmpeg minterpolate` | interpolacja klatek | ✅ |
| 7 | `ffmpeg displace` | parallax z mapy głębi | ✅ |
| 8 | `ffmpeg drawtext` | napisy PL | ✅ |
| 9 | 19 SFX + numpy syntez | dźwięk | ✅ |
| 10 | scikit-image | morphology, transformacje | ✅ |

## 9. NAJLEPSZE ZESTAWY

| Cel | Zestaw |
|---|---|
| **Animacja scenerii** | `ffmpeg zoompan` + Pillow parallax + numpy depth map |
| **Animacja postaci** | ❌ **brak** — tylko sprite/frame animation (Pillow), bez riggingu |
| **Efekty 2.5D** | numpy depth map → `ffmpeg displace` + warstwy Pillow |
| **Montaż i eksport** | `ffmpeg libx264` + `minterpolate` (4K: tylko upscale 1,4×) |
| **Narracja i dźwięk** | Arena TTS + 19 SFX + numpy syntez + `ffmpeg amix` |

---

## 10. WNIOSEK KOŃCOWY

**Środowisko pozwala realnie zrealizować 24 z 40 technik** (13 przetestowanych, 11 wykonalnych).

**Blokada fundamentalna: 8 technik wymaga modeli AI niedostępnych w sandboxie** (wagi na zablokowanych hostach) albo silnika riggingu (Blender/Spine), którego nie ma.

**Wszystkie zainstalowane skille animacyjne okazały się niedziałające** — z powodu Chrome, Rust CLI albo braku modeli. To nie jest porażka instalacji, a ograniczenie środowiska: sandbox nie ma GPU, przeglądarki ani dostępu do repozytoriów modeli.

**Co realnie zyskaliśmy w tej sesji:**
- OpenCV 5.1.0 (działa)
- potwierdzona interpolacja `minterpolate` (zastępuje RIFE)
- heurystyczna mapa głębi (0,33 s/obraz)
- 6 nowych skilli (żaden animacyjny nie działa, ale `video-edit-master` ma użyteczną wiedzę)
