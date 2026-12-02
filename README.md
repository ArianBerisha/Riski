# RISKⁱ

[Open the portfolio](https://arianberisha.github.io/Riski/). RISKⁱ is an independent engineering portfolio. Its two web applications are static sites; the experimental model lab runs on a separate local Python service. No frontend compilation is required.

| Open | What to explore | Implementation |
|---|---|---|
| `index.html` | Portfolio with laboratory and route previews | `src/portfolio/`, bilingual JSON in `content/portfolio/` |
| `plantlife.html` | Select equipment in the hydrogen laboratory, inspect connections, drawings and illustrative condition histories | `src/plantlife/route-b/`, `data/plantlife/lab-public.json` |
| `mobility.html` | **Today:** assess activity; **Journey:** inspect route composition and assessable exposure; **Trajectory:** review saved assessments | `src/mobility/`, numerical and evidence modules in `src/classic/`, map and provider code in `src/routes/` |
| `vision.html` | Read the development direction for simulation, prediction and decision support; not a claim of operational capability | `src/portfolio/` |
| `industrial.html` on the local service | Generate synthetic data, train and evaluate candidate models, activate a model, inspect inference and assistant explanations | `src/intelligence/` frontend, `industrial/` Python service and generator |

## Run the static applications

From the repository root:

```sh
python -m http.server 8783 --bind 127.0.0.1
```

Open <http://127.0.0.1:8783/index.html?lang=en> or use `?lang=de`. Do not open the HTML through `file://`. To serve only the intended public artifact, use the [staging instructions](docs/DEVELOPMENT.md).

## Run the local model lab

Use Python 3.12 and Node 24. Create and activate a virtual environment, then run:

```sh
python -m pip install -r industrial/requirements.txt
python -m industrial.service
```

Open <http://127.0.0.1:8765/industrial.html> on the **service origin**, not the static server. See [the lab guide](docs/INDUSTRIAL_INTELLIGENCE.md) for registry storage and activation. Synthetic cases and model outputs are not measured plant data, validated predictions or safety authorizations.

## Edit and check

- [Architecture and entry points](docs/ARCHITECTURE.md): what is live, what is a compatibility URL, and why reference engines remain.
- [Content and media](docs/CONTENT_AND_MEDIA.md): edit German and English copy, captions, alt text and focal points without changing application code.
- [Development and testing](docs/DEVELOPMENT.md): run the audit, regression suites, browser and artifact checks. Quick start: `node --test tests/*/*.test.mjs` in a POSIX shell.

PlantLife distinguishes planning evidence from assumed geometry and simulated condition. Mobility distinguishes missing or incompatible exposure rates from zero risk. Neither application provides operational or safety clearance. See [NOTICE.md](NOTICE.md).
