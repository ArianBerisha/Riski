# Runtime audit and acceptance

Source baseline: `44804f4cfd5730f54945271ff9db8f3b332ad6a4`. Worker implementation: `d645e409f77abb4c35ec5dcdc4de0215c58b7cd9`. These checks were run on selected MCP-retrieved, blob-verified sources, not a complete checkout or a deployed application.

## Runtime dependencies

- `index.html`, `vision.html`, `about.html` → portfolio renderer → platform identity/preferences → bilingual content and media. The optional homepage twin uses the public-model, revision, station and project-state transforms; it does not own engineering data.
- `plantlife.html` → `route-b/entry.mjs` → `lab-view.mjs`. Equipment selection synchronizes scene, inspector, schematic and sheet references. Public project JSON is separate from loopback-only project input. The public sheet-artwork registry is empty: a drawing reference does not confer redistribution rights.
- `mobility.html` → Today / Journey / Trajectory. Manual journey exposure uses `evaluateDay`; car routing maps assessed segments to compatible vehicle-km. History preserves legacy and partial results. `classic.html`, `routes.html`, `suite.html` are bookmarks. AP1 uses the original pinned engine, not the current workspace UI.
- `pkw-model-v34.js`, `risk-ui-v37.js` and historical navigation are referenced by release-specific validators. `pkw-model-v37.js` patches globals and loads `data/parameters.json`. No file is retired merely because it is absent from the offline list.

## Numerical acceptance

The four AP1 files below matched the baseline Git blob IDs. `node tests/ap1/reference.mjs` (default comparison, not observation generation) passed on Node v24.22.3, V8 13.6.233.17-node.63, linux/x64: **5 probability, 15 activity and 20 total cases**. The checks include all four returned endpoints; no tolerances, reference observations or model code were changed.

| File | Git blob |
|---|---|
| `app.js` | `0b9f44eb1f9299af1ea2c0ddd711577092c41f58` |
| `data/registry.json` | `a01bb3904a486fb5598c1415782817e6f45f517f` |
| `tests/ap1/reference.mjs` | `fccffa2ba6740d93b29e8b54e3bad384e6a03395` |
| `tests/ap1/observed.json` | `b0770d1a20bc293e34bcab8a1d3918490246e0d9` |

Four `tests/mobility/records.test.mjs` cases passed (unknown/partial versus zero, distinct exposure units, corrupt storage, bookmarks). Five `tests/plantlife/lab-condition.test.mjs` cases passed across the 18 enumerated IDs: 91-sample simulated trajectories, scenario/history separation, service/replacement, threshold horizon and invalid input. These are unit checks, not interactive acceptance.

## Industrial reproducibility contract

`sourceDigest` for `held-campaign/1` is one SHA-256 stream. In this exact order it consumes the **raw file bytes**, without separators, filenames or per-file hashes:

| Order | Source | Git blob tested |
|---|---|---|
| 1 | `src/plantlife/route-b/solver.mjs` | `7a63ab59cdcb18ac383b033faf6255286a97d486` |
| 2 | `src/plantlife/route-b/paths.mjs` | `0dbd31afe392683238d7789c188844e9801f89b8` |
| 3 | `src/plantlife/route-b/network.mjs` | `f02b01227863bd1c060f7998eb1796b1bed04994` |
| 4 | `src/intelligence/context.mjs` | `e684d5a0af8c23d0a0c0ebb883fe61e5e32d5632` |
| 5 | `industrial/generate.mjs` | `de1ef095ae912c178fc6029059f469e83fd0b217` |

The independently recomputed digest was `c94bcd44e0c4b2cb7e0b27a88231b2d178278840bc33afa0adb2e49b57c910e7`. The network defines equipment, taps and connections; context defines signal schema, units and the snapshot mapping. The generator's own source includes its import and file-list strings, so editing those strings, comments or line endings changes the digest even if numerical rows would be unchanged. Absolute checkout location is not hashed. The seed affects rows, not `sourceDigest`.

Executed: seed 42 twice gave identical complete datasets. Seed 43 changed the rows but retained the digest. Each run generated 24 campaigns × 64 daily snapshots = 1,536 synthetic rows. Original `industrial/learning.py` (`88138380668f4dab3b12197c1dc2b44eafb6b289`) with NumPy 2.5.3 trained process, pump and HX monitors on seed 42 with their default features. Each used 685 fit and 246 calibration rows, evaluated 315 held-out rows, passed its synthetic validation gate, returned `within-reference` for the final row and abstained for a source mismatch. This is not real-plant performance validation or an HTTP API test.

The generated dataset records project, schema, provenance, generator ID, digest, seed, channels, time range and synthetic observations. `industrial/store.py` stores a canonical sorted JSON body with a `ds-` ID from the first 20 SHA-256 hex digits. A run links dataset ID, task, configuration and result. A registered model links the run and full artifact-body SHA-256; activation checks the digest and validation flag, and records the previous and new active versions. A new source digest does not retroactively invalidate or rewrite stored datasets. The source digest alone is not a lockfile for NumPy or the training code.

**Migration rule:** retain v1 bytes and known seed outputs at the baseline commit. Before a move that changes these sources, introduce an explicitly versioned generator and digest contract, record old/new per-file IDs and environment versions, regenerate the same seeds and compare rows and evaluation outputs separately from digest equality. Preserve historical dataset IDs and model versions; never relabel old runs as the new generator.

## Staging and offline acceptance

`src/platform/public-files.json` plus nonempty `content/media.json` image paths are the source of truth. Staging embeds that exact set and a deterministic revision into the published `sw.js`. The revision hashes ordered path/content-hash pairs, including the worker **template**. The artifact checker reproduces that one generated file; every other file must match its source. In an unstaged checkout a cold worker passes requests to the browser until its installed keys have been restored. The staged worker does not need this asynchronous step.

Five Node VM worker tests passed against the actual manifest and media JSON: install membership, scope-specific update, cold private/unknown/non-GET bypass, exact offline navigation/asset lookup and cache revision isolation. Four Python staging tests passed, including a fixture check that identical bytes preserve the revision and changed bytes invalidate it. HTTP errors are not cache misses. Unknown paths do not receive the homepage.

**Real artifact: not accepted.** The 111 inventory entries plus one distinct editorial image total 112 paths. The actual staging script rejected the incomplete local snapshot before publication. The real public PDF was materialized and matched Git blob `d6bf7aefa99f84048e376fcdcffdb45ce3740f79` (713267 bytes); this is not verification of the full tarball. No real artifact hash or successful `/Riski/` browser run is claimed.

**Still required:** complete staged artifact and archive hash comparison; actual desktop/mobile navigation, selection/picking, diagram and source-sheet interaction, saved route through Journey/Trajectory; real browser offline fast/cold reload; local API, assistant and registry integration. No browser/Playwright or repository-wide CI run was available. `.github/workflows/static.yml` still uploads `.`. A workflow-edit credential scoped to this repository needs Contents and Workflows write access; these are not the runtime Pages deployment permissions. Do not merge or deploy until the verified staged directory is the only upload input.
