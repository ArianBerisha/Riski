# Development and acceptance

Serve the repository over loopback HTTP as described in the README. No training environment is needed. Application URLs and asset paths must work below `/Riski/`, not just at an origin root.

```sh
python tools/audit_portfolio.py
node tests/ap1/reference.mjs
node --test tests/*/*.test.mjs
python -m unittest discover -s tests/pages -v
python scripts/public_site.py /tmp/riski-preview/Riski
python -m http.server 8783 --bind 127.0.0.1 --directory /tmp/riski-preview
```

Use a new staging directory. From a separate shell with Chromium and Playwright installed, run `python tests/portfolio/browser.py http://127.0.0.1:8783/Riski /tmp/riski-captures`. Verify desktop/mobile, both languages, actual equipment picking and P&ID selection, Journey input through saved history, and offline reload with workers enabled. Do not equate unit tests or fixture staging with these checks. Historical `validate_v*.py` checks belong to the releases they name.

Verify a Pages tar or downloaded artifact ZIP with `python tools/check_pages_artifact.py ARTIFACT --checkout CHECKOUT`. Do not deploy the source checkout. The upload step in `.github/workflows/static.yml` still uses `.`. A repository-scoped GitHub credential with **Contents: write and Workflows: write** is needed to change workflow YAML; Pages runtime permissions do not authorize that edit. No deployment is needed to test an artifact.
