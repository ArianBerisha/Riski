# PlantLife: local engineering review

Serve the checkout on loopback. From `engineering.html` choose **Open local engineering project**, or use `engineering.html?project=review&lang=en`. Open the review JSON using the file picker. Keep private files outside the checkout and static-server root. The importer is not activated on GitHub Pages. No import is transmitted, persisted, added to the service worker or merged with the synthetic fixture.

The object register, ray/pixel selection and original-sheet anchors use the same persistent IDs. Use the register for keyboard selection, arrows to orbit, Shift+arrows to pan, +/- to zoom and Home to fit. In drawing mode zoom and scroll the original sheet. The sidebar links to related objects. No original sheet attached means no drawing: a generated substitute is deliberately not shown. Coordinates and envelopes in scene units do not populate engineering dimensions. Unmapped tags and unavailable placement are reported explicitly.

Format: `plantlife-review/1`. Documents include their SHA-256 and visibility. Every field has value, unit (or null), status, source locator, limitations and visibility. `engineering` and `display` are separate. A drawing anchor is a normalized point on the oriented original sheet, not a physical coordinate. Optional locally prepared `pageImages` are PNG data URIs keyed by sheet page. No condition, safety or RUL calculations run against evidence projects. The public fixture remains a demonstration until publication rights are reviewed. Keep private packages and originals out of all branches, including PRs.

Validation: `node --test tests/plantlife/evidence.test.mjs`.
