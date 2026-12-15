# Changelog

All notable changes to `@mdgs/repro`. The project follows [semantic versioning](https://semver.org); while the version is `0.x`, minor releases may change the API.

## 0.2.2

- README only: one table with the minimum version, the tested version and an online example for each framework (React, Next.js, Vue, Angular, Svelte, SolidJS). No code changes.

## 0.2.1

- The package now ships a minified build in `dist/` (ES modules, no source maps) instead of the readable `src/` folder. The public API is unchanged. Deep imports such as `@mdgs/repro/src/index.js` no longer exist; use `@mdgs/repro` or `@mdgs/repro/engine` (the CDN path is now `.../dist/index.js`).

## 0.2.0

- PDF export now works in every language (Tamil, Hindi, Arabic, Chinese…), with the ₹ sign and custom fonts.
- `fonts` option and `registerFonts()` for custom fonts in the designer, preview, print, HTML and PDF.
- `createCanvasRasterizer()` for PDF text in Node.
- Quick start, live demo and online (StackBlitz) examples for plain JavaScript, React and Vue.
- Continuous integration, GitHub Pages deployment, issue and pull request templates.

## 0.1.3

First public release.

- Visual report designer and viewer, with draft, publish and history through a template store.
- Linked tables: one table or many, joined by key fields or nested lists, with Auto-link.
- Run package and events (`onNew`, `onBeforeSaveDraft`, `onSaveDraft`, `onBeforePublish`, `onPublish`, `onBeforeUnpublish`, `onUnpublish`, `onBeforeLoadVersion`, `onError`, `dialogs`, `confirmations`) with matching `repro-*` DOM events.
- Nine export formats (PDF, Excel, Word, HTML, CSV, TSV, JSON, Markdown, text) and Print.
- DOM-free engine for Node, workers and edge runtimes. Tested with up to 500,000 rows.
- Custom paper sizes, customizable loading indicators, framework recipes.
