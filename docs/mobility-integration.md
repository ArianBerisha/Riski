# Mobility integration matrix

Baseline: 497b753a6e261c3a4c54c3a8cd853bd25ea297c5. Inventory of the active HTML/module paths (not retired root-level scripts). A mapping is not a parity-test result.

| Baseline capability | Integration / preservation target |
|---|---|
| Today: add/remove catalogue activities, editable exposure, car environment, seat, belt, age and ESC; four endpoints, contributions, logarithmic Micromort scale, partial/unknown status | Classic activity editor, unchanged model and evidence index; reuse the result presentation for journeys |
| Trajectory, recurrence, time horizon, selected-day inspection, unit choices and available parameter limits | Existing plot and trajectory modules |
| Named weekday profiles (save/apply/delete); monthly calendar, date plans/free days and profile deletion repair | Existing savedView and r8p/r81plans storage |
| History save/remove/clear, heatmap, legacy unknown coverage, JSON export | Existing savedView, r8h and classic-export/1 |
| Insights and largest calculable activity; searchable data and evidence matrix, sources, uncertainty, methodology paper, model limits, imprint | Classic navigation and evidence screens |
| Languages, menu, local preferences, default day, offline shell | Preserve r8l/r8a, URL language and service-worker scope |
| Live address search, match confirmation, rate-limited Photon/OSRM, optional Overpass; synthetic network | Same providers, no real-to-demo fallback; coordinate entry bypasses Photon |
| Map tiles, attribution, endpoint markers, route selection, keyboard/pointer pan, zoom/fit, road filtering, paged inspector and raw OSM tags | Route view within the Classic shell |
| Road context, coverage, manual supplementary distance, car factors, A/B snapshots and export, repeated journeys | Retain route controls behind contextual disclosure and keep comparisons distinct from cross-mode comparisons |
| Landing page and its platform.html alias | One Mobility entry; no Classic product card |

## Applicability

Only the driving provider is configured. Car estimates are **Classic research-model scenarios**, not validated individual risks for the places entered. Vehicle-km are not converted to passenger-km. General bus/train/aircraft passenger-km rates do not license copying car geometry. Motorcycle's denominator conflict remains blocked. Never rank partial totals. Inputs for all catalogue modes remain available in the day editor.

## Acceptance

Do not remove the Classic compatibility entry, merge, or deploy before reference tests, legacy storage/export, live provider/geometry checks and bilingual desktop/mobile browser journeys have been verified. A synthetic route checks data flow, not correctness of a real road classification.
