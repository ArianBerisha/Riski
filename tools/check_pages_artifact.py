"""Verify a downloaded github-pages artifact ZIP (or its inner artifact.tar), without extraction."""
import argparse
import hashlib
import tarfile
import zipfile
from contextlib import ExitStack
from pathlib import Path

ENTRIES = ('index.html', 'platform.html', 'classic.html', 'routes.html', 'engineering.html',
           'plantlife.html', 'suite.html', 'design-tokens.css', 'platform.css', 'styles.css',
           'app.js', 'data/registry.json', 'sw.js', 'src/platform/landing.mjs',
           'src/platform/ui.mjs', 'src/routes/workspace.mjs', 'src/routes/map-view.mjs',
           'src/routes/viewport.mjs', 'src/plantlife/studio.mjs')


def verify(archive, reference):
    with ExitStack() as stack:
        stream = stack.enter_context(open(archive, 'rb'))
        if zipfile.is_zipfile(stream):
            z = stack.enter_context(zipfile.ZipFile(stream))
            stream = stack.enter_context(z.open('artifact.tar'))
        else:
            stream.seek(0)
        tar = stack.enter_context(tarfile.open(fileobj=stream, mode='r:*'))
        found = {}
        for item in tar:
            name = item.name.removeprefix('./')
            if name in ENTRIES:
                if not item.isfile() or name in found:
                    raise ValueError(f'Unexpected artifact member: {name}')
                found[name] = hashlib.sha256(tar.extractfile(item).read()).digest()
        for name in ENTRIES:
            if found.get(name) != hashlib.sha256((reference / name).read_bytes()).digest():
                raise ValueError(f'Missing, nested or wrong revision: {name}')
    print(f'PASS: {len(ENTRIES)} root-relative artifact files match checkout')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('archive', type=Path)
    p.add_argument('--checkout', type=Path, default=Path(__file__).resolve().parents[1])
    args = p.parse_args()
    verify(args.archive, args.checkout)
