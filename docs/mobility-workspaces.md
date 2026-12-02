# Mobility: three workspaces

| Previous capability | Current home |
|---|---|
| Day editor, transport catalogue, road environment, safety modifiers, individual contributions and four outcomes | Today. Safety factors are per car activity; other endpoints are disclosed below the shared Classic scale. |
| Profiles and calendar | Existing profiles can append activities in Today; calendar assignments remain in the JSON export. No new planning screens. |
| Route lookup, coordinate input, Photon, OSRM, optional Overpass, coverage and selectable segments | Journey. Only cars have routed geometry. Other modes require a separately entered trip distance in the catalogue’s unit; the same evidence gate applies. Car geometry and exposure never carry over. Source and car assumptions are under map/model settings. |
| Route A/B capture, manual extra distance, duplicate projections | Retired from the journey UI. A saved journey is a discrete, address-free snapshot. Projection is under Trajectory only. |
| History, aggregate indicators, timelines and repeating a day | Trajectory. Historical comparisons use only complete model totals; days and journeys have separate medians. A projected repetition of the current draft does not extend the historical series. |
| Separate evidence, source, limits and administrative pages | No top-level registers. Missing or partial results, exposure units, classified distance and the research-model qualification stay with the result. Numerical modules, catalogues and engineering references remain in the repository. |

## Compatibility

No bulk storage migration. Continue reading `r8a`, `r8p`, `r8h`, `r81plans`. Read older `riski.suite.mobility.v1` history alongside Classic, and its activities when the Classic draft is absent. New journeys use `riski.mobility.journeys.v1`. Explicit saves append with timestamp, endpoint status, trace and coverage; repeated saves are snapshots, not independent exposures to sum. A scalar legacy result is not proof of complete coverage. Old calendars, profiles, history and suite data are included in export. `classic.html`, `routes.html` and the old Mobility-only suite entry preserve query parameters and land on the appropriate integrated workspace. Calculation references and frozen source remain intact.

## QA

Run `node --test tests/classic/*.test.mjs tests/mobility/*.test.mjs tests/suite/*.test.mjs tests/integrated/*.test.mjs`. Serve the repository and run `python tests/mobility/workspaces_browser.py BASE_URL OUTPUT_DIR` with Playwright Chromium installed. Compare the computed header and review actual screenshots at 1440 × 900 and 390 × 844. Live map availability, computed CSS, and rendering are not established by unit tests.
