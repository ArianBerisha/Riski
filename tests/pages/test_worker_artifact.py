import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0,str(Path(__file__).resolve().parents[2] / 'scripts'))
from public_site import stage


class WorkerArtifact(unittest.TestCase):
    def test_policy_tracks_paths_and_content(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / 'source'
            (root/'src/platform').mkdir(parents=True)
            (root/'content').mkdir()
            (root/'content/media.json').write_text('{}')
            groups = {'.':['sw.js','index.html'], 'content':['media.json'],
                      'src/platform':['public-files.json']}
            (root/'src/platform/public-files.json').write_text(json.dumps(groups))
            (root/'sw.js').write_text('const policy = null; // @staged-policy\n')
            policies = []
            for i, body in enumerate(['first','first','changed']):
                (root/'index.html').write_text(body)
                out = Path(tmp)/str(i)/'Riski'
                stage(root,out)
                policy = json.loads((out/'sw.js').read_text().removeprefix('const policy = ').strip().removesuffix(';'))
                self.assertEqual(policy['paths'],sorted(p.relative_to(out).as_posix() for p in out.rglob('*') if p.is_file()))
                policies.append(policy)
            self.assertEqual(policies[0],policies[1])
            self.assertNotEqual(policies[1]['revision'],policies[2]['revision'])
