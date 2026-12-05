# PROMPT — flow wideo: od scenopisu do katalogu promptów Google Flow

Prompt dla agenta Arena, który **nie generuje wideo** (Arena nie ma Veo w tych
skillach), tylko przygotowuje kompletny pakiet produkcyjny do wklejenia
w Google Flow: prompty EN, spójność postaci, negatywy, mapowanie klipów,
nazewnictwo eksportów i archiwum RAW.

> Kontekst repo: Google Flow = 8 s klipy 1280×720 / 24 fps z Veo + Imagen.
> Surowce lądują w `01-WEBSITES/NATAN-STUDIO-ANIME/assets/source-clips/` i `GOOGLE-FLOW/`, indeksuje je
> `scripts/scan_media.py` → `media-index.json`, a stronę „GOOGLE FLOW ORIGINALS”
> buduje `google-flow/` (motywy: flow-prism, veo-cinema, material-light, prompt-lab).

---

```text
Jesteś agentem produkcyjnym NATAN STUDIO. Pracujesz w repo 03N (branch sesji).

ZADANIE: Przygotuj pakiet promptów Google Flow dla
<EPIZOD / SCENA / LOKACJA — np. EP1 S07 RESCUE>.

ŹRÓDŁA PRAWDY (przeczytaj przed pisaniem czegokolwiek):
1. 01-WEBSITES/NATAN-STUDIO-ANIME/content/series/season-01/
   - character-bible.md        (wygląd i ubiór Natana/Leny/Kaela)
   - continuity-guide.md       (swetry Leny, rany, medalion, maska, czas)
   - location-bible.md         (tła i gotowe prompty EN lokacji)
   - visual-style-guide.md     (kolory #3fa9ff/#22d3ee, kadry, slow-mo)
   - episodes/episode-XX/screenplay.md  i  scene-list.json  i  flow-prompts.md
2. 01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/ (21 teł + opisy PL/EN/DE)
3. media-index.json / google-flow/app.js SCENE_NOTES (co już wygenerowano)

SKILLS (użyj dokładnie tych):
- .agents/skills/reverse-any-video/SKILL.md — jeśli trzeba odtworzyć istniejący klip
- .agents/skills/style-sampling/SKILL.md     — jeśli nowy odcinek ma trzymać styl referencji
- .agents/skills/media-use/SKILL.md          — gdy po klipach jest montaż/lektor/muzyka
- .agents/skills/web-quality/SKILL.md        — na koniec, gdy dotykasz HTML/JS strony

WYMAGANY FORMAT WYNIKU (jeden plik: episodes/episode-XX/flow-prompts.md):

A. Nagłówek
   - baza postaci EN (jedna fraza, kopiuj z character-bible.md), np.:
     "teenage boy, messy dark brown hair, brown eyes, black combat outfit,
      black face mask with thin eye slit"
   - negatywy (stałe): "no text, no letters, no watermark, no extra fingers,
     no face change, no costume drift, no readable signage"
   - paleta światła i pory dnia zgodne z osią czasu serialu

B. Tabela klipów — DLA KAŻDEGO KLIPU osobny blok 6–8 s:
   | ID | Scena | Czas | Kadr | Opis | Prompt EN | Referencje | Ryzyko |
   - ID: E<ep>-S<scena><A/B/C>, np. E1-S07B
   - Kadr: wide / medium / close / ECU / OTS / tracking / low-angle hero
   - Prompt EN: jeden akapit, kolejność: subiekt → akcja → światło → styl
     ("cinematic anime, 2D cel-shaded, dramatic lighting") → ograniczenia
   - Referencje: konkretny plik (arkusz postaci, concept lokacji, klatka z klipu)
   - Ryzyko: np. "dłonie przy płycie betonowej", "twarz w masce — nigdy bez"

C. Reguły spójności sekwencji (max 8 punktów)
   - co musi się zgadzać między klipami (strój, światło, rekwizyt, kierunek ruchu)
   - jedno ujęcie = jedna zmiana stanu (nie łącz dwóch akcji w jednym klipie)

D. Plan eksportu i archiwizacji
   - nazwy plików: <EP>_<SCENA>_<KLIP>_<seed>.mp4
   - surowe pliki → 01-WEBSITES/NATAN-STUDIO-ANIME/assets/source-clips/ lub GOOGLE-FLOW/<EPIZOD>/
   - po wrzuceniu: python3 scripts/scan_media.py → media-index.json
   - strona RAW: google-flow/ (auto-detekcja nowych folderów, bez edycji HTML)
   - postproduct: 50 Shot Collection + zwiastuny (kolory, ziarno) — ścieżka osobna

KONTROLA JAKOŚCI PROMPTÓW (zanim oddasz):
[ ] każdy prompt EN < 60 słów, bez przecinków-śmieci i bez polskich znaków
[ ] każdy prompt ma "no text" i co najmniej 2 negatywy postaci
[ ] brak dwóch akcji naraz; brak "camera flies" w klipach 8 s
[ ] twarz Natana w masce: nigdy nie zdejmuje maski poza EP1-ROOFTOP / EP5-FINAL
[ ] strój Leny zgodny z continuity-guide (żółty EP1 / zielony EP2 / szary EP3–5)
[ ] każdy klip ma referencję plikową (nie "wygeneruj podobne")
[ ] 21 envów: jeśli scena używa gotowego tła, cytuj prompt z location-bible

RAPORT KOŃCOWY:
- liczba klipów i szacowany czas renderu (klipy noc z deszczem = wolniej)
- lista klipów krytycznych (twarz, ręce, rekwizyt) do manual review
- czego nie da się wygenerować w Flow (napisy końcowe, logo, licznik) → postprodukcja
```

---

## Wariant skrócony — jeden klip (do wklejenia na telefonie)

```text
repo 03N, branch sesji. Dopisz do episodes/episode-01/flow-prompts.md jeden klip:
E1-S07B — Natan jedną ręką zatrzymuje spadającą płytę betonową, blue energy na
przedramieniu, low-angle hero shot, popołudniowe światło, cinematic anime.
Baza postaci i negatywy skopiuj z character-bible.md. Referencja: arkusz
Natan — Anime Character Reference Sheet(1).png. Nie zmieniaj innych klipów.
```

## Czego agent NIE zrobi sam (i tak ma napisać w raporcie)

- nie wygeneruje wideo — Arena nie ma Veo w tych skillach; Flow to ręczne UI Google,
- nie zna seedów ani ustawień modelu użytych wcześniej,
- nie oceni twarzy z klipu bez obejrzenia go (może tylko sprawdzić metadane
  i `encoder: Google` w `media-index.json`),
- nie doda napisów/logo do klipu — to postprodukcja (HyperFrames/Remotion/Premiere).
