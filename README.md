# RISKⁱ

RISKⁱ is Arian Berisha’s engineering portfolio. Its two interactive applications explore equipment condition and mobility safety. Both run in the browser, in German or English, without an application backend.

[Homepage](https://arianberisha.github.io/Riski/) · [Open PlantLife](https://arianberisha.github.io/Riski/plantlife.html) · [Open Mobility](https://arianberisha.github.io/Riski/mobility.html)

## PlantLife Intelligence

Select a component in the hydrogen research laboratory, follow its connections in the process diagram, then inspect its engineering data and drawing references. The 3D view, P&ID/PFD and inspector use the same equipment identifiers, so switching views does not change which component you are investigating.

For supported equipment, change load, operating hours or intervention assumptions to compare simulated condition trajectories. A source-sheet reference is not necessarily a bundled original drawing. The layout is a planning representation; the curves are demonstrations, not plant measurements, validated failure predictions or maintenance instructions.

## Mobility Intelligence

**Municipal analysis — Urban Road Safety.** From Mobility choose **Explore municipal road safety**, or open `urban.html` on a local preview. Select a Manhattan study window and year, inspect streets and reported cyclist-injury collisions, and compare infrastructure concepts. Reports export the input scope, matched event IDs, assumptions and sources. The pilot requests official NYC datasets or accepts local extracts; no observed pilot counts are hardcoded. See [product scope and method](docs/MOBILITY_PRODUCT.md) and [data and import guide](docs/MOBILITY_DATA.md).

**Personal Mobility** remains a separate analytical context:

| Workspace | What you can do |
|---|---|
| **Today** | Enter activities and exposure, adjust car or occupant assumptions, and inspect the estimated daily contribution in micromorts. |
| **Journey** | Inspect route segments and the distance covered by the model. Compare a fictional campus route or use the available live routing services. For modes without routing, enter distance explicitly. |
| **Trajectory** | Revisit assessments saved in this browser, distinguish complete from partial estimates, inspect a repeated-exposure scenario and export records. |

A micromort is a one-in-a-million probability of death. A modelled estimate is not a personal prediction. Mobility checks the exposure denominator before applying a rate: vehicle-kilometres and person-kilometres are not interchangeable. An unassessed segment is reported as missing coverage, not as zero risk. Urban collision counts are not converted to micromorts. Live personal route search uses external services; use the fictional route rather than entering confidential addresses.

## Where to work

| Location | Responsibility |
|---|---|
| `index.html`, `plantlife.html`, `mobility.html`, `urban.html` | Portfolio, lab, personal mobility and the municipal workspace. Old bookmarks retain compatibility entries. |
| [`src/portfolio/`](src/portfolio/), [`src/platform/`](src/platform/) | Homepage previews; shared wordmark, navigation, locale, UI and public-file inventory. |
| [`src/plantlife/`](src/plantlife/) | Laboratory data adapters, rendering, diagrams and condition models. The active lab starts in `route-b/entry.mjs`. |
| [`src/mobility/`](src/mobility/), [`src/routes/`](src/routes/), [`src/classic/`](src/classic/) | Urban adapters, analysis and map UI; personal workspaces and local history; route providers and geometry; evidence-aware individual assessment. `classic/` is not a second public product. |
| [`data/`](data/), [`content/`](content/), [`assets/`](assets/) | Engineering data and mobility catalogs; editable bilingual copy and media references; artwork. |
| [`tests/`](tests/), [`scripts/`](scripts/), [`tools/`](tools/) | Regressions; preview, NYC extract and staging commands; repository and artifact checks. |
| [`docs/`](docs/), [`.github/workflows/`](.github/workflows/) | Engineering references, design and development notes; Pages automation. |

`app.js` is the frozen AP1 regression input. It stays at its pinned reference path and is not published. `data/registry.json` is both a pinned input and an active runtime dependency. See the [runtime map](docs/ARCHITECTURE.md) before moving model or data files.

## Run locally

From the repository root:

```sh
python -m http.server 8783 --bind 127.0.0.1
```

Open <http://127.0.0.1:8783/> or <http://127.0.0.1:8783/urban.html?lang=en>. Use `?lang=de` for German. No bundler, dependency installation or model-training service is required for the website. Platform-specific launchers are under `scripts/`; see [development instructions](docs/DEVELOPMENT.md).

## Verify changes

From the repository root with Node 24 (POSIX shell):

```sh
node tests/ap1/reference.mjs
node --test tests/mobility/*.test.mjs tests/plantlife/anchor-review.test.mjs tests/plantlife/lab-composed.test.mjs tests/plantlife/public-release.test.mjs tests/plantlife/lab-condition.test.mjs tests/plantlife/sw-lab.test.mjs tests/portfolio/*.test.mjs
```

With Python 3.12, `python -m unittest discover -s tests/pages -v` checks staging, the archive and serving the full staged site below `/Riski/`. The final HTTP check needs permission to open a loopback socket. Municipal analytics tests use synthetic fixtures; verify the live queries and browser workflow independently before accepting a pilot deployment.

The [Pages workflow](.github/workflows/static.yml) stages the explicit public inventory, verifies the archive and uploads only the staged directory. [Edit homepage content and media](docs/CONTENT_AND_MEDIA.md) · [Interface conventions](docs/DESIGN.md) · [Responsible use](NOTICE.md)
