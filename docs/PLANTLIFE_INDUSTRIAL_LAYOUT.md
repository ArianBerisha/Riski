# Industrial concept D1

## Design audit and layout

The previous PV station lay inside the room footprint. Five different utility classes competed for the same overhead space, with rack positions chosen by link insertion order. The combined hydride store was represented in the register but only its optional consumer relationships were available; these did not describe its charge port. The old diagram put equipment on a single row and allocated one long return lane per relationship.

The concept now separates a west outdoor PV pad and electrical cabinets (A), feedwater and stack bay (B), paired dryers and yard compressor (C), independent yard stores (D), consumer train (E), front thermal pump/tank bank (F), and the control station (G). Level transmitters remain beside their vessels; controllers are in the control bay. PT 02.06 is on the suction measurement branch, not in the control room. The central longitudinal aisle carries process, thermal and electrical/signal banks. External storage has a separate rack. Fabricated display details include collars, radiused changes of direction, shared uprights, crossbars, saddles, skid rails, console and contact shading. These are not construction details, operating recommendations or a clearance certification.

## Evidence boundary

The L reference hashes the deterministic `JSON.stringify(bays)` coordinate table. D1 overrides public **display** coordinates, not engineering geometry. The compact public input, reviewed original-sheet anchors and local review import path remain unchanged. The six-sheet reference PDF has the same digest as the register's original D document. Sheet 6 shows (0105) to ES0002 and ES0002 to SS00; VY0201 discharges to SS13. These boundaries are explicit, not inferred pipe continuations to individual consumers. Relief geometry is static: no release or approved termination is implied. Sheet 6 also identifies PT 02.06 on the suction-side instrument manifold. Numeric and lifecycle evidence stays in the existing technical inspector; no new condition coefficients or operational values were introduced.

## Drawing book

PL–PID–01 generation; 02 treatment and storage; 03 consumers; 04 LT; 05 HT; 06 instrumentation/infrastructure. Each sheet has its own vector title block, revision/status, medium key and keyboard-selectable equipment and lines. Fixed symbol bays and weighted grid routing keep line paths out of unrelated symbol/label rectangles. Crossings without a junction symbol are not connections. Locations and the drawing's revision are PlantLife's, not those of the source author. Original evidence sheets remain a separate mode.

## Acceptance

`node --test tests/plantlife/industrial-layout.test.mjs` exercises the composed dataset. `node --test tests/*/*.test.mjs` runs platform regressions. `python tests/plantlife/browser_hydrogen.py` requires Playwright plus Chromium with SwiftShader and checks real desktop and touch-emulated picking, shader pixels, scenarios, source and demonstration sheets and the guided tour. CPU geometry/footprint tests are not browser or frame-time evidence; visual sign-off and full regression results are still required.
