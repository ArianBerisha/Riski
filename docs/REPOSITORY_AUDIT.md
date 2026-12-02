# Scope and validation

This version has two primary engineering applications; see [the runtime map](ARCHITECTURE.md). The optional model lab, its backend dependencies and its test suite were retired rather than archived. Its historical reproducibility record is at commit `eed0674b1b0835d0d45dc1755b3b1849a27f460a`. The public `industrial.html` bookmark only returns visitors to the portfolio. Industrial **layout and mesh** modules belong to the hydrogen lab and are not the retired product.

The `src/classic/` directory is not a second public product. Current Mobility imports the evidence, assessment, result and projection modules there. `src/classic/evidence.mjs` blob `99eccf859ea1984473d97e0f49740b9de4d44fcc` was retrieved and checked independently; it must ship. `app.js`, by contrast, belongs to the AP1 regression with its pinned `data/registry.json` input. It must not be added to the public inventory.

The current inventory plus editorial imagery contains 99 public paths. The verified regression subset passed: AP1 (5 probability, 15 activity and 20 daily-total observations), 4 saved-history/bookmark tests, 5 condition-model tests, 5 service-worker tests using the reduced inventory, and 4 staging-contract tests. This is not a complete site acceptance result.

`tests/pages/test_public_checkout.py` uses the real inventory, stages a temporary `/Riski/` tree, verifies the exact tar contents and compares HTTP response bytes for every public path. It requires the complete source checkout; it does not fill missing files with fixtures. The available partial snapshot failed staging before any artifact was produced. Real browser and full-artifact results are outstanding. Legacy prototypes and release-specific tests outside the public graph have not all been removed.
