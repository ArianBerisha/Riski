# Runtime map

The HTML files are project-relative GitHub Pages entries, not separate copies of every application. There is no bundler or universal risk model.

| Entry | Runtime and dependencies |
|---|---|
| `index.html`, `about.html`, `vision.html` | `src/portfolio/site.mjs` reads a language edition and the media registry through `src/platform/identity.mjs`. The homepage lazy-loads `home.mjs`; its previews reuse plant meshes and route geometry. |
| `plantlife.html` | `src/plantlife/route-b/entry.mjs` opens the lab. `public-model.mjs` adapts `data/plantlife/lab-public.json`. Asset IDs join equipment, process edges, drawing anchors and contextual views. Display geometry is not surveyed geometry. |
| `mobility.html` | `src/mobility/workspaces.mjs` owns Today, Journey and Trajectory. `src/classic/assessment.mjs` applies evidence and unit checks before combining results from `src/mobility/model.mjs`. Journey is lazy-loaded; route providers and geometry live in `src/routes/`. `records.mjs` and the workspaces retain browser storage compatibility. Never treat missing evidence as zero. |
| `industrial.html` | `src/intelligence/lab.mjs` is browser code. `industrial/service.py`, `generate.mjs`, `learning.py`, `quality.py`, `store.py`, `trend.py` and `assistant.py` belong to the local lab, not a Pages server. |

**Shared layer:** `src/platform/` owns language preferences, localized links, identity, common UI and the public file inventory. Domain models do not belong here. `design-tokens.css` supplies common values; `platform.css` scopes workspace presentation. Portfolio CSS is explicitly loaded by its own HTML entries. The wordmark remains styled text; no image lookup is involved.

**Compatibility:** `platform.html` redirects to `index.html`; `engineering.html` to `plantlife.html`; `technology.html` maps old chapters to Vision. `classic.html`, `suite.html` and `routes.html` use `src/mobility/compat.mjs`. They are not independent applications. Preserve query parameters, meaningful fragments, and the historical language preference.

**Reference versus runtime:** `tests/ap1/reference.mjs` verifies the Git blob identities of `app.js` and `data/registry.json` before comparing numerical observations. Do not edit the reference engine to make tests pass. Other version-labelled sources at the root have not all been classified; absence from the public inventory is not evidence that a scientific reference can be deleted.

**Publication:** `src/platform/public-files.json` lists intended static files. `content/media.json` supplies additional editorial image paths. `sw.js` and `scripts/public_site.py` consume these same sources. The current deployment workflow still uploads the checkout, **not** the staged inventory. Do not deploy until the upload directory is changed and the staged application is verified.
