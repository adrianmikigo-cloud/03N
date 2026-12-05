import argparse
import json
from pathlib import Path
from core import inspect, read_image


def export_primary(source, destination):
    destination = Path(destination)
    if destination.suffix.lower() != '.png':
        raise ValueError('Primary visual must be a PNG')
    image = read_image(source)
    # Exclusive creation protects both the input and existing derived assets.
    with destination.open('xb') as stream:
        image.save(stream, format='PNG')

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description='Inspect source without modifying its pixels or ratio')
    parser.add_argument('image')
    parser.add_argument('--primary-out', help='New PNG path for editors unable to read MPO; original is untouched')
    args=parser.parse_args()
    report = inspect(args.image)
    if args.primary_out:
        export_primary(args.image, args.primary_out)
        report['primaryVisual'] = args.primary_out
    print(json.dumps(report,indent=2))
