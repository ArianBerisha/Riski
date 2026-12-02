from pathlib import Path
import json
root = Path(__file__).resolve().parents[1]
windows = (root / 'scripts/start_windows.bat').read_text()
mac = (root / 'scripts/start_local.command').read_text()
assert 'cd /d "%~dp0.."' in windows
assert 'cd "$(dirname "$0")/.."' in mac
for launcher in (windows, mac):
    assert 'http.server 8783 --bind 127.0.0.1' in launcher
    assert 'http://127.0.0.1:8783/' in launcher
assert 'scripts/start_windows.bat' in (root / 'docs/DEVELOPMENT.md').read_text()
assert 'scripts/start_local.command' in (root / 'docs/DEVELOPMENT.md').read_text()
assert json.loads((root / 'data/registry.json').read_text())['release'] == '8.2.0-full-focused-navigation'
print('OK local start files')
