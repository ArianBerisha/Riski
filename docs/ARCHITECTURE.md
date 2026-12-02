# Runtime map

The portfolio links two static applications. `index.html`, `about.html` and the secondary editorial `vision.html` read bilingual JSON via `src/portfolio/site.mjs`. Application and portfolio headers share `src/platform/identity.mjs` and language preferences. `industrial.html` is a bookmark redirect only; no Python service or experimental model API is part of the product.

| Application | Entry and ownership |
|---|---|
| PlantLife | `plantlife.html` → `src/plantlife/route-b/entry.mjs` → `lab-view.mjs`. Persistent asset IDs from `data/plantlife/lab-public.json` link equipment, connections, reviewed drawing anchors, inspection and simulated condition. `industrial-layout.mjs` and `industrial-mesh.mjs` are **PlantLife rendering**, not the retired model lab. Keep them. |
| Mobility | `mobility.html` → `src/mobility/workspaces.mjs`. Today and Journey use `src/classic/assessment.mjs`; `src/classic/evidence.mjs` joins the catalog, parameters, archive and reviewed rates, including unit-conflict and unavailable states. Trajectory reads existing storage via `records.mjs`. Route providers and map controls are in `src/routes/`. |

`classic.html`, `routes.html` and `suite.html` translate historical links to Mobility workspaces. `engineering.html` resolves to PlantLife. No historical HTML file should launch a second model implementation.

`app.js` is the frozen AP1 test reference, not a public script. The runtime catalog `data/registry.json` is also an AP1 input. Their pinned identities must not change in a structural refactor.

The authoritative static inventory is `src/platform/public-files.json` plus image paths in `content/media.json`. `scripts/public_site.py` stages it and specializes `sw.js` with the allowed paths and revision. The archive checker reproduces that worker and verifies other files byte for byte. The current workflow does not yet enforce staged-only publication.
