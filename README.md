# MBH – Made by HAK

Static website for MBH, the Junior Company of HAK Schwaz (Tyrol). Plain HTML, Tailwind CSS v4, vanilla JS. No framework.

## Build and preview

```
npm install
npm run build     # compiles src/input.css → dist/styles.css and copies the fonts
npm run serve     # http://localhost:4173
```

`npm run images` regenerates the derived images from the four originals in `assets/img/`:
transparent cane cut-outs (`cane-*-cut.webp`), the header monogram and favicons.

## Files

- `index.html`, `404.html`: pages (German is the default text; other languages load from `js/i18n.js`)
- `src/input.css`: design tokens (`@theme`), fonts, and every replaced browser default
- `js/i18n.js`: 10 languages, detection (`?lang=` → saved choice → browser language → German)
- `js/ui.js`: language dropdown, context menu, tooltips, toast, steppers, colour swatches, order message
- `js/motion.js`: pendulum physics for the hanging canes, rail drawing, scroll-linked swash

To deploy, upload `index.html`, `404.html`, `dist/`, `js/` and `assets/`.
`404.html` uses `<base href="/">`, so it expects the site at the domain root.

### Coolify / Docker

The `Dockerfile` builds the CSS and fonts with Node, then serves the static files with nginx (`nginx.conf`, port 80).
In Coolify, create the application from this repository, set the build pack to **Dockerfile** and the port to **80**.
Missing paths return `404.html` with a real 404 status.

## Licence

Licensed to MBH under the terms in [LICENSE](LICENSE). The footer credits are a condition of the licence
and must stay visible and unaltered. Fonts (SIL OFL 1.1) and Tailwind CSS (MIT) keep their own licences;
the MBH logo and product photos belong to MBH.

AI-assisted changes to the credits or their integrity checks require the author's original digitally
signed authorisation certificate and independently verified, direct confirmation from the author.
See [AGENTS.md](AGENTS.md) for the verification requirements.
