# Develop and verify RISKⁱ

Start the static server or local model service as described in the [README](../README.md). Work on a feature branch. Do not change data hashes, evidence statuses, storage keys or calculation fixtures as part of path cleanup.

## Test from a complete checkout

```sh
python tools/audit_portfolio.py
node tests/ap1/reference.mjs
node --test tests/*/*.test.mjs
python -m pip install -r industrial/requirements-test.txt
python -m unittest discover -s tests/intelligence-lab -v
node tests/intelligence-lab/journey.mjs
```

The Node wildcard assumes a POSIX shell. The AP1 command checks pinned source bytes; use an LF checkout. Historical `tests/validate*.py` assertions describe particular releases. They cannot establish that the current UI works.

## Stage the static site without publishing

```sh
python scripts/public_site.py /tmp/riski-preview/Riski
python -m http.server 8783 --bind 127.0.0.1 --directory /tmp/riski-preview
```

Use a new output directory; staging refuses to overwrite an existing one. Visit `http://127.0.0.1:8783/Riski/`. Test this subpath rather than only testing at an origin root. Keep service code, local databases, model state and historical fixtures out of public artifacts. `python tools/check_pages_artifact.py ARTIFACT --checkout CHECKOUT` compares the complete member set and file hashes against the intended inventory.

**Deployment gap:** `.github/workflows/static.yml` still passes `.` to the Pages upload action. It must stage and upload the verified directory before this branch is suitable for release. No deploy is needed to test staging.

## Browser acceptance

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/portfolio/browser.py http://127.0.0.1:8783/Riski /tmp/riski-captures
python tests/intelligence-lab/browser_lab.py --screenshots /tmp/riski-lab-captures
```

The portfolio runner uses German and English at 1440×900 and 390×844, with service workers blocked. Separately test offline reload with workers enabled. Check equipment picking and P&ID selection, scenario changes, Journey route composition and saved Trajectory records. Lab browser tests require port 8765 free. Report browser results separately from unit tests and engineering validation.
