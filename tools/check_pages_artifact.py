"""Compare a Pages artifact.tar or its downloaded ZIP to the complete public inventory."""
import argparse
from contextlib import ExitStack
import hashlib
from pathlib import Path
import sys
import tarfile
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from public_site import inventory, ROOT, worker_bytes


def verify(archive, reference):
    reference = reference.resolve()
    paths = inventory(reference)
    expected = {p.as_posix() for p in paths}
    seen = set()
    with ExitStack() as stack:
        stream = stack.enter_context(open(archive, 'rb'))
        if zipfile.is_zipfile(stream):
            zip_file = stack.enter_context(zipfile.ZipFile(stream))
            stream = stack.enter_context(zip_file.open('artifact.tar'))
        else:
            stream.seek(0)
        tar = stack.enter_context(tarfile.open(fileobj=stream, mode='r:*'))
        for item in tar:
            name = item.name.removeprefix('./')
            if item.isdir():
                continue
            if not item.isfile() or name not in expected or name in seen:
                raise ValueError(f'Unexpected artifact member: {item.name}')
            wanted = worker_bytes(reference, paths) if name == 'sw.js' else (reference / name).read_bytes()
            if hashlib.sha256(tar.extractfile(item).read()).digest() != hashlib.sha256(wanted).digest():
                raise ValueError(f'Wrong revision: {name}')
            seen.add(name)
    if seen != expected:
        raise ValueError(f'Missing files: {sorted(expected - seen)}')
    print(f'PASS: exact artifact contents and hashes ({len(seen)} files)')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--checkout', type=Path, default=ROOT)
    args = parser.parse_args()
    verify(args.archive, args.checkout)
