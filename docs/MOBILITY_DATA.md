# Manhattan cycling pilot: data and replay

Open `urban.html?lang=en` or `?lang=de`. The map starts in Union Square, 2024. The second window covers Flatiron. These are rectangular query windows, **not administrative boundaries**. Choose 2022, 2023 or 2024 for the collision period. OTI provides current street geometry, not an inventory of lanes as they existed in the collision year. Both requests must succeed. An empty successful collision response is distinct from a failed response.

## Sources

- Network: [NYC Office of Technology and Innovation – Centerline](https://data.cityofnewyork.us/d/inkn-q76z). The stable join key is `physicalid`, not a street-name string. Multiple parts of one physical road bed are one candidate for matching.
- Safety: [NYPD – Motor Vehicle Collisions – Crashes](https://data.cityofnewyork.us/d/h9gi-nx95). A distinct `collision_id` with at least one cyclist killed or injured is one event, regardless of casualty count. Reporting and location completeness limit the result. Unlocated reports cannot be counted inside a query window.
- Reuse: [NYC Open Data Terms of Use](https://data.cityofnewyork.us/stories/s/Terms-of-Use/k9k7-3cje). NYC.gov terms, privacy policy and applicable agency terms apply. Informational use; no warranty of accuracy, completeness or fitness. No CC licence or endorsement is asserted. Reports retain attribution, source links, query, units and limitations.
- Intervention background: [FHWA Proven Safety Countermeasures](https://highways.dot.gov/safety/proven-safety-countermeasures). This is a starting point for engineering review, not a local effect estimate. No published percentage is copied into either scenario.

## Preserve a real extract

From the repository root on a network-enabled system with Node 24, `node scripts/nyc-study.mjs union 2024 study.json` runs the same queries and validation as the browser. Output must be a new file. The same package can be saved using **Reports → Study package (JSON)**. Record its checksum when circulating an analysis. Preserve the package: a repeated query can return revised records. No verified observation snapshot is distributed in this release.

## Local input

Open **Sources and local import**. Select a `.json` study package, or set the window and year and select a `.geojson` network and `.csv` crash file together. Files never leave the browser. Direct imports are explicitly unverified; import time is not passed off as original data retrieval time. The expected format is an extract of the documented NYC sources, not a general-purpose worldwide GIS importer.

A replay package has `schema: "riski-nyc/1"`, `area`, integer `year`, ISO `retrieved` date, `roads` and `crashes`. `roads` accepts NYC JSON rows (`physicalid`, `full_street_name`, `rw_type`, `bike_lane`, `the_geom`) or GeoJSON FeatureCollection with equivalent properties and LineString/MultiLineString geometries. Use WGS84 longitude, latitude, in degrees. `crashes` accepts NYC JSON rows or a CSV string with header `collision_id,crash_date,longitude,latitude,number_of_cyclist_injured,number_of_cyclist_killed`. Include only qualifying events from the selected year/window. Blank injury counts are invalid, not zero.

The pilot rejects more than 2,000 roads or 2,000 events per extract; oversized responses are never silently truncated. Local files are limited to 8,000,000 bytes combined. For interactive matching, the maximum total geometry size is 100,000 vertices and the limit on vertices multiplied by events is 15,000,000. A segment crossing a window boundary can extend beyond the query window: supply only bicycle-km travelled on that segment **inside the window during that year**. A point count, AADT, person-km or vehicle-km is not a compatible denominator. User-entered exposure is not independently verified.

## Planning workflow

1. Select the study window, year and injury/fatality filter. Inspect matched, ambiguous and unmatched totals before using any ranking.
2. Select a segment on the map or in the keyboard-accessible selector. A zero is zero uniquely matched reports under this filter, not evidence that the street is safe.
3. Compare speed management and protected cycling space. Enter a lower and upper percentage change for each; negative means fewer reports at constant exposure. Missing assumptions produce no estimate.
4. Save the comparison locally. Reopen the same package, segment and filters to restore it. CSV records scope, event IDs, method, source queries, evidence limits and assumptions. Print the Reports view for a human-readable report. The observation package contains no personal Today/Journey/Trajectory history.

## Acceptance still required

On a network-enabled browser, load both areas, verify record IDs against the linked NYC sources, export an actual study, replay it offline, compare segment counts and exercise both languages at desktop and mobile widths. No historical intersection redesign, network-wide causality, environmental saving or local collision probability is inferred by this release.
