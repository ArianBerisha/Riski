# RISKⁱ
### Engineering Intelligence for Physical Systems

RISKⁱ is an independent engineering project exploring how digital representations, physics-based models and transparent decision methods can improve the design, operation and sustainability of technical systems.

The project currently focuses on two engineering applications: **PlantLife Intelligence** and **Mobility Intelligence**.

[Website](https://arianberisha.github.io/Riski/) · [PlantLife](https://arianberisha.github.io/Riski/plantlife.html) · [Mobility](https://arianberisha.github.io/Riski/mobility.html)

---

## Applications

### PlantLife Intelligence

**An interactive engineering demonstrator for industrial process systems.**

PlantLife represents a hydrogen research laboratory as a digital engineering environment. It connects process layouts, equipment information, technical drawings and component-level condition models.

The application explores how engineers can understand interconnected equipment, investigate operating and degradation scenarios, and evaluate potential maintenance or intervention strategies.

Core areas:
- Process and equipment representation
- Interactive engineering visualisation
- P&ID and technical drawing references
- Equipment condition and degradation models
- Intervention and lifecycle scenarios

PlantLife is a simulation-oriented demonstrator. It is not connected to a live industrial plant.

[Open PlantLife](https://arianberisha.github.io/Riski/plantlife.html)

### Mobility Intelligence

**A quantitative approach to understanding mobility-related risk.**

Mobility applies a rate-based risk methodology to everyday activities and journeys. It translates exposure and activity-specific risk rates into comparable estimates, while making assumptions and data limitations explicit.

The application is organised around three perspectives:

- **Today** – assessment of daily activity and accumulated risk.
- **Journey** – estimation of risk associated with individual journeys.
- **Trajectory** – review of saved journeys and historical exposure.

The calculation methodology preserves compatible exposure units and distinguishes missing evidence from zero risk.

Results are estimates based on available reference rates and assumptions, not individual safety predictions.

[Open Mobility](https://arianberisha.github.io/Riski/mobility.html)

---

## Engineering Approach

RISKⁱ is built around a few principles:

**Physical plausibility**

Engineering models should respect physical constraints and established relationships.

**Transparent assumptions**

Inputs, reference data, uncertainties and model limitations should remain understandable.

**System-level thinking**

Technical decisions should consider interactions between components rather than evaluating equipment in isolation.

**Lifecycle perspective**

Energy consumption, material use, maintenance, useful life and end-of-life considerations all matter when evaluating sustainability.

**Human engineering judgment**

Models and digital tools support engineering decisions. They do not replace technical accountability.

---

## Technology and Development Direction

The applications combine browser-based engineering interfaces with structured data, calculation models and interactive visualisations.

The broader development direction explores the integration of:

- Digital twins and digital engineering models
- Physics-based simulation
- Probabilistic condition and risk models
- Sustainable process and system optimisation
- AI-assisted engineering analysis

AI integration is an evolving development direction, not a claim that autonomous engineering capabilities are already implemented.

The intention is to connect technical models and engineering tools in ways that make complex systems easier to investigate and improve.

---

## Architecture

RISKⁱ is deliberately focused on two independent applications supported by a small shared platform.

The repository separates:

- Application entry points and interfaces
- Shared navigation, localisation and UI components
- Engineering models and application data
- Visual assets and content
- Regression tests and scientific reference material
- Development, staging and deployment tooling

The public website is a static application hosted through GitHub Pages. Internal development resources and regression references are kept separate from the public runtime unless explicitly required.

German and English are supported throughout the portfolio.

---

## Scientific Integrity and Limitations

RISKⁱ is an evolving engineering demonstrator, not a production-certified industrial system.

In particular:

- PlantLife does not currently receive live operational plant data.
- Condition and degradation models are demonstrative and require asset-specific calibration before operational use.
- Mobility estimates depend on the quality, applicability and units of their underlying reference rates.
- Synthetic or simulated data must not be interpreted as measured operational evidence.
- AI-generated suggestions are not substitutes for validated engineering calculations or accountable human decisions.

The distinction between measured evidence, model assumptions and simulated scenarios is fundamental to the project.

---

## Development

RISKⁱ is designed as a static web application.

For local preview, serve the repository through a local HTTP server rather than opening HTML files directly.

For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

Development and test procedures are documented in the repository's development documentation.

The project uses regression tests to protect scientific calculations, application behaviour and the public deployment boundary.

---

## Project Status

RISKⁱ is under active development.

The current focus is on improving the two core applications:

1. **PlantLife:** developing a coherent, explorable industrial engineering demonstrator.
2. **Mobility:** maintaining a transparent and reproducible quantitative risk methodology.

Future work will focus on more advanced physical simulation, lifecycle assessment and carefully validated AI-assisted engineering workflows.

---

**RISKⁱ — From technical models to better engineering decisions.**
