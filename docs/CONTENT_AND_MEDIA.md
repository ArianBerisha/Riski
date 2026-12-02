# Content and media

| Change | Edit |
|---|---|
| Navigation, portfolio copy, actions and page descriptions | `content/portfolio/de.json` and `content/portfolio/en.json` |
| Route-preview controls | `content/portfolio/map.de.json` and `content/portfolio/map.en.json` |
| Image path, crop, alt text and caption | `content/media.json` |

Place a cleared image under `assets/portfolio/`. Use a repository-relative `path` such as `assets/portfolio/lab-west.webp`, never an absolute URL. Set `alt.de` and `alt.en`, optional localized `caption` values and a horizontal/vertical `position` such as `50% 50%`. Staging and offline installation read these paths from the media registry.

`homeHero` controls the background; an empty path uses a model-derived view. `plantPreview` is optional foreground imagery. `mobilityPreview` can replace the route preview with a still. `visionHero` and `aboutHero` are the inner-page slots. Static imagery is not interactive engineering evidence.

Use matching stable section IDs in both language editions. Preserve existing anchor destinations when changing a heading. The PlantLife-style **RISKⁱ** mark is text with a superscript and dot, not an editorial image or favicon. Do not add a logo slot to the media registry.

After editing run `node --test tests/portfolio/*.test.mjs` and review the changed pages in both languages on desktop and mobile.
