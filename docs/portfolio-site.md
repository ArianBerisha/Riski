# Editing the public portfolio

`index.html` and `platform.html` share the home edition; `technology.html` and `about.html` use the same section renderer. `?lang=de|en` preserves the edition into the workspaces. `?classic=1` remains a compatibility link. No build, CMS login or remote image service is needed to serve the site over HTTP.

## Copy and images

The complete German and English copy lives in `content/portfolio/de.json` and `en.json`. Change the corresponding page or ordered `sections` array. Use the same stable IDs in both languages; `#applications` is a public bookmark. Edit `navigation` for link labels, and `ui` for accessibility text and the footer. For images, upload a local, rights-cleared WebP/JPEG/SVG to `assets/portfolio`, then set the relative `image` path, descriptive `alt` and visible `caption` in each edition. Replacing the default hero does not require touching the renderer. The `preview: plant` option loads only the approved public project and renderer on demand; omit it for stills. Moving sections changes their alternating layout automatically. `.pages.yml` exposes two editable content files; connecting a hosted CMS and granting repository access remain owner actions. Hosted CMS saving has not been tested.

## Media register

| File / source | Description and alt-text intent | Generation / rights status | Placement |
|---|---|---|---|
| `assets/portfolio/span.svg` | Close view of a row of steel bridge cable anchorages in low light | Original ray-traced infrastructure detail: cylindrical sockets, collars, bolts, environmental reflections and cast shadows, rendered with NumPy/Pillow. Local self-contained WebP in SVG. No photographic inputs, borrowed textures, real-site attribution or third-party artwork. | Main and inner-page heroes |
| `assets/portfolio/journey.svg` | A–B trip in three road environments | Original schematic based on the fictional campus example; not OSM geometry or imagery. | Mobility and exposure sections |
| `assets/portfolio/cell.svg` | Illustrative stack labeled EN0401 | Original editorial illustration, not manufacturer CAD, a screenshot or a verified equipment shape. The identifier refers to the laboratory fuel cell. | PlantLife and connections sections |
| Live lab preview, `src/portfolio/twin.mjs` | Actual rendered laboratory model, with orbit and fit | Existing project code, curated `data/plantlife/lab-public.json` only. No raw thesis sheets distributed. | On demand in PlantLife sections |

Translated alt text is in both editions. ASML homepage and Technology informed the short opening, section rhythm and links from explanations to examples; no ASML artwork, copy or brand assets are used. The existing project wordmark, warm paper tones and terracotta accent stay in place.

## Verification

Run `node --test tests/portfolio/*.test.mjs tests/pages/entry.test.mjs tests/design/*.test.mjs` from a checkout. For browser review serve the root and run `python tests/portfolio/browser.py BASE_URL SCREENSHOT_DIR` with Playwright Chromium installed. Review screenshots rather than treating capture as approval. Public-provider availability and engineering calculations are outside this website change.
