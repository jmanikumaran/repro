# Online examples

Small projects that install `@mdgs/repro` from npm and show the designer and viewer. Open one in StackBlitz (nothing to install on your machine), or run it locally.

| Example | Version tested | Open in StackBlitz | Run locally |
| --- | --- | --- | --- |
| Plain JavaScript | any modern browser | [Open](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/vanilla?file=main.js) | `cd vanilla && npm install && npm run dev` |
| React | 18.3 | [Open](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/react?file=src/App.jsx) | `cd react && npm install && npm run dev` |
| Next.js | 16.5 | [Open](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/nextjs?file=app/Report.jsx) | `cd nextjs && npm install && npm run dev` |
| Vue 3 | 3.5 | [Open](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/vue?file=src/App.vue) | `cd vue && npm install && npm run dev` |
| Angular | 22 (needs TypeScript 6.0) | [Open](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/angular?file=src/app/app.component.ts) | `cd angular && npm install && npm run dev` |
| Svelte | 5.61 | [Open](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/svelte?file=src/App.svelte) | `cd svelte && npm install && npm run dev` |
| SolidJS | 1.9 | [Open](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/solid?file=src/App.jsx) | `cd solid && npm install && npm run dev` |

Each example has a **Design** tab (the visual designer with the invoice sample) and a **Run** tab (the viewer running whatever you designed). Replace `sample.data` with rows from your own API.

Angular and Svelte recipes, a Next.js client component and an Express backend are in [`../integrations`](../integrations) and in the main README.
