"""Test-only fetch transport: exercise actual ASGI endpoints without a TCP socket."""
import json,sys,tempfile
from pathlib import Path
from fastapi.testclient import TestClient
from industrial.service import create_app
with tempfile.TemporaryDirectory() as tmp, TestClient(create_app(Path(tmp)/'registry.db'),base_url='http://127.0.0.1:8765') as c:
    for line in sys.stdin:
        msg=json.loads(line)
        r=c.request(msg['method'],msg['path'],json=msg.get('body'))
        print(json.dumps({'status':r.status_code,'data':r.json()}),flush=True)
