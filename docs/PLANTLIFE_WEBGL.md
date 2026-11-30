# PlantLife · spatial inspection for PL-TM-101

`engineering.html` now opens the Plant workspace. `?baseline=1` is unchanged. The SVG isometric drawing is retained for comparison, not used as the 3D plant. P&ID remains the keyboard-selectable technical projection. All seven Route B workspaces still share the solver, inputs and selected tags.

## Rendering decision

The project ships native ES modules on GitHub Pages with a local offline cache. Three.js would be a good fit for a growing library of glTF assets; Babylon.js would also supply a scene graph, materials and input management. React Three Fiber would introduce a second UI architecture here. There are no supplied vendor GLBs or physically surveyed placement data. For this bounded procedural scene, we chose a small native WebGL renderer rather than a CDN, framework migration or external model download. If real asset models arrive, keep the tag/selection contract and replace the geometry provider; do not put engineering calculations into a rendering library.

## Responsibilities

- `network.mjs`, `solver.mjs`, `lifecycle.mjs`: existing topology, flow, thermal state, condition and eligibility. No changes to engineering coefficients or constraints.
- `spatial.mjs`: registered IDs → spatial placements, ports, bent centerlines and triangle ranges in a merged buffer. Cylindrical shells, pump motors/fins, casings, exchanger ends and fasteners, insulation bands, structural steel, flanges, gaskets, supports, foundations and instrument bodies. P&ID coordinates seed the site layout; elevation, port offsets, bore exaggeration and access structures are **illustrative**, not layouts for installation or sources of hydraulic length. Unregistered structures use ID zero and cannot be selected as equipment.
- `orbit.mjs`: perspective basis, camera fit over target bounds, zoom/pan limits and shortest-angle transitions. Nine named camera presets. Shift-drag or secondary-button drag pans; wheel/pinch zooms. Keyboard arrows orbit, Shift+arrows pan, +/− zoom, Home fits, Escape clears. The tag register provides an alternative to precise pixel targeting.
- `gpu.mjs` and `shading.mjs`: shared shader program for one visible triangle draw and an on-demand 1×1 depth-tested ID pass. Canvas clears to transparent. Shading combines hemispheric and directional light, material-dependent highlights and analytic contact shadows. Gauge windows are glass-like opaque surfaces, **not** optical simulation. No HDR environment or screen-space ambient occlusion is claimed.
- `twin.mjs`: GPU state texture indexed by the same tags as the schematic. Selection, linked objects, alarms, line velocity and intervention marks use separate channels. Moving marks follow cumulative centerline distance from source to destination; speed is illustrative and proportional to bounded model velocity, not fluid-particle tracking. Stopped lines have no moving marks. Tooltips show the tag, model state and, for pipes, flow and calculated temperature where supported. No invented measured readings.
- `plant-panel.mjs`: bidirectional selection, groups, connected-object expansion, P&ID switch, contextual panels and baseline/current flow, pump power and capacity at identical month/operating case. The WebGL canvas and camera persist across state changes. A context failure shows an explicit fallback with access to P&ID, never a fake 3D image.

## Performance assumptions

The nominal generated buffer contains 35,340 triangles (5,088,960 bytes). Toggling selection or operating scenario uploads the per-tag state texture, not the geometry. L-109 resizing rebuilds the buffer with the changed visual bore. The visible pass has one draw call; coordinate picking adds a pass only when requested. Pixel ratio is capped at 1.75. Flow drawing is limited to about 30 updates/s, paused offscreen/hidden and static under reduced motion. GPU resources are disposed on non-cached page exit. These are design limits, not measured browser frame rates. No latencies, GPU compatibility or screenshot acceptance are inferred from Node timings.

## QA and visual acceptance

1. `node --test tests/plantlife/route-b*.test.mjs tests/plantlife/webgl-twin.test.mjs` checks existing balances, constraints, route continuity, SVG bindings, finite geometry, pick ID consistency, focused camera frusta, operating state and intervention geometry.
2. In a checkout with Playwright and Chromium installed: `python tests/plantlife/browser_route_b.py --screenshots /tmp/plantlife-webgl`. This starts a loopback-only server; captures 1440 px and 390 px views, tries a real pointer hit, checks the corresponding P&ID ID, verifies resizing and transfer, tests feasibility and captures the former SVG for visual comparison. Check console, hover feedback, obvious occlusions, camera transitions and touch controls on target hardware before release.
3. Development environment: numerical and geometry tests executed; a separately labelled offline geometry proof was generated from the same vertex buffer. **No real-browser pass or browser screenshot is claimed.** No deployment requested.
