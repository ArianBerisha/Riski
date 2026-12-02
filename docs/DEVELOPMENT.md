# Development and acceptance

## Local preview

From the repository root run `python -m http.server 8783 --bind 127.0.0.1` and open <http://127.0.0.1:8783/>. Native ES modules and JSON fetches need HTTP; opening `index.html` from the filesystem is not equivalent. Alternatively, Windows users can open `scripts/start_windows.bat`; on macOS run `sh scripts/start_local.command`. Both launchers serve the repository root, not the scripts directory. No application server or training environment is required.

## Model and application checks

Use Node 24 for the numerical and JavaScript checks. From the repository root run `node tests/ap1/reference.mjs` for exact comparisons against the frozen Mobility implementation. Keep the reference bytes and catalog unchanged. `node --test tests/*/*.test.mjs` selects all nested Node tests in a POSIX shell; the narrower regression selection used for this layout change is in the README. Historical `tests/validate_v*.py` checks describe the releases they name.

## Public artifact

Use Python 3.12. `python -m unittest discover -s tests/pages -v` runs staging contracts and the full-source artifact test, which also opens a loopback socket. In a clean checkout, stage into a new directory:

```sh
python scripts/public_site.py /tmp/riski-preview/Riski
tar -cf /tmp/riski-preview.tar -C /tmp/riski-preview/Riski .
python tools/check_pages_artifact.py /tmp/riski-preview.tar --checkout .
python -m http.server 8783 --bind 127.0.0.1 --directory /tmp/riski-preview
```

Open <http://127.0.0.1:8783/Riski/>. Staging refuses to overwrite an existing destination. The artifact checker verifies membership and each file's contents, reproducing the generated service worker. The Pages workflow in `.github/workflows/static.yml` uses this staged-only procedure before upload. Running local checks does not publish the site.

## Browser acceptance

With Chromium and Python Playwright available, serve the staged site as above and run `python tests/portfolio/browser.py http://127.0.0.1:8783/Riski /tmp/riski-captures` in a second shell. Verify both language editions and both viewport sizes. Separately exercise equipment picking, P&ID selection, Journey-to-Trajectory persistence and offline reload with workers enabled. Do not equate archive, handler or unit checks with browser acceptance.
