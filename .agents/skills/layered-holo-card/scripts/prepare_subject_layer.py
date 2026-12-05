"""Standalone original-RGB cutout extraction; all output paths are explicit."""
import argparse
from pathlib import Path
from core import read_image, auxiliary, extract, dump

if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--original',required=True)
    p.add_argument('--keyed',required=True)
    p.add_argument('--key',required=True,choices=['green','magenta'])
    p.add_argument('--out',required=True)
    args=p.parse_args()
    out=Path(args.out)
    report_path=out.with_suffix('.report.json')
    if out.exists() or report_path.exists():
        raise FileExistsError('Output already exists')
    original=read_image(args.original)
    keyed,normalization=auxiliary(args.keyed,original.size)
    cutout,report=extract(original,keyed,args.key)
    out.parent.mkdir(parents=True,exist_ok=True)
    cutout.save(out,format='PNG')
    report['normalization']=normalization
    dump(report_path,report)
