# PlantLife · Reactor Cooling Loop

Open `engineering.html` via the local HTTP server. The four workspaces share one inspected day, scenario and asset selection.

- **Overview:** Read the operational finding, cooling margin, loop flow and cumulative availability. Delta means normal operation at the same age and load without an intervention, not past measurements. A covered cooling duty does not clear a safety block. Select a flagged asset or an equipment symbol to enter Plant.
- **Plant:** The isometric skid and P&ID use the same nine equipment IDs and piping graph. A selection opens the linked schematic and updates the panel in both directions. Flow arrows only mark active branches. Supports and guardrails are illustration, not additional process connections. Thermal/hydraulic readings are available on demand.
- **Analysis:** Compare current capacity and drive power with the model reference. Inspect equipment, steady post-intervention conditions, maintenance outlook and source assumptions. An index change is not a measured heat-transfer loss.
- **Scenarios:** Compare interventions and hard constraints, inspect daily trajectories, adjust horizon/day and export the comparison or the inspected facility report. Selection and day persist when returning to Plant.

## Walkthrough

Select fouling, open HX-101 from Overview, then choose cleaning. On day 0 the eight planned intervention hours produce a stopped loop and no outlet temperature. In Scenarios move the inspection day to 1; return to Plant and inspect the same exchanger. Next select P-102 on the schematic and explicitly activate standby: the failed main and active reserve remain distinct. No implicit successful start or invented failure rate.

All values are synthetic. Pressure means modelled pump differential, not absolute vessel pressure. Availability is accumulated running hours / planned hours, undefined on day 0. No extrapolation beyond model month 24; critical constraints precede Pareto comparisons. See [DESIGN.md](../DESIGN.md) and [scenario assumptions](SCENARIO_PROJECTIONS.md).

Acceptance: `node --test tests/plantlife/*.test.mjs`. DOM-double tests are not a visual audit. Real desktop/tablet, keyboard focus, P&ID readability, DE/EN, reduced motion and screenshot comparison remain browser release gates.
