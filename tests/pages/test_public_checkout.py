"""Full-source acceptance; deliberately fails if a checkout is incomplete."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import tarfile
import tempfile
from threading import Thread
import unittest
from urllib.request import urlopen
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
sys.path[:0] = [str(ROOT / 'tools'), str(ROOT / 'scripts')]
from check_pages_artifact import verify
from public_site import inventory, stage


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


class RealPublicCheckout(unittest.TestCase):
    def test_artifact_and_subpath(self):
        paths = inventory(ROOT)
        self.assertIn(Path('src/classic/evidence.mjs'), paths)
        self.assertIn(Path('src/plantlife/route-b/lab-view.mjs'), paths)
        self.assertNotIn(Path('app.js'), paths)
        self.assertFalse(any(p.parts[:2] == ('src', 'intelligence') for p in paths))
        with tempfile.TemporaryDirectory() as tmp:
            parent = Path(tmp) / 'www'
            site = parent / 'Riski'
            stage(ROOT, site)
            archive = Path(tmp) / 'artifact.tar'
            with tarfile.open(archive, 'w') as tar:
                tar.add(site, arcname='.')
            verify(archive, ROOT)
            with ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=str(parent))) as server:
                thread = Thread(target=server.serve_forever, daemon=True)
                thread.start()
                try:
                    base = f'http://127.0.0.1:{server.server_port}/Riski/'
                    for p in sorted(paths):
                        with self.subTest(path=str(p)), urlopen(base + quote(p.as_posix()), timeout=5) as response:
                            self.assertEqual(response.status, 200)
                            self.assertEqual(response.read(), (site / p).read_bytes())
                finally:
                    server.shutdown()
                    thread.join()
