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
sys.path.insert(0, str(ROOT / 'tools'))
from check_pages_artifact import inventory, stage as _unused
