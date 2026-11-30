# PL-TM-101 · illustrative service planning

PlantLife Intelligence opens at `engineering.html`. The default scene reuses Route B's perspective WebGL geometry, picking, camera, flows and selection IDs. `CW-S` now depicts a packaged utility cooler; `CW-R` includes its return connection. These are the existing supply/return boundaries, not a newly validated fan, chiller or hydraulic circuit. No extra pump, fictitious heat duty or CO₂e factor was added. The original project UI is available under `?revision=B1`; the earlier facility/trajectory demonstrator is still available under `?baseline=1`.

## Product workflow

The launcher and its alias have exactly three product links; translation does not create another product navigation row. In Plant, select a tag in the model, register or P&ID. The panel shows state, model RUL, next inspection, current index and a single scrub-able condition chart. Camera commands and group selection live under Tools. The same chosen tag and case are reused by Intelligence, Optimization and Technical Data. The six spaces are Overview, Plant, Intelligence, Optimization, Scenarios and Technical Data. Industrial Intelligence remains an independent local service; its predictions are not used to generate the service-life curves.

Search Technical Data by tag or DE/EN name, filter equipment/lines/instruments, and inspect connections, design assumptions, model output and the dated service record. The project-sheet selector retains the fourteen engineering subjects without displaying fourteen panels at once. The B.1 link preserves the previous detailed project environment.

## Service model (fixture, not manufacturer data)

January 1, 2026 is model month zero; month arithmetic uses UTC. The date selector is a simulation clock, not the current real date. An intervention is a *what-if at model month zero*. Changing it while inspecting a later month compares alternative histories from that origin; it does not record real work or schedule a job on today's date.

| Asset class | Installed month relative to origin | Reference life, months | Inspection cadence, months |
|---|---:|---:|---:|
| Duty pump | -24 | 180 | 6 |
| Standby pump | -18 | 180 | 6 |
| Heat exchanger | -36 | 240 | 12 |
| Process and expansion vessels | -48 | 300 | 24 |
| Jacket | -48 | 240 | 12 |
| Lines and headers | -36 | 300 | 24 |
| Isolation/control valve | -18 | 144 | 6 |
| Check/relief valve | -18 | 144 | 12 |
| Strainer | -12 | 144 | 3 |
| Instruments | -12 | 144 | 12 |
| Packaged utility supply | -24 | 180 | 6 |

The utility return is an interface, not a separately replaceable asset. Scheduled inspections populate an explicitly simulated ledger through the inspected month. They do not automatically repair an asset or improve its health. Overhaul, cleaning, replacement and line resizing restart the affected service cadence. Synthetic post-work follow-ups occur at +2, +1, +1 and +3 months respectively. Replacement and L-109 resizing reset only the replaced item's commissioning date and accumulated hours. Hours are estimates of equivalent circulation duty (4,000 h/year budget, accumulated by simulated active months); they are not meter readings. Before the origin, the normal duty train is assumed. The chart shows at most 24 historical months and the projection to the service limit/model boundary. Markers distinguish service events from the current cursor. Recommendation to review an asset within one service interval of its limit is a planning flag, not an operating instruction.

For P-101A, P-101B, HX-101 and L-109 the displayed condition comes directly from the existing Route B solver. Pre-origin history interpolates from an illustrative commissioning index of 1 to the normal origin index; no field history is claimed. RUL is the non-negative interval until the earlier of the reference calendar limit or first monthly index crossing at 0.4. Scanning starts at origin so a past crossing does not move with the date picker. If the limit is beyond solver month 120, display a lower bound rather than extrapolating. Other maintainable assets use a separately labelled calendar proxy: `1 − (1 − 0.4) × elapsed months / reference months`, bounded to [0,1]. This is a consumed planning allowance, not a measurement of damage. No stochastic failure date, confidence interval or AI-derived RUL is asserted.

## System vs component

The system horizon uses the unchanged `outlook` and `screen` functions: the first monthly violation of a required operating, redundancy, safety, availability or condition constraint. An asset replacement can renew one asset while the required outage blocks the alternative. Standby takeover can restore circulation without restoring redundancy. Inspections alone do not unlock feasibility. When evidence is unknown, the panel distinguishes the **conditional** scenario (synthetic proof and reserve assumed) from the unevaluated actual eligibility. Explicit failed proof never receives a positive conditional preview. Optimization uses actual gate results only. System horizon is neither the average of component RULs nor the total lifespan of an indefinitely repaired plant.

At month zero under normal load: P-101A base/overhaul limit 72/94 months; next inspection 2026-07-01/2026-03-01; conditional system horizon 41/42 months. HX-101 base/clean limit 63/83 months; next inspection 2027-01-01/2026-02-01; conditional system horizon 41/60 months. These are regression examples of the fixture, not real equipment predictions.

## Acceptance

Run `node --test tests/plantlife/route-b*.test.mjs tests/plantlife/webgl-twin.test.mjs tests/plantlife/service*.test.mjs tests/pages/entry.test.mjs`. The service journey uses DOM doubles, not an actual browser. For rendered review, use an independent checkout of the base revision, install Playwright Chromium, and run `python tests/plantlife/browser_service.py --before /path/to/base-checkout --screenshots /tmp/riski-service-review`. This exercises 1440 px and 390 px, launches from the product directory, rotates and zooms, requires a real GPU pump pick, scrubs the chart, inspects the exchanger, applies cleaning, checks individual and system results, and captures both versions. Run B.1-specific acceptance against `?revision=B1`. No screenshots from a DOM fixture are represented as browser evidence.
