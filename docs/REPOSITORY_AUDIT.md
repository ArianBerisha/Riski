# Portfolio refactor audit

Baseline: a1fd5fcdd866611047b1aca759c0c08ce5b2fd08. Scope: active HTML → shell → domain code → models, content, assets, caching, test and deployment boundaries. This is not a claim that every historical module is dead-code-free. GitHub indexed text search returned incomplete results; use the repository scanner in a complete checkout before merging.

| Area | Finding and disposition |
|---|---|
| Root HTML | Keep index/platform entry aliases, Mobility, Vision, About and the supporting industrial workspace. Reverse the PlantLife redirect: the canonical plant page owns the application; engineering is a query/hash-preserving alias. Keep technology, suite, classic and routes as compatibility paths, not product entries. |
| src/platform, src/portfolio | Two independently drawn wordmarks and two navigation lists. Consolidate the logo, destinations, active state and language link factory. Keep portfolio menu/scroll behaviour separate from compact application layout. |
| content/portfolio | Keep separate DE/EN editions; move shared image paths and focal points to content/media.json. Put navigation and hero/preview actions in editable content rather than page code. |
| assets | Existing risk-i-logo-reference.jpeg is NOT byte-identical to the supplied artwork. Do not silently substitute it. Preserve it as historical reference until dependency checks justify deletion. No root favicon in baseline; webmanifest had no icons. Use unmodified uploaded JPEG for the mark. |
| Homepage imagery | Keep original public lab mesh/renderer and Mobility route provider. Use the same model to produce the initial hero; allow independent local image overrides without initializing another plant application. |
| src/mobility, src/classic, src/routes | Keep the three-workspace entry. Classic assessment, trajectory, evidence and result modules remain live dependencies despite their directory name. Do not move persisted storage keys or alter denominators. |
| src/plantlife, src/intelligence, industrial | Keep public model, display geometry, controls, model identity and existing supporting workflows separate from editorial content. No original private laboratory drawings are required by the homepage. |
| Frozen app.js, historical versioned scripts, reference datasets, SQLite, docs, tests, tools | Retain. A historical filename does not establish lack of regression, export or local-tool dependencies. No scientific deletion in this cycle. |
| CSS | Keep the token contract and domain-specific layout. Use a single logo-image style; do not alter global calculation CSS to fix the portfolio mark. |
| Pages and dependencies | Static HTML/ES modules, no mandatory backend or build. Existing workflow deploys the entire repository on main. Keep test captures outside it. Update service worker’s public allowlist. Do not cache external tiles, live queries or private inputs. |

**Merge gate:** original upload is RGB JPEG, 2048 × 2048, 1369621 bytes, Git blob `37a0ec932281449ba3d59769a4977fb9cea523ac`. Existing repository JPEG is 1783940 bytes, blob `89c7c1065c0aca92fa4e93deca6d317de3c7412e`. The client used for this change supports text commits, not binary upload. Install the supplied byte-exact binary at `assets/brand/riski-logo.jpeg` on the feature branch, run the audit and browser checks, then review. Do not deploy a missing or substituted mark.
