# RISKⁱ

Two interactive engineering applications, served as static files. [Open the portfolio](https://arianberisha.github.io/Riski/).

- **[PlantLife Intelligence](plantlife.html)** — select equipment in the hydrogen research laboratory, follow process connections through the twin and diagram, and compare simulated condition and maintenance scenarios. Drawing references, assumed display geometry and measured values are not interchangeable.
- **[Mobility Intelligence](mobility.html)** — assess daily exposure in **Today**, inspect route composition and coverage in **Journey**, and revisit saved results in **Trajectory**. Missing or incompatible exposure rates are not zero risk.

## Run and verify

From the repository root, `python -m http.server 8783 --bind 127.0.0.1`. Open `http://127.0.0.1:8783/` (or `?lang=en`). No local inference service, package installation or frontend build is required.

```sh
node tests/ap1/reference.mjs
node --test tests/mobility/records.test.mjs tests/plantlife/lab-condition.test.mjs tests/plantlife/sw-lab.test.mjs
python -m unittest discover -s tests/pages -v
python scripts/public_site.py /tmp/riski-preview/Riski
```

`src/portfolio/` renders the homepage. `src/platform/` owns shared navigation, preferences, styling and the public inventory. `src/plantlife/route-b/` owns the laboratory; `src/mobility/`, `src/routes/` and `src/classic/` own the mobility workflows, routes and evidence-aware assessment. Edit public copy in `content/portfolio/{de,en}.json` and editorial media in `content/media.json`. Historical root `app.js` and `tests/ap1/` are numerical references, not shipped interfaces.

**Publication:** upload only a checked staged tree, never the source checkout. The current workflow still uploads `.`; this branch is not cleared for deployment. See [NOTICE.md](NOTICE.md). Neither demonstration provides operational or safety authorization.
