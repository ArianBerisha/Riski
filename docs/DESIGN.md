# RISKⁱ interface conventions

Use the PlantLife typographic wordmark: RISK, a superscript i and a separate terracotta dot. Shared colors, spacing and type are defined in `design-tokens.css`. Workspace rules are scoped to `.workspace`; editorial layout belongs to `src/portfolio/`. See [visual identity](VISUAL_IDENTITY.md) for the rendering and accessibility rationale.

## Engineering information

Start with the system or result, then show evidence for the selected object. Use units beside values, locale-aware formatting, tabular figures and stable equipment IDs. Missing data are not zero. Separate measured, documented, assumed and simulated values; a threshold crossing is not a failure probability. Name the time horizon for cumulative results and distinguish percentages from percentage points.

## Interaction

Selection must not look like an alarm. Make controls keyboard reachable and preserve focus when a view redraws. Keep plots, assumptions and the selected component together. On narrow screens, place inspection after the visualization and confine wide tables to a local scroll area. Respect reduced motion. Model tests and DOM tests do not replace a real desktop, touch and keyboard review.
