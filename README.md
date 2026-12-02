# RISKⁱ

[Open the portfolio](https://arianberisha.github.io/Riski/). The homepage leads directly to two static engineering applications, in German or English.

- **[PlantLife Intelligence](plantlife.html)** — select equipment in a hydrogen research laboratory, follow process connections through the twin and diagram, inspect drawing references and compare simulated condition and intervention scenarios. Planning geometry is not a survey; simulated values are not measurements.
- **[Mobility Intelligence](mobility.html)** — assess daily exposure in **Today**, inspect route composition and coverage in **Journey**, and revisit saved results in **Trajectory**. Missing or incompatible exposure rates are not zero risk.

## Run and verify

From the repository root, run `python -m http.server 8783 --bind 127.0.0.1`. Open `http://127.0.0.1:8783/` or use `?lang=en`. No training service or frontend build is required.

```sh
node tests/ap1/reference.mjs
node --test tests/mobility/*.test.mjs tests/plantlife/lab-condition.test.mjs tests/plantlife/sw-lab.test.mjs tests/portfolio/*.test.mjs
python -m unittest discover -s tests/pages -v
```

`src/portfolio/` renders the homepage. `src/platform/` owns shared navigation, preferences, styling and the public inventory. `src/plantlife/route-b/` owns the laboratory; `src/mobility/`, `src/routes/` and `src/classic/` own the mobility workflows, routes and evidence-aware assessment. Copy and optional media are in `content/`. `app.js` and `tests/ap1/` are numerical references, not shipped interfaces.

[Runtime map](docs/ARCHITECTURE.md) · [Development and testing](docs/DEVELOPMENT.md) · [Editing the homepage](docs/CONTENT_AND_MEDIA.md) · [Artifact verification and required Pages fix](docs/REPOSITORY_AUDIT.md).

Only publish a verified staged directory, never the source checkout. Neither demonstration provides safety clearance. See [NOTICE.md](NOTICE.md).
