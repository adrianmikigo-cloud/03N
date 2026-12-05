# v0.1.0 Beta release checklist

## Metadata

- Repository: `layered-holo-card-skill`; installed Skill: `layered-holo-card`.
- Description: Turn a photo into a layered 2.5D holographic card with original-color subjects, safe parallax, dynamic shadows and a portable Agent workflow.
- Topics: `agent-skill`, `codex`, `claude-code`, `holographic`, `parallax`, `image-processing`, `webgl`, `react`, `python`, `collectible-card`.
- Tag: `v0.1.0`; title: `v0.1.0 Beta`; mark **pre-release**.
- Release body: [CHANGELOG](CHANGELOG.md).

## Commit

`SKILL.md`, `README.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md`, `CHANGELOG.md`, `RELEASING.md`, `.gitignore`, `.github/`, `agents/`, `references/`, `scripts/`, `assets/`, `tests/`, `examples/basic/`, `requirements.txt`, `package.json`, `package-lock.json`, `tsconfig.json`.

The runnable example uses the generated still-life and documented derivatives. The README additionally includes two unchanged owner-supplied recordings in `assets/demo/`: `layered-holo-card-demo.gif` (hero) and `layered-holo-card-occlusion-demo.gif` (Capabilities). MIT does not relicense those recordings, depicted album/character artwork, dependencies or user photos; see third-party notices.

## Exclude

Environments, node_modules, Python caches, `.qa`, private outputs, test screenshots/videos, personal photos, celebrity/album/character test assets (except the two explicitly selected README GIFs), absolute local paths, credentials, logs, archives and historical internal acceptance diaries.

## Before publishing

- [x] Run release audit; review every file and image metadata.
- [x] Verify processing and renderer hashes against accepted implementation.
- [x] Fresh Python environment: dependencies and full Python tests.
- [x] Fresh `npm ci`: JS tests and TypeScript checks.
- [x] Install Skill into a new directory and verify installed entrypoint.
- [x] Test example motion, layers, materials and PNG in a real browser.
- [x] Check limitations, image provenance and notices.
- [ ] Confirm public-use rights for album and character artwork in both owner-supplied README GIFs; inclusion is not a license clearance.
- [ ] After upload, confirm hosted CI passes; local checks do not prove hosted CI passed.
- [ ] Select GitHub owner, upload reviewed files, create `v0.1.0` pre-release. Packaging scripts do not perform these external actions.

README order: promise/input/output → install/use → interactive example → capabilities → outputs → integration/tests → limitations/license.

Clean installation and the precomputed example do not constitute a fresh image-generation trial on every Agent/provider. New-image quality still requires the Skill's visual validation.

## Local release verification — 2026-09-11

Windows, fresh isolated Python 3.12 environment with no system-site packages: Pillow 12.3.0, NumPy 2.5.3, opencv-python-headless 4.13.0.92, installed without pip cache. Fresh npm installation from lockfile; TypeScript and Skill frontmatter checks passed. Processing/runtime: 16 files byte-identical to accepted source.

Tests: **68 passed, 0 failed** (Python 28, JS 11, browser 9, sustained motion 9, occlusion browser 5, export invariants 6). Public generated example used for browser/motion/export checks. Occlusion browser test used a private accepted output, excluded from distribution; portable synthetic occlusion regressions remain in Python/JS tests. Browser verification used standalone Edge because the in-app connection was unavailable.

Public sample PNG metadata contains no EXIF or text fields. Sensitive-value scanner rejects local paths, credential patterns, private keys and email addresses without displaying values; manual asset/provenance review remains necessary. No automated scan is a universal secrecy or copyright guarantee.
