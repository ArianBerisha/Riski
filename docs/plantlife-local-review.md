# PlantLife public release candidate

`engineering.html` automatically loads `data/plantlife/lab-public.json` on Pages and on localhost. No credentials, uploads or query flags are needed. Source-backed positions, dimensions used for display, technical fields, subsystem and medium indexes, and original-sheet references feed the existing Route B renderer and inspector. A failed data load reports an error, never a fictional installation. The audited ancestor is `c9978313ba76304883da60a8d7ac7c967abccb2e`.

## Publication decision

Public: the owner-approved factual registry, planning parameters, functional paths, derived display geometry, six sheet metadata records, and 39 previously verified label occurrences. Visibility does not change provenance: dimensions remain missing unless supported, approximate envelopes stay labelled, and inconsistent sources are shown separately. Document names and hashes identify sources; they are not download links or licences. No operational control, safety scenario inputs or private import payloads are distributed.

Withheld: the original third-party drawings and rasterized copies, original floor-plan/3D illustration, manufacturer material, and thesis pages. Thesis p.2 concerns publication by the university, and p.34 identifies team contributions to the design and layout. The drawing title blocks record third-party preparation. No redistribution grant covering these originals for this public repository was established. Approval to publish the reconstruction is not an approval from each original artwork rights holder. Sheet controls therefore present a selectable reference index, not a purported P&ID background or invented piping drawing. Obtain a grant covering repository and Pages distribution, or a separately cleared/redacted drawing set, before adding backgrounds; revalidate normalized anchors if sheet geometry or revision changes.

## Private review and verification

A separately held, authorized project with original backgrounds can still be opened on loopback at `engineering.html?project=review`. Keep that file outside the repository and server root. No private sources are included in the service-worker allowlist.

Run `node --test tests/plantlife/{public-release,lab,evidence,anchor-review,sw-lab}.test.mjs`. On a host with Chromium and Playwright installed, run `python tests/plantlife/browser_hydrogen.py` from the checkout. The browser check is an acceptance gate, not evidence that the site was deployed. Merge and Pages deployment require separate review.
