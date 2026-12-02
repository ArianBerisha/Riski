# Load or replay a municipal study

Open `urban.html?lang=en` (or `?lang=de`). The default window is Union Square in Manhattan, year 2024. The workspace requests public geometry and crash rows from NYC Open Data directly, without transmitting addresses or local files. A second window covers Flatiron. These are rectangular query windows, not official neighborhood boundaries. A year filter applies to collisions, **not** to the date of the current street inventory. Both requests must succeed. An empty successful collision response is distinct from a failed response.

## Preserve a real extract

From the repository root on a network-enabled system with Node 24, `node scripts/nyc-study.mjs union 2024 study.json` runs the same queries and validation as the browser. `flatiron` and years `2022`, `2023`, `2024` are supported. Output must be a new file. The same package can be saved using **Reports → Study package (JSON)**. Record its checksum when circulating an analysis. Preserve the package: a repeated query can return revised records. No verified observation snapshot is distributed in this release.

## Local files

Choose **Local study package (.json)**. A package has `schema: "riski-nyc/1"`, `area`, integer `year`, ISO `retrieved` date, `roads` and `crashes`. Use only the documented NYC extracts for this format. Imports are unverified, processed entirely in the browser, and never uploaded. Keep raw source files, provider records and any filtering steps with the package. For hand-prepared inputs, place the following payloads inside that JSON object:

- `roads`: NYC JSON rows (`physicalid`, `full_street_name`, `rw_type`, `bike_lane`, `the_geom`) **or** a GeoJSON FeatureCollection with equivalent properties and LineString/MultiLineString geometries. Use WGS84 longitude, latitude, in degrees. Export roads intersecting the selected window; identifiers must be unique.
- `crashes`: NYC JSON rows **or** a CSV string with the exact API field-name header `collision_id,crash_date,longitude,latitude,number_of_cyclist_injured,number_of_cyclist_killed`. Include only reports from the selected year/window with a cyclist injured or killed. Blank injury counts are invalid, not zero. Unknown-location records are not a spatial denominator.

The pilot is bounded to 2,000 roads and 2,000 events per extract; an oversized response is rejected rather than silently truncated. The package import limit is 8,000,000 bytes. Counts are of distinct collision IDs. No exposure series, causal intervention coefficient, cost or emissions estimate is supplied. For a rate, supply bicycle-km actually travelled on the selected segment **inside this area and year** with a source/method; do not enter a point count, AADT, person-km or vehicle-km. A user-entered denominator is not independently verified. Do not compare a partial window numerator to full-link exposure on boundary-crossing segments.

**Comparison workflow:** select a segment, set the outcome filter, enter a lower and upper percentage change for each concept, and save. Negative means fewer reported events at constant exposure. Reopen the same package, segment and filters to restore a saved comparison. CSV records the scope, event IDs, matching method, source queries, evidence limits and assumption ranges. Print the Reports view for a human-readable report. The observation package does not include personal Today/Journey/Trajectory history.
