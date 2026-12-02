"""Publication contracts; fixtures never touch live site or model data."""
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))
from public_site import stage


class PublicSite(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name) / 'source'
        self.out = Path(temp.name) / 'published'
        self.files = {
            'index.html': '<link rel="stylesheet" href="src/site.css"><script type="module" src="src/main.mjs"></script>',
            'src/main.mjs': 'export {x} from "./data.mjs"; import("./lazy.mjs");',
            'src/data.mjs': 'export const x = 1;',
            'src/lazy.mjs': 'export {};',
            'src/site.css': '@import url("./tokens.css"); @import "./tokens.css"; body{background:url("../assets/hero.svg")}',
            'src/tokens.css': ':root{}',
            'assets/hero.svg': '<svg/>',
            'content/media.json': json.dumps({'hero': {'path': 'assets/hero.svg'}}),
            'src/platform/public-files.json': '',
        }
        for name, text in self.files.items():
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text)

    def publish(self, omit=None, extra=()):
        groups = {}
        for name in [*self.files, *extra]:
            if name == omit or name.startswith('assets/'):
                continue
            path = Path(name)
            groups.setdefault(str(path.parent), []).append(path.name)
        (self.root / 'src/platform/public-files.json').write_text(json.dumps(groups))
        stage(self.root, self.out)

    def test_exact_public_files(self):
        self.publish()
        self.assertEqual(set(self.files), {p.relative_to(self.out).as_posix() for p in self.out.rglob('*') if p.is_file()})

    def test_missing_imports_fail_before_copy(self):
        for name in ['src/main.mjs', 'src/data.mjs', 'src/lazy.mjs', 'src/site.css', 'src/tokens.css']:
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, 'not staged'):
                self.publish(omit=name)
            self.assertFalse(self.out.exists())

    def test_repository_only_files_never_staged(self):
        for name in ['industrial/service.py', 'tests/a.mjs', 'data/cache.sqlite', '.github/workflows/test.yml']:
            path = self.root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text('')
            with self.subTest(name=name), self.assertRaisesRegex(ValueError, 'repository-only'):
                self.publish(extra=[name])
            self.assertFalse(self.out.exists())


if __name__ == '__main__':
    unittest.main()
