"""Package only audited distributable files, excluding local/private QA data."""
import argparse
import json
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from release_audit import ROOT,inventory

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--out',required=True)
    args=p.parse_args()
    out=Path(args.out).resolve()
    if out.exists():raise FileExistsError('Archive exists; choose a new path')
    if out.is_relative_to(ROOT):raise ValueError('Place archive outside source directory')
    files=inventory()
    with ZipFile(out,'x',compression=ZIP_DEFLATED) as archive:
        for entry in files:
            info=ZipInfo('layered-holo-card/'+entry['path'],date_time=(2026,1,1,0,0,0))
            info.compress_type=ZIP_DEFLATED
            archive.writestr(info,(ROOT/entry['path']).read_bytes())
        archive.writestr('layered-holo-card/RELEASE-MANIFEST.json',json.dumps({'version':'0.1.0','status':'beta','files':files},indent=2))
    print(f'{out}: {len(files)+1} files')
