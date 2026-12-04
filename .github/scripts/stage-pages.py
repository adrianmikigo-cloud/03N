"""Stage an allowlisted public site; never publish all production folders.
Run from repository root: python3 .github/scripts/stage-pages.py [output-dir]
"""
from pathlib import Path
from urllib.parse import unquote, urlparse
import json
import shutil
import sys

root = Path.cwd().resolve()
out = Path(sys.argv[1] if len(sys.argv) > 1 else '_site').resolve()
if out == root or root.is_relative_to(out) or (out.is_relative_to(root) and out != root / '_site'):
    raise SystemExit('Unsafe staging directory')
out.mkdir(parents=True, exist_ok=True)
shutil.copy2(root / 'index.html', out / 'index.html')
shutil.copytree(root / 'assets', out / 'assets', dirs_exist_ok=True)
relative = Path('01-WEBSITES/NATAN-STUDIO-ANIME')
site = root / relative
# Runtime website only: tests, reports, source code and private production folders are excluded.
public = out / relative
public.mkdir(parents=True, exist_ok=True)
shutil.copy2(site / 'index.html', public / 'index.html')
for folder in ('assets', 'css', 'js', 'content'):
    shutil.copytree(site / folder, public / folder, dirs_exist_ok=True)
content = json.loads((site / 'content/content.json').read_text())
allowed_source = (root / '03-ANIMATION/NatanAnime001').resolve()
paths = [v['src'] for v in content['videos']]
if content['hero'].get('backgroundVideo'):
    paths.append(content['hero']['backgroundVideo'])
for value in sorted(set(paths)):
    parsed = urlparse(value)
    if parsed.scheme or parsed.netloc:
        continue  # Explicit external URLs do not need staging.
    source = (site / unquote(parsed.path)).resolve()
    if not source.is_relative_to(allowed_source) or source.suffix.lower() not in ('.mp4', '.webm'):
        raise SystemExit(f'Refusing unapproved production asset: {value}')
    if not source.is_file():
        raise SystemExit(f'Missing video: {source}')
    target = out / source.relative_to(root)
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, target)
print(f'Staged dashboard, anime portfolio and {len(set(paths))} original video references at {out}')
