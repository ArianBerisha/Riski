# Release verification

The layout follow-up changes documentation, local launchers and their path checks. It does not change either application's code, engineering data, public URLs, public-file inventory or Pages workflow. The 96 public files are byte-identical to the verified two-application runtime.

## Executed

- Exact AP1 comparison: 5 probability, 15 activity and 20 daily-total observations matched. The frozen engine is not served; its catalog is.
- 38 selected Node tests passed: route and exposure handling, saved records, drawing anchors and equipment relationships, simulated condition and intervention, service-worker boundaries, bilingual portfolio and bookmark navigation.
- Four Python staging contracts passed.
- The real staging script and artifact checker verified the exact 96 tar members and their SHA-256 contents, including the specialized worker. All 96 `/Riski/` requests returned status 200 and byte-identical bodies through the static HTTP handler **in process**. Aggregate staged-content SHA-256: `e74edbd10d43686bb68a673e77c1b7cc19a8f104460ad07d2a7d34268f37af8b` (not a tar hash). In sorted pathlib.Path order, hash each UTF-8 POSIX path, a NUL and the binary SHA-256 of that file's staged bytes.

## Limits

On this runner, creating a loopback listening socket is restricted. In-process HTTP and archive checks are not a live network test. No real Chromium, mobile interaction, desktop layout or operating-system launcher acceptance is claimed. Historical release-specific validators are not a substitute for application tests.

## Deployment boundary

The current `.github/workflows/static.yml` on main stages through `scripts/public_site.py`, checks the tar using `tools/check_pages_artifact.py`, and uploads only the verified `riski-site` directory. No deployment was performed for this follow-up. For commands and browser checks, see [Development](DEVELOPMENT.md).
