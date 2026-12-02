# Develop and verify RISKⁱ

Run commands from the repository root. Serve native ES modules over HTTP; double-clicking HTML does not reproduce fetch, module or storage behaviour. No frontend package installation or compilation is required.

```sh
python -m http.server 8783 --bind 127.0.0.1
```

Open <http://127.0.0.1:8783/index.html?lang=en>. Change `lang=en` to `lang=de`. The static server cannot train models. For that, use Python 3.12 and Node 24, create a virtual environment, install `industrial/requirements.txt`, then run `python -m industrial.service`. Open <http://127.0.0.1:8765/industrial.html?lang=en> **on the service origin**, not on the static server. See [the lab guide](INDUSTRIAL_INTELLIGENCE.md) for registry storage, rollback, inference abstention and the optional local model.

## Checks (from a complete Git checkout)

```sh
python tools/audit_portfolio.py
node --test tests/*/*.test.mjs
python -m pip install -r industrial/requirements-test.txt
python -m unittest discover -s tests/intelligence-lab -v
node tests/intelligence-lab/journey.mjs
```

The audit checks tracked module imports, root HTML links, media paths and navigation. The Node command uses a POSIX shell glob. The root `tests/validate*.py` scripts include historical release assertions; interpret them against their original release, not as evidence of a current browser pass. Keep reference fixtures when changing entry points.

## Browser and artifact acceptance

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/portfolio/browser.py
python tests/intelligence-lab/browser_lab.py --screenshots /tmp/riski-lab-captures
```

The portfolio runner starts a temporary server and exercises both languages at 1440×900 and 390×844; the lab runner needs port 8765 free. Inspect screenshots, PlantLife asset selection and diagrams, Mobility record persistence and export, and the absence of local training on Pages. A browser pass is not validation of a scientific prediction.

For an existing Pages artifact use `python tools/check_pages_artifact.py PATH_TO_ARTIFACT --checkout PATH_TO_MATCHING_CHECKOUT`. This checks selected paths and hashes, not the absence of nonpublic files. Review the upload directory independently. A passing PR does not authorize deployment.
