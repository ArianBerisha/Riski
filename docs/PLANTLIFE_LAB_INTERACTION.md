# Inspecting the hydrogen laboratory

Use the object register, a drawing occurrence or a visible mesh to select the same persistent asset. Shift-drag pans; drag orbits; wheel and pinch zoom. Arrow keys, Shift+arrows, +/− and Home work on the focused canvas. Filter by subsystem to frame its placed assets; use front, side, top, fit, previous view or focus selection to change the camera. Wall frames reveal equipment without discarding the room boundary. The original drawing remains local-only where artwork is not cleared.

## Rendering boundary

The public register has 35 identities; 13 have approved display placements (10 equipment assemblies and 3 spatial objects). Normalized parametric skins are illustrative, not manufacturer CAD, surveyed dimensions, bill-of-material counts or safety clearances. The input field evidence and geometry classifications are never written back. Unplaced assets are inspected in the register and drawing, not at invented coordinates.

Selected-media overlays join documented endpoints only when both have display geometry. Dashed arrows are annotations, not piping. Their speed has no engineering meaning. Unplaced endpoints remain navigable in the relationship list. Reduced motion suppresses interpolation and moving markers. Graph bars compare discrete documented parameters only within a common unit; ranges, approximate values and inequalities remain verbatim in the evidence panel. No curve is fitted to ratings.

## Historical comparison

PR #20's `twin` used GPU ID picking, orbit/fit/blend, pointer capture, two-pointer navigation and shader state coloring. PR #21's `lab-scene` retained picking, orbit, shift-pan, wheel and top/fit, but used immediate camera changes and disabled flow. Reuse the GPU, shader, camera math and inspection pattern, not `spatial`'s fictional machinery or the old flow-rate texture. `service-viewport`/`plant-panel` shared selection between projections; the lab uses its reviewed sheet lookup instead. `planner` called `service-chart` with `service-model`'s synthetic lifecycle samples. The lab inspector replaces those inputs entirely with per-field evidence and an explicit missing-series state. Neither legacy solver nor maintenance policy is loaded into this view.

Validation: `node --test tests/*/*.test.mjs` and `python tests/plantlife/browser_hydrogen.py` (Playwright with Chromium installed). A test definition is not a recorded successful run.
