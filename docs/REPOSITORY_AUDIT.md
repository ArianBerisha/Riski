# Portfolio refactor audit

The editorial and application shells now use the same semantic wordmark factory but retain their original typography and layout classes. The supplied JPEG is a brand reference only. **The previous binary upload requirement is withdrawn.** Neither the header, favicon nor offline media install requires a logo file.

| Area | Disposition |
|---|---|
| HTML entry points | `plantlife.html` owns the laboratory; `engineering.html` preserves legacy query strings and fragments. Keep portfolio, Mobility, Vision and About; other historical aliases are not separate products. |
| Shared platform | Centralised mark, navigation data, language link and active state. Editorial and workspace layouts remain separate. |
| Content and assets | Keep DE/EN editions and local editorial media with alt text, captions and focal points. The media registry excludes branding. |
| Mobility / Classic / routes | Keep the three workspaces, numerical modules, evidence and persistence contracts. A historical filename does not establish dead code. |
| PlantLife / industrial | Retain project model, renderer, controls and engineering data independently from the website copy. |
| Reference files and tests | Retain historical data and fixtures; use `python tools/audit_portfolio.py` in a full checkout before removing files. |
| Deployment | Static GitHub Pages; no backend required. Keep captures out of deployment. No deployment authorised by this correction. |
