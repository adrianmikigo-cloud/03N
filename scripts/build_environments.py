#!/usr/bin/env python3
"""Build the single source of truth for the 21 Google Flow environments.

Source of truth (per environment folder under
01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/):
  - google_flow_prompt.txt          -> `flow` (camera + motion prompt, EN)
  - description.txt                 -> PL description (or PL/EN/DE for ENV_021)
  - lighting_perspective_atmosphere.txt -> PL lighting/perspective/atmosphere

Translations (EN/DE descriptions, PL/EN/DE titles) are maintained in
`01-WEBSITES/NATAN-STUDIO-ANIME/content/environments.json` and are the only
hand-edited part. Running this script:

  1. reads every ENV_* folder and every prompt/description TXT file,
  2. keeps existing translations for known ids,
  3. fills missing translations for brand-new env folders with the PL text
     (so nothing is ever silently dropped; a warning lists what needs review),
  4. writes a deterministic, sorted content/environments.json,
  5. makes the JSON a strict, formatting-stable output (no timestamps).

Usage (from repo root):
    python3 scripts/build_environments.py          # build + write
    python3 scripts/build_environments.py --check  # verify, exit 1 on drift

Why: environments.html used to hardcode 21 prompts and they drifted out of sync
with the source TXT files (20/21 differed). The page now fetches this JSON.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
ENV_ROOT = REPO_ROOT / "01-WEBSITES" / "NATAN-STUDIO-ANIME" / "assets" / "environments"
CONTENT_JSON = (
    REPO_ROOT / "01-WEBSITES" / "NATAN-STUDIO-ANIME" / "content" / "environments.json"
)

# Environments allowed to carry a bilingual `PL:/EN:/DE:` description file.
# Everything else is Polish-authored; EN/DE live in content/environments.json.
BILINGUAL_ALLOWED = {"ENV_021_NIGHT_LIVING_ROOM"}

HEADER_RE = re.compile(r"^[A-ZŁŚŻŹĆŃÓ][A-ZŁŚŻŹĆŃÓ ,.&'\-–—()/]+\s*[-–—]\s*\d", re.UNICODE)


def read_text(path: Path) -> str:
    """Read a UTF-8 TXT file and normalise line endings / whitespace."""
    if not path.exists():
        return ""
    raw = path.read_text(encoding="utf-8").replace("\r\n", "\n").strip()
    return re.sub(r"[ \t]+", " ", raw)


def strip_header(text: str) -> str:
    """Drop ALL-CAPS title lines such as `GOOGLE FLOW ANIMATION PROMPT – 01 – ...`.

    Only the first line is considered a header when it is fully uppercase and
    contains a title dash; body text is never touched.
    """
    lines = [l for l in text.split("\n") if l.strip()]
    if not lines:
        return ""
    first = lines[0]
    rest = lines[1:]
    if len(rest) and HEADER_RE.match(first.strip()) and "PROMPT" in first.upper():
        return "\n".join(l.strip() for l in rest).strip()
    return "\n".join(l.strip() for l in lines).strip()


def split_labeled(text: str) -> dict[str, str]:
    """Turn `Oświetlenie:/Perspektywa:/Atmosfera:` (or English) into a dict.

    Works for both layouts found in the repo: three lines, and one line with all
    labels inline (ENV_021). Values run from a label to the next label or EOT.
    """
    labels = {
        "lighting": ("oświetlenie", "lighting"),
        "perspective": ("perspektywa", "perspective"),
        "atmosphere": ("atmosfera", "atmosphere"),
    }
    names = [p for prefixes in labels.values() for p in prefixes]
    pattern = re.compile(
        r"(?:" + "|".join(re.escape(n) for n in names) + r")\s*:",
        re.IGNORECASE,
    )
    parts = pattern.split(text)
    found = pattern.findall(text)
    out: dict[str, str] = {}
    for name, value in zip(found, parts[1:]):
        key = name.lower().rstrip(":").strip()
        for canonical, prefixes in labels.items():
            if key in prefixes:
                out[canonical] = re.sub(r"\s+", " ", value).strip()
    return out


def description_blocks(text: str) -> dict[str, str]:
    """Split a description file into pl/en/de blocks.

    Plain files are Polish-only. Files that already carry `PL:`, `EN:`, `DE:`
    prefixes (like ENV_021) keep their per-language text.
    """
    blocks: dict[str, list[str]] = {"pl": [], "en": [], "de": []}
    found = False
    current = "pl"
    for line in text.split("\n"):
        m = re.match(r"^(PL|EN|DE)\s*:\s*(.*)$", line.strip(), re.IGNORECASE)
        if m:
            found = True
            current = m.group(1).lower()
            if m.group(2).strip():
                blocks[current].append(m.group(2).strip())
        elif line.strip():
            blocks[current].append(line.strip())
    if not found:
        joined = " ".join(l.strip() for l in text.split("\n") if l.strip())
        return {"pl": joined}
    return {k: " ".join(v).strip() for k, v in blocks.items() if v}


TITLE_FROM_DESC_RE = re.compile(r"^\d{1,2}\s*[–-]\s*(.+)$")


def looks_like_english(text: str) -> bool:
    """Heuristic: the Polish source files must stay Polish.

    Not a language detector — it catches the realistic failure mode found in
    ENV_021 (an English `Lighting:/Perspective:` block or an English-only
    description pasted into the PL source). Word-boundary matches keep
    `LED`, `Loft`, `Tokyo`, `Wi-Fi` and other loanwords from firing.
    """
    if not text.strip():
        return False
    english_markers = (
        r"\bthe\b",
        r"\bwith\b",
        r"\bthrough\b",
        r"\bwindow\b",
        r"\bwarm\b",
        r"\bcozy\b",
        r"\bwide\b",
        r"\bshot\b",
        r"\bevening\b",
        r"\blighting\b",
        r"\bperspective\b",
        r"\batmosphere\b",
    )
    lowered = text.lower()
    hits = sum(1 for m in english_markers if re.search(m, lowered))
    polish_markers = sum(
        1
        for m in (r"[ąćęłńóśźż]", r"\bjest\b", r"\boraz\b", r"\bprzez\b", r"\bwnętrz")
        if re.search(m, lowered)
    )
    return hits >= 3 and polish_markers == 0


def extract_title(desc_text: str) -> tuple[str, str]:
    """Return (title_en, body) where the file may start with `04 – JAPANESE HIGH SCHOOL`."""
    lines = [l for l in desc_text.split("\n") if l.strip()]
    if lines:
        m = TITLE_FROM_DESC_RE.match(lines[0].strip())
        if m:
            return m.group(1).strip(), "\n".join(lines[1:]).strip()
    return "", desc_text.strip()


def load_existing() -> dict[str, dict]:
    if not CONTENT_JSON.exists():
        return {}
    try:
        data = json.loads(CONTENT_JSON.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {}
    return {item["id"]: item for item in data.get("environments", []) if "id" in item}


def main(argv: list[str]) -> int:
    check_only = "--check" in argv
    existing = load_existing()

    folders = sorted(
        p for p in ENV_ROOT.glob("ENV_*") if p.is_dir() and p.name != "index.html"
    )
    if not folders:
        print(f"[environments] no ENV_* folders under {ENV_ROOT}", file=sys.stderr)
        return 1

    warnings: list[str] = []
    items: list[dict] = []

    for folder in folders:
        env_id = folder.name
        flow = strip_header(read_text(folder / "google_flow_prompt.txt"))
        desc_raw = read_text(folder / "description.txt")
        lpa_raw = strip_header(read_text(folder / "lighting_perspective_atmosphere.txt"))

        title_en, desc_body = extract_title(desc_raw)
        desc_blocks = description_blocks(desc_body)
        lpa = split_labeled(lpa_raw.replace("\n", " "))

        prev = existing.get(env_id, {})
        prev_langs = prev.get("languages", {})

        langs: dict[str, dict] = {}
        for lang in ("pl", "en", "de"):
            old = prev_langs.get(lang, {})
            source = desc_blocks.get(lang, "")
            if lang == "pl":
                # Polish descriptions are authored in the source TXT files:
                # the TXT always wins so the JSON cannot drift from the source.
                desc = source or old.get("desc", "")
            else:
                # EN/DE are translations maintained in this JSON file; a new
                # env folder falls back to its PL source until translated.
                desc = old.get("desc") or source or desc_blocks.get("pl", "")
            if not desc:
                warnings.append(f"{env_id}: empty {lang} description")
            langs[lang] = {
                "title": old.get("title") or "",
                "desc": desc,
                "lpa": old.get("lpa", {}),
            }

        # Fill language-agnostic lighting/perspective/atmosphere if not translated
        for lang in ("pl", "en", "de"):
            lpa_l = langs[lang]["lpa"]
            for key in ("lighting", "perspective", "atmosphere"):
                if not lpa_l.get(key):
                    lpa_l[key] = lpa.get(key, "")
            langs[lang]["lpa"] = {
                key: langs[lang]["lpa"].get(key, "")
                for key in ("lighting", "perspective", "atmosphere")
            }

        if not flow:
            warnings.append(f"{env_id}: google_flow_prompt.txt is empty or missing")
        if flow and prev and prev.get("flow") != flow:
            warnings.append(f"{env_id}: flow prompt changed vs content/environments.json")

        # Language guard: source TXT files are Polish; only allowlisted envs may
        # carry a bilingual `PL:/EN:/DE:` description. The Flow prompt itself is
        # always English and is not checked here.
        if env_id not in BILINGUAL_ALLOWED:
            for field, value in (
                ("description.txt", desc_body),
                ("lighting_perspective_atmosphere.txt", lpa_raw),
            ):
                if looks_like_english(value):
                    warnings.append(
                        f"{env_id}: {field} looks English — source files must stay Polish"
                    )

        items.append(
            {
                "id": env_id,
                "num": int(env_id.split("_")[1]),
                "image": f"assets/environments/{env_id}/main.png",
                "preview": f"assets/environments/{env_id}/preview.png",
                "flow": flow,
                "languages": langs,
            }
        )

    # Missing translations still carry the PL text; report them once, clearly.
    untranslated = [
        f"{it['id']}[{lang}]"
        for it in items
        for lang in ("en", "de")
        if it["languages"][lang]["desc"] == it["languages"]["pl"]["desc"]
    ]
    titleless = [
        f"{it['id']}[{lang}]"
        for it in items
        for lang in ("pl", "en", "de")
        if not it["languages"][lang]["title"]
    ]

    payload = {
        "schemaVersion": 1,
        "source": "01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments/*/*.txt (Polish sources; EN/DE translations live in this file)",
        "generator": "scripts/build_environments.py",
        "count": len(items),
        "environments": items,
    }
    text = json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=False) + "\n"

    if check_only:
        current = CONTENT_JSON.read_text(encoding="utf-8") if CONTENT_JSON.exists() else ""
        if current != text:
            print("[environments] content/environments.json is out of date", file=sys.stderr)
            return 1
        print(f"[environments] OK — {len(items)} envs in sync")
        return 0

    CONTENT_JSON.parent.mkdir(parents=True, exist_ok=True)
    CONTENT_JSON.write_text(text, encoding="utf-8")
    try:
        shown = CONTENT_JSON.relative_to(REPO_ROOT)
    except ValueError:  # custom output path in tests/tools
        shown = CONTENT_JSON
    print(f"[environments] wrote {shown} — {len(items)} envs")
    if untranslated:
        print("  needs translation (desc == PL): " + ", ".join(untranslated))
    if titleless:
        print("  needs title: " + ", ".join(titleless))
    for w in warnings:
        print("  warn: " + w)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
