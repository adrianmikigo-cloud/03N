# NATAN STUDIO handbook

A static creative workspace in the existing 03N root repository. Existing README,
skills, lockfile and symlinks remain unchanged. All 15 numbered areas are documented.

## Navigation

- [Project registry](PROJECTS.md)
- [GitHub Pages deployment](DEPLOYMENT.md)
- [Media and security](MEDIA-AND-SECURITY.md)
- [Delivery report](DELIVERY-REPORT.md)
- [Arena AI flow prompts × GitHub × skills](ARENA-FLOW-PROMPTS/README.md)
- [Reusable starters](../10-TEMPLATES/README.md)

## Run locally

```sh
python3 -m http.server 8080 --bind 0.0.0.0
```

Open the server URL. No build, npm dependencies, API account or paid service is needed.
The application uses relative assets and hash routes, including under `/03N/`.

## Public website architecture

- `index.html`: semantic shell, navigation and starter dialog.
- `assets/css/studio.css`: design tokens, layout, components and responsive rules.
- `assets/js/projects.js`: curated project registry, 15 categories and 77 skill references.
- `assets/js/app.js`: hash routing, reusable cards, filters and clipboard starter helper.
- `assets/img/mark.svg`: local vector studio favicon.

Dashboard, Websites, Animation Studio, Video Production, AI Lab, Game Studio,
Graphic Design, Software Lab (including audio), Asset Library, Portfolio and
Documentation are functional views. The GitHub links refer to the current work branch;
after merging, update `BRANCH` in `app.js` to the actual deployment branch.

## Production workflow

Brief → copy starter → create source → review → export → register → publish.
Only real projects belong in the registry. Completed status requires actual delivery.
The project list is curated source data, not a backend or automatic repository scan.
Use the repository's normal Git review process to persist edits.
