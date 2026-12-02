"""Stage the offline runtime and editorial media in a new directory."""
import argparse
import json
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]


def inventory(root):
    groups = json.loads((root / 'src/platform/public-files.json').read_text(encoding='utf-8'))
    media = json.loads((root / 'content/media.json').read_text(encoding='utf-8'))
    paths = {Path(folder) / name for folder, names in groups.items() for name in names}
    for item in media.values():
        if item['path']:
            path = Path(item['path'])
            if not path.is_relative_to('assets'):
                raise ValueError(f'Not a media asset: {path}')
            paths.add(path)
    for path in paths:
        src = root / path
        if path.is_absolute() or '..' in path.parts or src.resolve() != src or not src.is_file():
            raise ValueError(f'Missing or unsafe site member: {path}')
    return paths


def stage(root, output):
    paths = inventory(root)
    output.mkdir(parents=True, exist_ok=False)
    for path in sorted(paths):
        target = output / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(root / path, target)
    print(f'Staged {len(paths)} files in {output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='destination; must not exist')
    stage(ROOT, parser.parse_args().output)
