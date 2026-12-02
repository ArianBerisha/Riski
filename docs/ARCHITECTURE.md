# Runtime map

`index.html` is the only portfolio presentation. `src/portfolio/site.mjs` renders the DE/EN homepage; `src/platform/` supplies the common identity, navigation and language preference. The public URLs for Vision, About and Technology now redirect to the application section rather than loading an editorial renderer.

- **PlantLife**: `plantlife.html` → `src/plantlife/route-b/entry.mjs` → `lab-view.mjs`. Equipment, connections and reviewed drawing anchors come from `data/plantlife/lab-public.json`. The scene, diagram, inspector and condition views share asset IDs. Display geometry and simulated condition are not measurements.
- **Mobility**: `mobility.html` → `src/mobility/workspaces.mjs`. Today and Journey use evidence-aware assessment in `src/classic/`; Trajectory reads existing storage through `records.mjs`. `src/routes/` owns geometry and providers. The evidence adapter and reviewed-rate records are active dependencies. Missing evidence is not zero risk.
- **References**: `tests/ap1/` pins `app.js` and `data/registry.json`. The catalog is shipped; the frozen reference UI is not. Legacy Mobility URLs open the corresponding current workspace. Engineering and Industrial bookmarks do not instantiate separate applications.
- **Publication**: `scripts/public_site.py` stages only the inventory and declared images and specializes `sw.js`. `tools/check_pages_artifact.py` verifies archive members and bytes. `tests/pages/test_public_checkout.py` exercises every staged path below `/Riski/`. Deployment must use only this directory, not the checkout.
