"""Stage the offline runtime and editorial media in a new directory."""
import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import shutil
from urllib.parse import unquote, urlsplit
from worker_policy import worker_bytes

ROOT = Path(__file__).resolve().parents[1]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        self.refs.extend(v for k, v in attrs if k in ('href', 'src') and v)


MODULE = re.compile(r'''(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)["'](\.{1,2}/[^"']+)["']''')
STYLE = re.compile(r'''(?:url\(\s*|@import\s+(?=["']))["']?([^)"'\s;]+)''')


def check_dependencies(root, paths):
    for path in sorted(paths):
        source = root / path
        if path.suffix == '.html':
            links = Links()
            links.feed(source.read_text(encoding='utf-8'))
            refs = links.refs
        elif path.suffix in ('.js', '.mjs'):
            refs = MODULE.findall(source.read_text(encoding='utf-8'))
        elif path.suffix == '.css':
            refs = STYLE.findall(source.read_text(encoding='utf-8'))
        else:
            continue
        for ref in refs:
            url = urlsplit(ref)
            if url.scheme or url.netloc or not url.path:
                continue
            target = (source.parent / unquote(url.path)).resolve()
            if not target.is_relative_to(root) or target.relative_to(root) not in paths:
                raise ValueError(f'{path}: {ref} not staged')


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
        if (path.parts[0] in ('industrial', 'tests', 'tools', 'scripts')
                or any(part.startswith('.') for part in path.parts)
                or path.suffix.lower() in ('.sqlite', '.sqlite3', '.db', '.py')):
            raise ValueError(f'Cannot stage repository-only file: {path}')
        if path.is_absolute() or '..' in path.parts or src.resolve() != src or not src.is_file():
            raise ValueError(f'Missing or unsafe site member: {path}')
    check_dependencies(root, paths)
    return paths


def stage(root, output):
    paths = inventory(root)
    output.mkdir(parents=True, exist_ok=False)
    for path in sorted(paths):
        target = output / path
        target.parent.mkdir(parents=True, exist_ok=True)
        if path == Path('sw.js'):
            target.write_bytes(worker_bytes(root, paths))
        else:
            shutil.copyfile(root / path, target)
    print(f'Staged {len(paths)} files in {output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path, help='destination; must not exist')
    stage(ROOT, parser.parse_args().output)
