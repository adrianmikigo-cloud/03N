"""Install this portable skill to an explicit Agent-selected directory."""
import argparse
import shutil
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
INCLUDE=('SKILL.md','README.md','LICENSE','THIRD_PARTY_NOTICES.md','CHANGELOG.md','RELEASING.md','requirements.txt','agents','references','scripts','assets','examples')

def install(destination):
    destination=Path(destination).resolve()
    if destination.exists():raise FileExistsError('Destination exists; will not overwrite an installed skill')
    if destination==ROOT or ROOT.is_relative_to(destination):raise ValueError('Destination cannot contain the source')
    if any((ROOT/name).is_dir() and destination.is_relative_to(ROOT/name) for name in INCLUDE):
        raise ValueError('Destination cannot be inside a copied resource directory')
    destination.mkdir(parents=True)
    for name in INCLUDE:
        source=ROOT/name
        if source.is_dir():shutil.copytree(source,destination/name,ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
        else:shutil.copy2(source,destination/name)
    return destination

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--destination',required=True,help='Full path of new layered-holo-card skill folder')
    args=p.parse_args()
    print(install(args.destination))
