# Portfolio and Vision

The public navigation links directly to PlantLife (`engineering.html`), Mobility (`mobility.html#journey`), Vision (`vision.html`) and About (`about.html`). The wordmark links to `index.html`. The homepage **is** the portfolio. `platform.html` is its compatibility alias; `technology.html` preserves language, other parameters and maps old technology bookmarks onto the Vision narrative.

## Editing

`content/portfolio/de.json` and `en.json` contain independent editions with identical page and section identities. Keep the two product preview keys `plant` and `route`. Their presentation order is shared code in `src/portfolio/architecture.mjs`, not a decision made separately by each translator. The Vision stages are `represent`, `understand`, `predict`, `decide`. Keep the distinction between observed demo capabilities, ongoing model/scenario work and future predictive ambitions. About describes the independent project. `.pages.yml` exposes both editions; there is no CMS runtime requirement.

## Media

Home: real public PlantLife geometry or a still derived from that mesh, then the Mobility map renderer, initially with the explicitly fictional campus journey. No change to either engineering model. Vision and About: `assets/portfolio/span.svg` is an original ray-traced steel anchorage study, not external photography. Other retained editorial illustrations are not homepage product previews.

## Acceptance

From the repository root, `node --test tests/portfolio/*.test.mjs`. `python tests/portfolio/browser.py` serves the checkout on loopback, tests `/index.html?lang=de`, `/index.html?lang=en`, `/vision.html?lang=de`, `/vision.html?lang=en`, About and both linked applications, then writes desktop and mobile images outside source control (`portfolio-screens/`; do not commit generated screenshots for deployment). An existing server/output directory can also be supplied. A passing content-contract test does not establish that the published English page has rendered in the right order.
