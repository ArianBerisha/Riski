"""Reproduce the staged worker bytes from the same verified inputs as the site."""
import hashlib
import json


def worker_bytes(root, paths):
    names = sorted(p.as_posix() for p in paths)
    # Hash the original worker template, not this function's output.
    inputs = [[name, hashlib.sha256((root / name).read_bytes()).hexdigest()] for name in names]
    revision = hashlib.sha256(json.dumps(inputs, separators=(',', ':')).encode()).hexdigest()
    policy = json.dumps(dict(revision=revision, paths=names), separators=(',', ':'))
    template = (root / 'sw.js').read_bytes()
    marker = b'null; // @staged-policy'
    if template.count(marker) != 1:
        raise ValueError('Missing or ambiguous worker policy marker')
    return template.replace(marker, policy.encode() + b';')
