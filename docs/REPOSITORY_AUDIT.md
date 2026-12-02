# Release verification

Runtime revision: `4dc3bf99f48c1cbae5c9cdfbc1ddff3c268d115b`. PlantLife and Mobility are the only engineering workspaces. About, Vision, Technology and Industrial URLs are redirects. Neither the old day-preview shell nor pre-AP1 interface code is needed to run a workspace.

## What was verified

The complete public source set was assembled through GitHub MCP, including the actual binary methodology PDF. File bytes recovered from earlier changes were accepted only if their full Git blob IDs matched the branch entries. No placeholder assets or fixture data were used. All 96 public inputs matched. `scripts/public_site.py` produced 96 files. `tools/check_pages_artifact.py` passed the exact tar-member and SHA-256 comparison, including the specialized worker. The public file set excludes the AP1 reference script, private data, tests, local services and non-public prototypes. `src/classic/evidence.mjs` is included and used by Mobility.

Aggregate staged-content SHA-256: `e74edbd10d43686bb68a673e77c1b7cc19a8f104460ad07d2a7d34268f37af8b`. This is not a tar hash: for each public pathlib.Path in sorted order, feed its UTF-8 POSIX path, a NUL byte and the binary SHA-256 of its staged contents into one SHA-256 stream. Every `/Riski/` resource also passed a 200-status and exact response-body comparison through Python's static HTTP handler **in process**, without a network socket.

AP1: 5 probability, 15 activity and 20 daily-total observations matched. All 38 selected Node tests passed: Mobility route normalization, exposure and history; PlantLife condition, reviewed anchors and model relationships; worker policy; DE/EN portfolio, previews and redirects. Four Python staging contracts passed.

## What was not verified

The repository's real-artifact test passed staging and tar verification but errored when creating a loopback socket (`PermissionError: [Errno 13] Permission denied`). The in-process HTTP check is not a network or browser test. No Chromium/Playwright rendering, picking or touch interaction was observed. Older engineering models and release-specific checks remain outside the public directory; these results do not assert that every historical test passes.

## Do not deploy the checkout

The current `.github/workflows/static.yml` still uploads `.`. GitHub rejected the feature-branch edit with `403 Resource not accessible by personal access token`. The editing integration requires repository **Contents: write** and **Workflows: write**. The job's `pages: write` permission does not grant write access to workflow YAML. Replace only the existing upload step with the following two steps; keep the subsequent deploy step unchanged:

```yaml
      - name: Stage and verify public files
        run: |
          python scripts/public_site.py "$RUNNER_TEMP/riski-site"
          tar -cf "$RUNNER_TEMP/riski-site.tar" -C "$RUNNER_TEMP/riski-site" .
          python tools/check_pages_artifact.py "$RUNNER_TEMP/riski-site.tar" --checkout "$GITHUB_WORKSPACE"
      - uses: actions/upload-pages-artifact@v3
        with:
          path: ${{ runner.temp }}/riski-site
```

No release, merge, or deployment was performed during verification.
