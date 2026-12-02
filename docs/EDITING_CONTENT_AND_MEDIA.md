# Editing RISKⁱ

- **Text:** Open `content/portfolio/de.json` for German or `en.json` for English. Edit navigation labels, descriptions, section titles, and action labels in the respective edition. The route preview has its own `map.de.json` and `map.en.json`.
- **Images:** Upload a cleared image to `assets/portfolio/`, then set the relevant `path` in `content/media.json`, for example `assets/portfolio/laboratory-west.webp`. Use repository-relative paths, not external URLs.
- **Homepage background:** `homeHero.path` replaces the model-derived still. Leave it empty to show the actual laboratory mesh.
- **Product previews:** `plantPreview.path` controls the optional foreground laboratory image. `mobilityPreview.path` replaces the route preview with a local still. Leave them empty for the built-in project views. `visionHero` and `aboutHero` are the inner-page image slots.
- **Focal points:** `position` is horizontal then vertical; `50% 50%` centres an image. Set both language versions of `alt` and, where useful, `caption`. The interactive camera is not an image crop.
- **Wordmark:** The RISKⁱ home link uses styled text with a real superscript and an accent dot. The supplied logo image is a brand reference only. There is no logo upload, favicon assignment or logo entry in the editorial media manifest.
- **Sections:** Add or remove matching objects in both editions’ `pages.home.sections`. Give each a unique `id`, a `title`, `text`, and optionally `action` and `href`. Keep `plant` and `route` for the working product previews.

Routine editorial changes do not require editing HTML, CSS, JS, scientific data, storage keys or calculation fixtures. Review both languages and both screen sizes on a feature branch before publishing.
