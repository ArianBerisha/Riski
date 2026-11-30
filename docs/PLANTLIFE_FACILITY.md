# PlantLife · Reactor Cooling Loop

Start the existing local HTTP server and open `engineering.html`. The default overview and Digital Twin tab render two projections of the same nine equipment IDs. Select HX-101 on the physical skid, then P-102 on the schematic. The selected asset, connected lines and panel change together; the state glyph is independent of selection. The two parallel branches meet upstream of XV-101 and HX-101 and return to R-101. The illustration is not to scale and is not an installation drawing. `plantlife.html` remains the earlier standalone reference demo.

## Reproducible walkthrough

- Select **Fouled exchanger**, choose **HX-101**, then **Cleaning**. At inspected day 0 the synthetic 8 operating-hour maintenance window is active. The loop is stopped; no outlet temperature is reported. The condition index shown during this window is the modelled post-intervention index, not a sensor value. At day 1 the window has elapsed and the selected case, equipment readings, capacity and cumulative energy update together. Fouling remains a scenario offset; cleaning is not implied to eliminate all fouling.
- Select **Main pump failure**: P-101 is failed, no successful backup start is inferred. Select **Standby explicitly running** to supply flow from the parallel branch. Missing safety evidence remains a hard block. Degradation alone does not invent an outage or an equipment failure probability.
- Change load, starting age, intervention and inspection day. The eight reference trajectories plus a ninth current-case trace share assumptions and time grid. Forecast comparison events occur on the adjustable event day; the selected operating case starts on day 0. No extrapolation beyond model month 24. Baseline charts and JSON exports are retained.

## Numerical boundary

The existing `operating()`, eligibility gates and Pareto calculation are unchanged. Instantaneous capacity and signals are masked during the scheduled outage; daily energy integrates pump power over actual modelled operating hours. Cumulative availability is uptime/planned hours (undefined on day 0), not measured reliability. CO₂e includes the one-time material charge. The simulation/optimization tables compare steady **post-intervention** operating points, not transient outage measurements. Pressure is the modelled pump differential, not absolute vessel pressure or local HX pressure loss. No individual pump availability, real predictive maintenance, confidence bounds or industrial clearance are inferred.

Run `node --test tests/plantlife/*.test.mjs` for selection, shared timeline, outages and model constraints. UI tests exercise real event handlers with a minimal DOM double. Desktop/tablet SVG legibility, pointer hit areas, keyboard focus and actual downloads still require real-browser acceptance.
