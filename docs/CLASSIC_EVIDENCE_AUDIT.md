# Classic Mobility: calculation coverage, not catalogue presence

Scope: repository evidence snapshots, **not an independent systematic review**. No new external rate was verified. Neither compatibility tests nor credible publisher names establish calibration. Direct rates below are secondary EU-27 comparisons for 2019, per 1,000,000,000 passenger-km. The normalized numerators are not observed death counts. A Poisson interval calculated from them would be spurious. None is validated for contemporary Germany.

| Mode / population | Fatality coverage | Other outcomes / qualification |
|---|---|---|
| Car occupant; driver and passenger separately | Vehicle-km research model only; neither role has a separate rate | Injury crash, minor and serious injury model outputs only. Seat position is not role. Do not also apply the 2.52 passenger-km candidate. |
| Motorcycle | Blocked: 36.41 passenger-km candidate vs vehicle-km input | Powered two-wheelers may include mopeds; no occupancy conversion |
| Bus/coach | 0.24, combined occupants | Fatality only; one person's passenger-km |
| Rail | 0.09, combined passengers | No separate regional/long-distance estimate; excludes other rail casualties |
| Commercial aviation | 0.08, airline passengers | No general aviation rate; flight phases are not modelled |
| Walking, bicycle, e-bike/pedelec, e-scooter, moped | No compatible numerator and denominator loaded for any of these | No injury rates; a stored journey is still an exposure |
| Tram, metro, taxi, ride share, ferry | No separate usable rate for any of these | No transfer from bus, rail or car |
| Boat, truck, van, skateboard, horse riding, skiing, cable car, other | No rate for any of these | Some archived natural units differ from legacy input units; do not convert |

The Evidence matrix expands these groups into 23 catalogue modes plus four unresolved splits. Each row exposes input unit, calculation status, additional endpoints, evidence identity and detail where available. Rate status is not a safety ranking. The only currently supported direct exposure interpretation is a passenger's own distance. Multiply by passengers only for group exposure, not for individual risk. There is no basis here for converting trip or time denominators to rank modes.

## Provenance and mismatches

`docs/DATA_MODEL.md` identifies SQLite as authoritative. `parameters.json` carries definitions, rate units, population, period, uncertainty fields and transfer notes; `registry.json` is the integrity-pinned runtime catalogue. `browser_registry.json` retains the parameter→dataset→source and evidence decision links. CSV/JSON snapshots are not independent studies. The standalone dataset and source directories do not resolve `eu_mode_2019`. The archived dataset is `eu_mode`; for aviation the parameter is `eu2019_plane_fatal`, not `eu2019_air_fatal`. The adapter joins on mode and endpoint and checks the rates and gate. The source URL for EU_MODE is an IRSC compilation, not a verified original ERA/Commission table. Its year field is not proof of publication date. Original URL, primary verification and interval are deliberately not inferred. No SQLite migration or promotion was performed.

## Calculation path and limitations

Legacy `app.js` converted a null rate to zero, returned zero for unmodelled injuries and included those zeros in totals, charts and saved days. It also read the motorcycle rate without checking its denominator. Keep this file unchanged as the frozen AP1 regression reference, not the Classic entry point. New activities store mode, quantity and unit; old entries without units retain their original catalogue unit. Positive supported contributions reach the shared kernel; every excluded activity retains its ID and reason. Missing, invalid, empty, complete and partial assessments are distinct. History without coverage metadata cannot be retrospectively certified.

Car crash exposure is vehicle-km × injury crashes per million vehicle-km / 10⁶, adjusted by ESC (0.8 if enabled). Urban/rural/motorway crash rates: 0.4/0.19/0.08; severity per thousand injury crashes: 5/23/15. Fatality modifiers: belt unknown/fastened/unfastened 1/0.55/1.25; front/rear 1/0.9; age new/mid/old 0.85/1/1.25. Minor/serious channels use 0.8/0.2 with a fastened-belt modifier of 0.5. Injury-crash probability is not any-injury probability. Do not sum those channels. Population matching between crash-level severity and an individual occupant is not established by unit cancellation. No provenance per coefficient, joint covariance or Germany calibration established. Older `esc_severity` (0.9) and `property_multiple` (6.0) are not used; the archived injury-belt table corresponds to hard-coded logic. No new coefficients activated.

For non-overlapping exposures to the *same* endpoint, the model assumes additive integrated hazards, i.e. conditional survival exp(−ΣH). It assumes fixed exposure-specific rates, not that drivers, regions or years are interchangeable. Actual dependence, selection and future behavior are not estimated. Re-entering the same journey with a fresh ID would count twice; duplicate IDs are invalid. The reference trajectory uses −expm1(k × Σ log1p(−pᵢ)), with k=⌊days × selected profile days/week ÷ 7⌋. This is hypothetical repetition, not the saved calendar or a forecast of the time of an event. Missing rates preclude a full curve. No sampled bounds or parameter distributions are bundled. Time horizon and frequency change the exposure, not the evidence.

## Admission of future evidence

Start with a traceable official table or primary study; record table/row, population/role, data collection design, jurisdiction, years, fatality definition and follow-up window. For a German rate, match counted casualties to survey-weighted exposure (MiD) for the *same* years, ages, population and mode. Resident travel and casualties on national territory are not automatically compatible. Verify inclusion of single-party incidents and e-bike definitions. For rail exclude employees, trespassers and level-crossing users from passenger numerators; for aviation distinguish passenger deaths from all onboard fatalities. Check fleet, infrastructure, emergency care and reporting differences before any geographic transfer. Record both sampling uncertainty and exposure estimation error; retain covariance for shared parameters across repeated days. Never treat a rate's CI as behavior-change scenarios. Until those checks pass, retain gaps.

Tests: `node --test tests/classic/evidence.test.mjs`; frozen arithmetic reference: `node tests/ap1/reference.mjs`. Review the actual pages and dependencies before deployment.
