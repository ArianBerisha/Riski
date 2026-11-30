# Inspecting a route or plant case

Both platform URLs open the same static product directory. Classic Mobility remains the established entry point; the two development workspaces use the shared language preference and shell. Classic's calculation and daily activity interfaces are unchanged.

## Routes

The overview uses provider endpoints, distance and travel time. Composition shares use the sum of routed segment distances. OSM link classes roll up to their parent; minor tagged roads remain classified even when the risk model lacks a rate. Without a highway tag the display can use explicitly provided road context, not a guessed urban/rural classification. The synthetic campus graph is not OSM. Manual additions are recorded separately from the mapped route.

Select a composition bar to highlight that class and filter the inspector; select again to clear. Open the segment inspector for keyboard-accessible selection, name/class/OSM-ID search and pages of 30 results. Selection exposes source metadata without requiring an export. Risk inputs and snapshots use the existing research model; classified distance is not a synonym for model-supported distance. A partial estimate is never ranked as a total. A/B captures include the assessment's manual entries, with duration unknown when any duration is missing. Captures last only for this page session.

## PlantLife and charts

Equipment identifiers, branch memberships and operating state come from the existing equipment model. Follow a branch member from the overview, analysis or scenario view into the twin and P&ID. These are synthetic process connections, not installation drawings. Hover a projection for day-specific values; click, tap or move the day slider to commit that day. Unavailable data leave gaps. No projection is a safety clearance.

## Verification

Run `node --test tests/*/*.test.mjs`. Serve the repository root locally, then use `python tests/plantlife/browser_experience.py --base http://127.0.0.1:8783/ --screenshots /tmp/riski-screens` with Playwright Chromium installed. The journey covers 1440, 820 and 390 px, captures home/route/plant/chart images, checks horizontal overflow, page exceptions and error-level console messages, and uses the local synthetic route provider. It does not validate live provider availability or model coefficients.
