# RISKⁱ — Engineering Intelligence

**An independent engineering portfolio exploring the intersection of process engineering, digital twins, simulation, quantitative risk assessment and artificial intelligence.**

🌐 **Portfolio:** [arianberisha.github.io/Riski](https://arianberisha.github.io/Riski/)

💻 **Repository:** [github.com/ArianBerisha/Riski](https://github.com/ArianBerisha/Riski)

---

## About

RISKⁱ is an independently developed Engineering Intelligence portfolio by Arian Berisha.

The project explores how engineering knowledge, digital representations of technical systems, simulation and AI can be combined to investigate complex systems and support better engineering decisions.

Rather than presenting isolated AI features, RISKⁱ focuses on practical engineering applications: understanding a system, analysing its behaviour, evaluating risk and investigating possible interventions.

The portfolio currently contains two primary applications and an experimental local model-development environment.

## Applications

### 1. PlantLife Intelligence

**An interactive digital representation of a hydrogen research laboratory.**

PlantLife is the primary engineering demonstrator within RISKⁱ.

It connects a spatial laboratory model with engineering information and process relationships.

Current demonstrable capabilities include:

- Interactive 3D laboratory representation
- Equipment and component identification
- Process and utility connections
- Interactive P&ID / PFD representation
- Access to source engineering drawings
- Component inspection and contextual information
- Simulated component-condition scenarios

The model is based on the engineering context of a hydrogen research laboratory and its process documentation.

**Important:** PlantLife is a planning and research demonstrator. Its illustrative layout and simulated condition values are not measured operating data, verified failure predictions or operational authorisations.

[Explore PlantLife Intelligence](https://arianberisha.github.io/Riski/plantlife.html)

### 2. Mobility Intelligence

**Quantitative mobility risk assessment across daily activity, journeys and time.**

Mobility combines exposure data, transport-specific risk models and route analysis.

It provides three main workspaces:

| Workspace | Purpose |
|---|---|
| **Today** | Assess daily mobility exposure and calculate risk estimates. |
| **Journey** | Investigate a route, its road segments and the available risk evidence. |
| **Trajectory** | Review saved assessments and understand risk development over time. |

The calculation framework uses Micromort-based risk representation and distinguishes assessable exposure from missing or incompatible evidence.

Unsupported risk rates must not be interpreted as zero risk.

The application is a research prototype. Its estimates depend on the underlying evidence, exposure units, assumptions and model coverage.

[Explore Mobility Intelligence](https://arianberisha.github.io/Riski/mobility.html)

## Vision

RISKⁱ explores a longer-term transition:

**From digital representations of technical systems towards predictive and increasingly agentic engineering environments.**

The intended technological direction connects:

- Digital twins and structured engineering data
- Physics-based models and process simulation
- Operational evidence and historical data
- Machine learning and predictive analytics
- AI-assisted engineering workflows
- Scenario evaluation and lifecycle decisions

The long-term ambition is to enable AI systems to investigate technical systems, coordinate engineering tools and simulations, compare possible interventions and prepare transparent recommendations.

This is a development vision, not a claim that autonomous engineering or validated predictive operation is already implemented.

[Read the RISKⁱ Vision](https://arianberisha.github.io/Riski/vision.html)

## Industrial Intelligence — Local Model Lab

The repository also contains an experimental Industrial Intelligence environment.

It explores the development and evaluation of machine-learning models using synthetic engineering data.

The current local workflow includes:

- Synthetic process-data generation
- Model training and evaluation
- Model registration and version management
- Model activation and inference
- Predictive analysis and backtesting
- Evidence-oriented explanation of model results

The local model lab uses a Python service and is separate from the publicly hosted GitHub Pages portfolio.

Its generated data are synthetic solver outputs. Model results must not be interpreted as measurements from a real industrial plant, validated failure predictions or safety recommendations.

## Technology

The project combines a lightweight web application architecture with engineering-specific models and a local experimental AI environment.

**Web application**
- HTML
- CSS
- JavaScript ES modules
- JSON-based content and data

**Engineering and modelling**
- Process and system representations
- Quantitative risk assessment
- Physics-informed and simulated engineering scenarios
- Component-condition modelling

**Experimental AI environment**
- Python
- FastAPI
- NumPy
- Synthetic data generation
- Machine-learning training, evaluation and inference

The technology stack reflects the current implementation. The project does not require the entire portfolio to run through a cloud backend.

## Repository structure

```text
Riski/
│
├── index.html                 # Portfolio homepage
├── plantlife.html             # PlantLife application
├── mobility.html              # Mobility application
├── vision.html                # Long-term product vision
├── about.html                 # Project background
│
├── content/
│   ├── portfolio/
│   │   ├── de.json            # German portfolio content
│   │   └── en.json            # English portfolio content
│   └── media.json             # Central media references
│
├── assets/                    # Images, icons and visual assets
│
├── data/                      # Application datasets and models
│
├── src/
│   ├── portfolio/             # Homepage, editorial pages and previews
│   ├── platform/              # Shared UI, identity and preferences
│   ├── plantlife/             # PlantLife application and twin
│   ├── mobility/              # Mobility workspaces and route analysis
│   ├── classic/               # Shared calculation and risk methodology
│   └── intelligence/          # Industrial Intelligence interface
│
├── industrial/                # Local Python model service and training
├── tests/                     # Automated tests
├── tools/                     # Development and validation tools
├── docs/                      # Technical documentation
│
├── README.md
└── NOTICE.md
```

The structure above describes the intended logical organisation. Refer to the actual repository tree for the current file-level implementation.

## Run locally

### Portfolio and web applications

The web applications are designed for static hosting and can be served locally without a dedicated application backend.

From the repository root:

```bash
python -m http.server 8783 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:8783/
```

On Windows, the repository also includes `start_windows.bat`.

On macOS, use `start_local.command` where available.

### Local Industrial Intelligence service

The experimental model lab requires its local Python service.

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Install the dependencies:

```bash
python -m pip install -r industrial/requirements.txt
```

Start the service from the repository root:

```bash
python -m industrial.service
```

Open:

```text
http://127.0.0.1:8765/industrial.html
```

The service is designed for local single-user operation. It binds to loopback and does not provide a public cloud endpoint.

The industrial model environment uses synthetic data generated by the project. Do not use confidential plant data or safety-critical workflows with this research prototype.

## Content and media editing

The portfolio's text and media references are separated from its presentation code.

| File | Purpose |
|---|---|
| `content/portfolio/de.json` | German website content |
| `content/portfolio/en.json` | English website content |
| `content/media.json` | Central image paths, captions, alt text and focal positions |

These files are the first place to look when changing public-facing copy or replacing portfolio images.

Application logic and engineering data should remain separate from editorial content.

## Validation and testing

The repository contains automated tests and technical validation material.

Run the relevant test suites before submitting changes.

For the Mobility calculation suite, the documented command is:

```bash
node --test tests/suite/*.test.mjs
```

This command covers the corresponding Mobility calculation tests. It is not a substitute for complete browser, responsive-layout or application acceptance testing.

Visual changes should be checked in an actual browser at desktop and mobile sizes.

## Technical limitations and responsible use

RISKⁱ is an independent research and engineering prototype.

- Simulated values are not measured plant data.
- Synthetic training data are not operational evidence.
- Model outputs are not automatically validated predictions.
- Missing evidence must remain distinguishable from zero.
- Risk estimates depend on the model, data coverage and assumptions.
- No application provides a safety clearance or autonomous plant-control function.

**RISKⁱ is not intended for safety-critical decisions or direct control of industrial equipment.**

See [NOTICE.md](NOTICE.md) and the technical documentation for further limitations.

## Project direction

RISKⁱ investigates how engineering systems can evolve from static digital representations into environments that support predictive analysis and AI-assisted engineering workflows.

The ambition is to connect engineering context, physical models, data and intelligent software in a way that makes technical decisions more transparent and sustainable.

---

**Developed independently by Arian Berisha.**

[Portfolio](https://arianberisha.github.io/Riski/) · [GitHub](https://github.com/ArianBerisha/Riski)
