# RISKⁱ · Industrial Realism meets Engineering Intelligence

The mark and its terracotta dot identify RISKⁱ. Graphite is for content; warm paper is the work surface. Terracotta identifies actions and selection, not elevated risk. Status colors and process media have separate roles. Use `design-tokens.css` for semantic text, surface, line, focus, spacing, measure, inspector and motion roles. Keep the token file free of page selectors so Classic and workspaces can share it without sharing navigation implementations. Keep engineering values tabular and use monospace for identifiers, not for long explanations.

The home remains a product list. PlantLife places representation switching above the stage and camera/display controls below. The unselected plant occupies the full workbench. Selection opens one inspector, with the simulation label, condition, threshold horizon, plot and assumptions contiguous. On small screens the register is first, control strips can scroll horizontally and the inspector uses normal document scrolling. The drawing remains a separate paper-based SVG: technical tags, line patterns and medium colors survive selection. Motion is illustrative and respects reduced-motion preferences.

Scene coatings follow component construction, not a zone color wheel. Finishes and contact shading are display-only and are not written into the asset register. Fabrication details share the owning mesh ID. The lighting shader uses one directional key, hemisphere fill and analytic reflection bands without extra rendering passes; the ID framebuffer returns before lighting or flow effects. This is not a physically calibrated light simulation or a measured performance result.

## Required visual acceptance (not yet completed)

In a browser-enabled checkout of the feature branch:

```sh
git worktree add --detach ../riski-before b3795a651a37cf1bdb7d48c7799c5f3627368c11
python -m pip install playwright==1.56.0
python -m playwright install chromium
python tests/design/capture_identity.py ../riski-before . ../riski-visual-review
python tests/plantlife/browser_hydrogen.py
node --test tests/*/*.test.mjs
```

The capture script writes actual PNGs to a **new** output directory and builds `index.html` for side-by-side inspection. It blocks service workers, uses separate browser contexts, checks for a real WebGL context, tests a graph scenario and P&ID keyboard selection, and does not replace failed renders with mockups. Capture matrix: home, Mobility, initial plant, selected fuel cell, condition graph, P&ID, storage yard and exterior energy view; 1440 × 900 desktop and 390 × 844 touch-emulated mobile, before and after. Inspect all pairs for cropping, contrast, aspect/fit, pick highlighting, readable chart labels, visible pipework and coherent materials. Reduced motion makes comparisons repeatable; use the browser interaction suite separately for moving flow, touch picking and camera gestures. Capture success alone is not design sign-off.
