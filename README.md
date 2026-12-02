# RISKⁱ

An independent bilingual engineering portfolio. [Homepage](https://arianberisha.github.io/Riski/) · [PlantLife](https://arianberisha.github.io/Riski/plantlife.html) · [Mobility](https://arianberisha.github.io/Riski/mobility.html). Public URLs follow deployed main; branch changes require local preview until released.

## PlantLife Intelligence

Explore the hydrogen laboratory through its equipment, 3D view, process diagram and evidence. The planning layout and condition trajectories are demonstrations, not plant measurements, validated failure predictions or maintenance instructions. A drawing reference need not include the original artwork.

## Mobility Intelligence

One application, two perspectives:

| Perspective | Workspaces | What changes when you interact |
|---|---|---|
| Personal Mobility | Today · Journey · Trajectory | Change daily activities, route or explicit distance and vehicle assumptions; inspect assessed exposure, save and revisit estimates. |
| Urban Mobility | Network · Risk Analysis · Infrastructure | Select a Berlin locality, road segment and mode; see recorded injury crashes, severity, missing exposure and assumption-based comparisons. Export the segment report. |

Personal results are research estimates, not individual safety guarantees. Person-km and vehicle-km are not interchangeable. Unassessed exposure is missing, never zero. Live personal routing sends requests to external providers; use the fictional route for private addresses. Municipal observations never feed the micromort model.

The municipal pilot uses the **2018** Berlin edition, not the entire national archive or present-day road conditions. `mobility.html?perspective=urban#network` enters the same shell; `urban.html` redirects old bookmarks. [Method](docs/MOBILITY_PRODUCT.md) · [edition, licences, source files and limitations](docs/MOBILITY_DATA.md).

## Repository guide

- `src/portfolio/`, `src/platform/`: previews, shared navigation, locale, design and public inventory.
- `src/plantlife/`: installation data adapters, rendering and simulation; `route-b/entry.mjs` starts the lab.
- `src/mobility/`, `src/routes/`, `src/classic/`: perspectives, common mapping, personal routes and evidence-aware calculations. Classic is not a second application.
- `data/`, `content/`, `assets/`: catalogues, engineering data and bilingual media references.
- `scripts/`, `tools/`, `tests/`, `docs/`: local preview, staging, artifact checks, regressions and references. `app.js` is the frozen, non-public AP1 input; `data/registry.json` also serves the runtime.

## Preview and verify

From the repository root, `python -m http.server 8783 --bind 127.0.0.1`. Open `http://127.0.0.1:8783/mobility.html?lang=en` (or `lang=de`). No application backend, dependency installation or bundler is required.

```sh
node tests/ap1/reference.mjs
node --test tests/mobility/*.test.mjs tests/plantlife/anchor-review.test.mjs tests/plantlife/lab-composed.test.mjs tests/plantlife/public-release.test.mjs tests/plantlife/lab-condition.test.mjs tests/plantlife/sw-lab.test.mjs tests/portfolio/*.test.mjs
python -m unittest discover -s tests/pages -v
```

[Development and browser acceptance](docs/DEVELOPMENT.md) · [runtime map](docs/ARCHITECTURE.md) · [portfolio content](docs/CONTENT_AND_MEDIA.md) · [interface conventions](docs/DESIGN.md) · [responsible use](NOTICE.md). The Pages workflow stages and verifies an explicit public artifact, not the full checkout.
