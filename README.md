# Repro (`@mdgs/repro`)

[![npm version](https://img.shields.io/npm/v/@mdgs/repro?label=npm&color=cb3837)](https://www.npmjs.com/package/@mdgs/repro)
[![downloads](https://img.shields.io/npm/dm/@mdgs/repro?label=downloads)](https://www.npmjs.com/package/@mdgs/repro)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)](https://www.npmjs.com/package/@mdgs/repro?activeTab=dependencies)
[![types: included](https://img.shields.io/badge/types-included-3178c6)](https://unpkg.com/@mdgs/repro/dist/index.d.ts)

**[Live demo](https://jmanikumaran.github.io/repro/)** · **[Try it online (StackBlitz)](#try-it-online)** · [npm](https://www.npmjs.com/package/@mdgs/repro) · [Changelog](CHANGELOG.md)

A **report designer and viewer** for the web. Admins design reports visually
(Report Header · Page Header · Group Header · Details · Group Footer · Report Footer · Page Footer), **save drafts, publish versions**,
and end users **run the published report** against live data, then **print**, download a **PDF**, or export to **Excel, Word, CSV, JSON** and more.

- **Zero dependencies**, plain ES modules, TypeScript types included, MIT licensed
- **Framework-agnostic**: ready-made recipes for React, Next.js, Angular, Vue, Svelte, plain HTML and Express (below)
- **Complete workflow:** designer → draft/publish/history store → viewer with parameters
- **Print and PDF:** a **Print** button (exact paper size) and a one-click **PDF download** in **any language** (Tamil, Hindi, Arabic, Chinese…) and with **custom fonts**, with no dependencies
- **9 export formats:** PDF, Excel `.xlsx` (real workbook), Word `.doc`, HTML, CSV, TSV, JSON, Markdown, plain text
- **DOM-free engine** (`layout`, `renderDocument`, `exportReport`) also runs in Node, workers and edge runtimes
- **Linked tables:** feed one table, or **any number of named tables** (customers, orders, lines…); link them by key fields, by a **nested list** inside each row, with aliases and **Auto-link**; see [Linked data](#linked-data-one-table-or-many)
- **Publish and save-draft events** that hand your app a ready-to-run **run package** (JSON); see [Publish event](#publish-event-and-the-run-package)
- Grouping, multi-level sorting, group/report **summaries**, a safe **formula language** (no `eval`), conditional visibility,
  page numbers, automatic pagination, number/currency/date formats
- **Paper sizes:** A3–A6, B4/B5, Letter, Legal, Tabloid, 80 mm and 58 mm receipt rolls, 4×6 in labels, and **custom sizes**
- **Customizable loading indicators**: restyle ours, render your own, or drive your own UI from events
- Templates are plain JSON: store them in your database, version them, share them across your apps

## Quick start

```bash
npm install @mdgs/repro
```

**Plain JavaScript** (any framework works the same way: create the widget when the element exists, `destroy()` it when the element goes away):

```js
import { ReproDesigner, ReproViewer } from '@mdgs/repro';

const rows = [
  { dept: 'HR', name: 'Asha', salary: 3200 },
  { dept: 'IT', name: 'Chen', salary: 4100 },
];

// 1. Design: fields from `data` show up in the field list; drag them onto the page
const designer = new ReproDesigner(document.getElementById('designer'), { data: rows });

// 2. Run: show what is on the designer's canvas, with your rows, plus Print and Export
const viewer = new ReproViewer(document.getElementById('viewer'), {
  template: designer.getTemplate(),
  data: rows,
});
```

Give each element a height (for example `height: 90vh`). To keep designs, add a `store` (browser storage, or your own API); see [Step 2](#step-2-give-templates-somewhere-to-live-backend).

**React**

```jsx
import { useEffect, useRef } from 'react';
import { ReproDesigner } from '@mdgs/repro';

export function Designer({ rows }) {
  const host = useRef(null);
  useEffect(() => {
    const designer = new ReproDesigner(host.current, { data: rows });
    return () => designer.destroy();          // no leaks on unmount
  }, []);
  return <div ref={host} style={{ height: '90vh' }} />;
}
```

**Vue 3**

```vue
<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ReproDesigner } from '@mdgs/repro';

const props = defineProps({ rows: Array });
const host = ref(null);
let designer;
onMounted(() => { designer = new ReproDesigner(host.value, { data: props.rows }); });
onBeforeUnmount(() => designer?.destroy());
</script>

<template><div ref="host" style="height: 90vh"></div></template>
```

**Angular, Svelte, Next.js, Express:** full wrappers are in the [framework recipes](#framework-recipes).

### Try it online

Nothing to install: the examples open in StackBlitz and run the published package. Repro has no framework dependency, so it has no framework version of its own to satisfy. **Minimum version** is what the recipe code needs (taken from the framework features it uses); **Tested with** is the version the online example was run on. Versions below the minimum were not tried.

| Framework | Minimum version | Tested with | Try it online |
| --- | --- | --- | --- |
| Plain JavaScript / script tag | any browser with ES modules | any modern browser | [Open in StackBlitz](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/vanilla?file=main.js) |
| React | 17 (hooks, StrictMode safe) | 18.3 | [Open in StackBlitz](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/react?file=src/App.jsx) |
| Next.js | 13.4 (App Router, client component) | 16.5 | [Open in StackBlitz](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/nextjs?file=app/Report.jsx) |
| Vue 3 | 3.2 (`<script setup>`) | 3.5 | [Open in StackBlitz](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/vue?file=src/App.vue) |
| Angular | 14 (standalone components; `@if` needs 17, use `*ngIf` before) | 22 (needs TypeScript 6.0) | [Open in StackBlitz](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/angular?file=src/app/app.component.ts) |
| Svelte | 3 (the recipe uses a `use:` action; the example uses 5) | 5.61 | [Open in StackBlitz](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/svelte?file=src/App.svelte) |
| SolidJS | 1.7 (`vite-plugin-solid` needs 1.x) | 1.9 (Solid 2 not tried) | [Open in StackBlitz](https://stackblitz.com/github/jmanikumaran/repro/tree/main/examples/online/solid?file=src/App.jsx) |

**Browsers:** the code is compiled to ES2020 (Chrome and Edge 80, Firefox 74, Safari 13.1 or newer); the runtime features it uses beyond syntax were not tested on old browsers. **Node:** 18 or newer.

**Browsers:** the code is compiled to ES2020 (Chrome and Edge 80, Firefox 74, Safari 13.1 or newer); the runtime features it uses beyond syntax were not tested on old browsers. **Node:** 18 or newer.

Or run the demo studio locally: `npx @mdgs/repro` (see below). The same demo is online at [jmanikumaran.github.io/repro](https://jmanikumaran.github.io/repro/).

## Screenshots

**Designer.** Drag fields onto the sections of the page, set grouping, sorting and paper size, and link tables on the right (shown with the `invoice` example: two linked tables, one bill per page).

![The Repro designer editing an invoice](https://cdn.jsdelivr.net/npm/@mdgs/repro/docs/images/designer-invoice.jpg)

**Linked tables.** The `sales` example joins three tables (customers, orders and lines) and groups the report by customer and then by order, with a total for each.

![The Repro designer with three linked tables](https://cdn.jsdelivr.net/npm/@mdgs/repro/docs/images/designer-sales.jpg)

**Preview and print.** Preview shows the exact page; from there you can print or download a PDF or HTML copy.

![Preview with Print, Download PDF and Download HTML](https://cdn.jsdelivr.net/npm/@mdgs/repro/docs/images/preview.jpg)

**Viewer.** End users run the published report, then print it, zoom, or export to PDF, Excel, Word, HTML, CSV, TSV, JSON, Markdown or text.

![The viewer running a published report](https://cdn.jsdelivr.net/npm/@mdgs/repro/docs/images/viewer.jpg)

## In this release (0.2.0)

- **PDF in every language:** Tamil, Hindi, Arabic, Chinese and more, the ₹ sign, and [custom fonts](#custom-fonts) with the new `fonts` option.
- **Naming:** package `@mdgs/repro`, classes `ReproDesigner` and `ReproViewer`, command `repro`, events and CSS use the `repro-` prefix (`repro-publish`, `repro-save-draft`, `repro:change`, `repro:loading`, `.repro-btn`…).
- **Linked tables:** one or many tables with any names; key links, nested-list links (`via`), aliases (`as`), left/inner joins, **Auto-link tables** in the designer (`suggestLinks` in the engine).
- **Run package + events:** `onBeforePublish`, `onPublish(record, pkg)`, `onSaveDraft(record, pkg)`, `onNew(detail)`, `onBeforeSaveDraft`, `onBeforeUnpublish`, `onUnpublish`, `onBeforeLoadVersion`, `onError`, `dialogs` and `confirmations`, with matching `repro-*` DOM events and helper methods (`requestNew`, `unpublish`, `loadVersion`, `isDirty`, `markClean`, `getRecord`, `getRunPackage`); see [Designer events at a glance](#designer-events-at-a-glance); `buildRunPackage` and `runPackage` in the engine.
- **Exports:** PDF (built in; all languages and custom fonts), Excel `.xlsx`, Word, HTML, CSV, TSV, JSON, Markdown, text; plus **Print**.
- **Performance and memory:** shared CSS classes, formatter caches, throttled drag redraw, bounded undo, preview and row caps; checked for leaks.
- **Designer:** dropdowns that list every field, easy group-field change, working resize handles (and Alt+arrows), custom paper sizes, customizable loading indicator.
- **Examples:** two samples only, `invoice` (two linked tables, one bill per page) and `sales` (three linked tables, grouped by customer and order).
- Framework samples use the `repro-designer` / `repro-viewer` selectors and `Repro…` component names.

## Contents

1. [Quick start](#quick-start) · [Try it online](#try-it-online)
1. [How the pieces fit](#how-the-pieces-fit)
2. [Install and try it in 60 seconds](#install-and-try-it-in-60-seconds)
3. [Step-by-step integration guide](#step-by-step-integration-guide)
4. [Framework recipes](#framework-recipes): [Plain HTML](#plain-html) · [React](#react) · [Next.js](#nextjs) · [Angular](#angular) · [Vue](#vue-3) · [Svelte](#svelte) · [Express backend](#express-backend)
5. [Designing a report (user guide)](#designing-a-report-user-guide)
6. [Formulas, variables and formats](#formulas-variables-and-formats)
7. [Parameters](#parameters) · [Export formats](#export-formats) · [Linked tables](#linked-data-one-table-or-many)
8. [Paper sizes](#paper-sizes)
9. [Loading indicators](#loading-indicators-bring-your-own)
10. [Template stores and the REST contract](#template-stores-and-the-rest-contract)
11. [API reference](#api-reference)
12. [Template JSON reference](#template-json-reference)
13. [Publish event and run package](#publish-event-and-the-run-package) · [Examples and multi-module apps](#examples-and-multi-module-apps)
14. [Performance](#performance-and-memory) · [Security](#security) · [Troubleshooting](#troubleshooting) · [Limitations](#known-limitations) · [Alternatives](#how-it-compares-to-whats-on-npm)

---

## How the pieces fit

```
   ADMIN                                     YOUR BACKEND                                END USER
 ┌──────────────┐  Save draft / Publish   ┌─────────────────────────┐   published only   ┌───────────────┐
 │ ReproDesigner│ ───────────────────────▶│  Template store         │ ──────────────────▶│ ReproViewer  │
 │ (drag & drop) │  History / rollback     │  (draft, versions,      │                    │ parameter form│
 └──────────────┘                          │   published) - JSON     │                    │ Run · Print   │
        ▲ sample rows                      └─────────────────────────┘                    └───────┬───────┘
        │                                                                                         │ loadData(params)
        └──────────────────────────── your data API (rows as JSON) ◀─────────────────────────────┘
```

| Piece | What it is | Who uses it |
| --- | --- | --- |
| `ReproDesigner` | Visual editor with Save draft / Publish / History | Admins, power users |
| `ReproViewer` | Parameter form + paginated preview + Print + Export menu (PDF, Excel…) | End users |
| Template store | Where templates live: draft → published versions. `HttpTemplateStore` (your API), `LocalStorageTemplateStore`, `MemoryTemplateStore`, or your own | Both |
| Engine (`layout`, `renderDocument`, `toCSV`) | Turns *template + rows* into pages, HTML, Excel, CSV, JSON… Works in Node too | Your server, jobs, emails |

A **template** is just JSON. **Data** is an array of row objects, or several named tables (a master and its items) that the template links together. That's the whole contract.

---

## Install and try it in 60 seconds

> **Early release.** This is version `0.2.0` (`0.x`): it is feature-complete and tested, but the API may still change before 1.0. Please report problems.

```bash
npm install @mdgs/repro
npx @mdgs/repro          # demo on http://127.0.0.1:5173 with 2 sample reports (add a port number, e.g. 5290, to use another port)
```

The demo has an **Admin** tab (design, save draft, publish) and a **Users** tab (run published reports with parameters).

No bundler? Import straight from a CDN:

```html
<script type="module">
  import { ReproDesigner } from 'https://unpkg.com/@mdgs/repro/dist/index.js';
</script>
```

Requirements: any modern browser (Chrome/Edge/Firefox/Safari), Node 18+ for the engine and tooling. The package is ES-modules only.
Imports: `@mdgs/repro` (everything), `@mdgs/repro/engine` (DOM-free, Node-safe),
`@mdgs/repro/examples` (sample templates), `@mdgs/repro/rest-server` (reference REST handler).

---

## Step-by-step integration guide

This is the path most products follow: **backend API → admin screen → design → publish → user screen**.

### Step 1: Install

```bash
npm install @mdgs/repro
```

### Step 2: Give templates somewhere to live (backend)

Templates are saved through a **store**. Pick one:

| Store | Use for |
| --- | --- |
| `LocalStorageTemplateStore` | Prototypes, offline tools, single-user apps. No backend needed. |
| `HttpTemplateStore({ baseUrl })` | **Production.** Talks to your API (the REST contract is [below](#template-stores-and-the-rest-contract)). |
| `MemoryTemplateStore` | Tests, SSR |
| Your own class | Implement `list/get/getVersion/saveDraft/publish/unpublish/rollback/delete` (async) on your database |

The fastest backend is the bundled handler. It implements the whole contract on top of any store object:

```js
import http from 'node:http';
import { MemoryTemplateStore } from '@mdgs/repro/engine';
import { createHandler } from '@mdgs/repro/rest-server';

const store = new MemoryTemplateStore();   // swap for a store backed by your database
http.createServer(createHandler(store, { base: '/api/report-templates' })).listen(4000);
```

A full Express backend (auth roles, published-only user API, data endpoint, server-side rendering) is in the
[Express recipe](#express-backend). **Authentication is your job**, see [Security](#security).

### Step 3: Mount the designer (admin screen)

```js
import { ReproDesigner, HttpTemplateStore } from '@mdgs/repro';

const store = new HttpTemplateStore({
  baseUrl: '/api/report-templates',
  headers: () => ({ Authorization: `Bearer ${getToken()}` }),   // or credentials: 'include' for cookies
});

const designer = new ReproDesigner(document.getElementById('designer'), {
  store,                  // enables Save draft / Publish… / History
  module: 'sales',         // free-form tag so you can list reports per product module
  data: sampleRows,       // rows used by Preview/Print inside the designer
  // fields: [{ name: 'dept', type: 'string' }, …]   optional, inferred from data[0]
  // reportId: 'abc123'                               optional, opens an existing report's draft
});
```

The container **must have a height** (e.g. `height: 80vh`); the designer fills it.

### Step 4: Design a report

In the designer (full guide: [Designing a report](#designing-a-report-user-guide)):

1. **Add fields:** click a field in the *Field explorer* (it lands in **Details**), or drag it onto any section.
2. **Add headings:** click *Text*, drop it in **Page Header**, type the column title.
3. **Group:** select nothing → right panel → *Group by* → *Add group* → pick a field. Group Header/Footer sections appear.
4. **Totals:** in the Group Footer add a *Summary* (`sum` of `salary`, scope *Current group*). In the Report Footer add one with scope *Whole report*.
5. **Calculations:** add a *Formula*, e.g. `[basic] + [allowance] - [deduction]`.
6. **Parameters:** right panel → *Report parameters* → *Add parameter* (e.g. `period`, `dept`) so users can filter.
7. **Paper:** right panel → *Paper* (A4, Receipt80, Custom…).
8. **Check:** *Preview / Print* shows the paginated result; the status bar must say *✓ Template valid*.

### Step 5: Save and publish

- **Save draft** (Ctrl+S) stores your work. Users never see drafts.
- **Publish…** (optional release note) makes the draft the next *version* users see. It is refused if a formula has errors or nothing changed.
- Both actions fire events with the report's **run package** (`onSaveDraft`, `onPublish`, `repro-save-draft`, `repro-publish`): see [Publish event](#publish-event-and-the-run-package). `onBeforePublish` can cancel a publish. The **New** button, Unpublish and "Load into editor" can be handled by your app too (your own confirm dialog, cancel, or take over): see [Designer events at a glance](#designer-events-at-a-glance).
- **History** lists every published version. *Load into editor* copies an old version into the draft so you can republish it (rollback never rewrites history); *Unpublish* hides the report.

### Step 6: Show the report to users (viewer)

```js
import { ReproViewer } from '@mdgs/repro';

const viewer = new ReproViewer(document.getElementById('report'), {
  store,                                   // same store; the viewer loads the *published* version
  reportId: 'abc123',
  loadData: async (params, template) => {  // params = the values the user typed into the parameter form
    const res = await fetch(`/api/payroll?period=${params.period}&dept=${params.dept}`);
    return res.json();                     // → array of row objects
  },
});
```

The viewer builds the parameter form from the template's *Report parameters*, calls your `loadData`, and renders the pages with
**Print**, an **Export** menu (PDF, Excel, Word, CSV, JSON…), and zoom. No store? Pass `template` and `data` directly.

### Step 7: Loading, errors, empty data

The viewer shows a spinner while loading (after 120 ms, so fast loads don't flicker), a clear message on errors and "No data…" for empty results.
Customize it in [one line](#loading-indicators-bring-your-own).

### Step 8: Print, PDF, export, server-side

- **Print** in the viewer opens the browser print dialog with the report's exact paper size (choose *Save as PDF* there for a pixel-exact PDF, including images of any type and any language).
- **Export → PDF** downloads a PDF directly, with no dialog. See [PDF details](#pdf-export).
- **Export menu** (viewer and designer): choose a format and the file downloads. See [Export formats](#export-formats).
- **Spreadsheet-style exports** (xlsx, csv, tsv, json, md, txt): columns come from the Details band (field and formula elements, left to right). Set a *Column label* per field for nicer headers.
- **Server-side HTML** (emails, archives): `renderDocument(layout(template, rows, { parameters }))` (see the [Express recipe](#express-backend)).
- **Server-side PDF:** `toPDF(template, rows, { parameters })` from `@mdgs/repro/engine` returns the bytes (`res.type('pdf').send(Buffer.from(bytes))`). For pixel-exact output, feed the HTML to headless Chromium instead (untested here), e.g. Puppeteer `page.pdf({ preferCSSPageSize: true, printBackground: true })`.

---

## Framework recipes

The wrappers below are small and share the same shape: **create in the mount hook, `destroy()` in the unmount hook, push data changes with
`setData()`**. All except plain HTML and the Express server were built and type-checked against the packed package; see the verification note at the end of this section.
The files live in [`examples/integrations/`](examples/integrations).

### Plain HTML

<details open><summary><code>examples/integrations/vanilla/index.html</code></summary>

```html
<!doctype html>
<!-- Plain HTML, no build step. After `npm publish`, the unpkg URL below works as-is.
     Working from a clone of this repo? Change the import to '../../../dist/index.js' and serve the folder. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Report designer - plain HTML</title>
<style>
  body { margin: 0; font: 14px system-ui, sans-serif; }
  .tabs { padding: 8px; background: #1e3a8a; }
  .tabs button { margin-right: 6px; }
  #designer, #viewer { height: calc(100vh - 48px); padding: 8px; box-sizing: border-box; }
  #viewer { display: none; }
</style>
</head>
<body>
<div class="tabs"><button id="t1">Design</button><button id="t2">Run</button></div>
<div id="designer"></div>
<div id="viewer"></div>

<script type="module">
  import { ReproDesigner, ReproViewer, LocalStorageTemplateStore } from 'https://unpkg.com/@mdgs/repro/dist/index.js';

  // LocalStorage store = zero backend. Swap for `new HttpTemplateStore({ baseUrl: '/api/report-templates' })` to use your API.
  const store = new LocalStorageTemplateStore({ key: 'my-reports' });
  const rows = [{ dept: 'HR', name: 'Asha', salary: 3200 }, { dept: 'HR', name: 'Ben', salary: 2800 }, { dept: 'IT', name: 'Chen', salary: 4100 }];

  const designer = new ReproDesigner(document.getElementById('designer'), {
    store, module: 'demo', data: rows,
    onPublish: (record) => { currentId = record.id; },
  });

  let currentId, viewer;
  document.getElementById('t1').onclick = () => { designerEl(true); };
  document.getElementById('t2').onclick = () => {
    if (!currentId) return alert('Publish a report first (Publish… button).');
    designerEl(false);
    viewer?.destroy();
    viewer = new ReproViewer(document.getElementById('viewer'), {
      store, reportId: currentId,
      loadData: async (params) => rows,        // call your API here
      loading: { messages: { data: 'Fetching…' } },
    });
  };
  function designerEl(show) {
    document.getElementById('designer').style.display = show ? '' : 'none';
    document.getElementById('viewer').style.display = show ? 'none' : 'block';
  }
</script>
</body>
</html>
```

</details>

### React

Works with React 17, 18, 19 and StrictMode. Notes: create the store **once** (`useMemo`), keep callbacks in a ref so the designer isn't re-created
every render, and always return `destroy()` from the effect.

<details open><summary><code>ReproDesignerPanel.tsx</code> (admin)</summary>

```tsx
// React wrapper for the admin screen (design / save draft / publish).
// Works with React 17/18/19 and StrictMode. For plain JS, just delete the type annotations.
import { useEffect, useRef } from 'react';
import { ReproDesigner, type TemplateStore, type FieldInfo, type ReportRecord } from '@mdgs/repro';

interface Props {
  store: TemplateStore;
  reportId?: string;                 // open an existing report's draft; omit to start a new one
  module?: string;                   // e.g. 'sales' - lets you filter reports per product module
  data?: object[];                   // sample rows used by Preview / Print / Export inside the designer
  fields?: FieldInfo[];              // optional; inferred from data[0] when omitted
  onPublish?: (record: ReportRecord, pkg: RunPackage) => void;
  height?: string;
}

export function ReproDesignerPanel({ store, reportId, module, data = [], fields, onPublish, height = '80vh' }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const designer = useRef<ReproDesigner | null>(null);
  // Keep callbacks fresh without re-creating the designer every render.
  const latest = useRef({ onPublish });
  latest.current = { onPublish };

  // (Re)create only when the target report changes.
  useEffect(() => {
    const d = new ReproDesigner(host.current!, {
      store, reportId, module, data, fields,
      onPublish: (rec) => latest.current.onPublish?.(rec),
    });
    designer.current = d;
    return () => { d.destroy(); designer.current = null; };   // StrictMode-safe cleanup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, reportId, module]);

  // New sample data / fields are pushed in without losing the user's edits.
  useEffect(() => { designer.current?.setData(data); }, [data]);
  useEffect(() => { if (fields) designer.current?.setFields(fields); }, [fields]);

  return <div ref={host} style={{ height }} />;
}
```

</details>

<details open><summary><code>ReproViewerPanel.tsx</code> (users, with a React-drawn loading indicator)</summary>

```tsx
// React wrapper for the end-user screen (parameters -> run -> print/export).
// Shows how to draw the loading indicator with a *React* component (loading: false + onLoadingChange).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ReproViewer, type TemplateStore, type ReportTemplate } from '@mdgs/repro';

interface Props {
  store: TemplateStore;
  reportId: string;
  loadData: (params: Record<string, unknown>, template: ReportTemplate) => Promise<object[]>;
  spinner?: ReactNode;               // your own loading UI
  onError?: (e: Error) => void;
  height?: string;
}

export function ReproViewerPanel({ store, reportId, loadData, spinner = <div className="my-spinner">Loading…</div>, onError, height = '80vh' }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ loadData, onError });
  latest.current = { loadData, onError };
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const viewer = new ReproViewer(host.current!, {
      store, reportId,
      loadData: (params, tpl) => latest.current.loadData(params, tpl),   // your API call
      loading: false,                                                     // no built-in overlay…
      onLoadingChange: (on) => setLoading(on),                            // …we draw our own below
      onError: (e) => latest.current.onError?.(e),
    });
    return () => viewer.destroy();
  }, [store, reportId]);

  return (
    <div style={{ position: 'relative', height }}>
      <div ref={host} style={{ height: '100%' }} />
      {loading && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,.7)' }}>{spinner}</div>}
    </div>
  );
}
```

</details>

<details><summary><code>App.tsx</code> (putting it together)</summary>

```tsx
// Putting it together: one store, an admin page and a user page.
import { useMemo, useState } from 'react';
import { HttpTemplateStore } from '@mdgs/repro';
import { ReproDesignerPanel } from './ReproDesignerPanel';
import { ReproViewerPanel } from './ReproViewerPanel';

const token = () => localStorage.getItem('access_token') ?? '';

export default function App() {
  // Create the store ONCE (useMemo) so child effects don't re-run on every render.
  const store = useMemo(
    () => new HttpTemplateStore({ baseUrl: '/api/report-templates', headers: () => ({ Authorization: `Bearer ${token()}` }) }),
    [],
  );
  const [mode, setMode] = useState<'admin' | 'user'>('admin');
  const [reportId, setReportId] = useState<string | undefined>();

  return (
    <>
      <nav>
        <button onClick={() => setMode('admin')}>Design</button>
        <button onClick={() => setMode('user')} disabled={!reportId}>Run</button>
      </nav>

      {mode === 'admin' ? (
        <ReproDesignerPanel
          store={store}
          reportId={reportId}
          module="sales"
          data={[{ dept: 'HR', name: 'Asha', salary: 3200 }, { dept: 'HR', name: 'Ben', salary: 2800 }]}
          onPublish={(rec) => setReportId(rec.id)}
        />
      ) : (
        <ReproViewerPanel
          store={store}
          reportId={reportId!}
          loadData={(params) => fetch(`/api/payroll?period=${encodeURIComponent(String(params.period ?? ''))}`, { headers: { Authorization: `Bearer ${token()}` } }).then((r) => r.json())}
        />
      )}
    </>
  );
}
```

</details>

### Next.js

App Router. The package is safe to **import** on the server (it touches the DOM only when you construct a designer/viewer), so no `ssr: false` is needed
as long as construction happens in `useEffect` inside a Client Component. Server-side rendering of a published report works in Route Handlers.

<details open><summary><code>ReproDesignerClient.tsx</code> (Client Component)</summary>

```tsx
'use client';
// Next.js (App Router). The designer touches the DOM, so it must live in a Client Component.
// The package itself is safe to *import* on the server (no DOM at import time); only constructing it needs a browser,
// and that happens inside useEffect, which never runs during SSR. So no `ssr: false` dynamic import is required.
import { useEffect, useMemo, useRef } from 'react';
import { ReproDesigner, HttpTemplateStore } from '@mdgs/repro';

export default function ReproDesignerClient({ reportId, module = 'sales' }: { reportId?: string; module?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const store = useMemo(() => new HttpTemplateStore({ baseUrl: '/api/report-templates', credentials: 'include' }), []);   // cookie auth

  useEffect(() => {
    const d = new ReproDesigner(host.current!, { store, reportId, module });
    return () => d.destroy();
  }, [store, reportId, module]);

  return <div ref={host} style={{ height: '85vh' }} />;
}
```

</details>

<details><summary><code>app/api/reports/[id]/render/route.ts</code> (server-side render)</summary>

```ts
// app/api/reports/[id]/render/route.ts - render a *published* report to print-ready HTML on the server.
// The DOM-free entry point ('@mdgs/repro/engine') is safe in Route Handlers and Edge/Node runtimes.
import { layout, renderDocument } from '@mdgs/repro/engine';
import { store } from '@/lib/report-store';          // your TemplateStore (e.g. a database-backed one)
import { loadRows } from '@/lib/payroll';            // your data access

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const parameters = Object.fromEntries(url.searchParams);          // ?period=2026-11&dept=HR

  const rec = await store.get(id);
  if (!rec.published) return new Response('Not published', { status: 404 });   // users only ever see published versions

  const rows = await loadRows(parameters);
  const html = renderDocument(layout(rec.published.template, rows, { parameters }), { title: rec.name });
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
```

</details>

Use it from a page: `app/reports/design/page.tsx` → `export default function Page() { return <ReproDesignerClient module="sales" /> }`.
For the viewer, reuse `ReproViewerPanel` from the React recipe in a Client Component.

### Angular

Standalone components (Angular 14+; the template syntax in `app.component.ts` uses `@if`, Angular 17+, use `*ngIf` on older versions).
**Create the widgets inside `NgZone.runOutsideAngular`**: they handle many pointer events and you don't want change detection on every mouse move.
Re-enter the zone only when emitting to your app. No `angular.json` or module changes are needed; the library injects its own CSS.

<details open><summary><code>repro-designer.component.ts</code> (admin)</summary>

```ts
// Angular (standalone components, v14+). No module or angular.json changes needed: the library injects its own CSS.
// IMPORTANT: construct it inside ngZone.runOutsideAngular - the designer handles many pointer events and you don't want
// Angular change detection firing on every mouse move. Re-enter the zone only when emitting to your app.
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ReproDesigner, type FieldInfo, type ReportRecord, type TemplateStore } from '@mdgs/repro';

@Component({
  selector: 'repro-designer',
  standalone: true,
  template: '<div #host class="host"></div>',
  styles: [':host{display:block;height:80vh}.host{height:100%}'],
})
export class ReproDesignerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;

  @Input({ required: true }) store!: TemplateStore;
  @Input() reportId?: string;
  @Input() module = '';
  @Input() data: object[] = [];
  @Input() fields?: FieldInfo[];
  @Output() published = new EventEmitter<ReportRecord>();
  @Output() draftSaved = new EventEmitter<ReportRecord>();

  private designer?: ReproDesigner;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.designer = new ReproDesigner(this.host.nativeElement, {
        store: this.store, reportId: this.reportId, module: this.module, data: this.data, fields: this.fields,
        onPublish: (rec) => this.zone.run(() => this.published.emit(rec)),
        onSaveDraft: (rec) => this.zone.run(() => this.draftSaved.emit(rec)),
      });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.designer) return;                       // first change fires before the view exists
    if (changes['data']) this.designer.setData(this.data);
    if (changes['fields'] && this.fields) this.designer.setFields(this.fields);
    if (changes['reportId'] && this.reportId) this.zone.runOutsideAngular(() => this.designer!.open(this.reportId!));
  }

  ngOnDestroy(): void { this.designer?.destroy(); }
}
```

</details>

<details open><summary><code>repro-viewer.component.ts</code> (users)</summary>

```ts
// Angular viewer for end users. `loadData` is your own function (typically HttpClient -> firstValueFrom).
// Loading is exposed as an Output so you can show an Angular Material progress bar, skeleton, etc.
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import { ReproViewer, type ReportTemplate, type TemplateStore } from '@mdgs/repro';

@Component({
  selector: 'repro-viewer',
  standalone: true,
  template: '<div #host class="host"></div>',
  styles: [':host{display:block;height:80vh}.host{height:100%}'],
})
export class ReproViewerComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLElement>;

  @Input({ required: true }) store!: TemplateStore;
  @Input({ required: true }) reportId!: string;
  @Input({ required: true }) loadData!: (params: Record<string, unknown>, template: ReportTemplate) => Promise<object[]>;
  /** false = hide the built-in overlay and use the `loadingChange` output to draw your own. */
  @Input() builtInLoading = true;
  @Output() loadingChange = new EventEmitter<boolean>();
  @Output() failed = new EventEmitter<Error>();

  private viewer?: ReproViewer;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void { this.create(); }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.viewer && (changes['reportId'] || changes['store']) && !changes['reportId']?.firstChange) { this.viewer.destroy(); this.create(); }
  }

  private create(): void {
    this.zone.runOutsideAngular(() => {
      this.viewer = new ReproViewer(this.host.nativeElement, {
        store: this.store, reportId: this.reportId,
        loadData: (params, tpl) => this.loadData(params, tpl),
        ...(this.builtInLoading ? {} : { loading: false as const }),
        onLoadingChange: (on) => this.zone.run(() => this.loadingChange.emit(on)),
        onError: (e) => this.zone.run(() => this.failed.emit(e)),
      });
    });
  }

  ngOnDestroy(): void { this.viewer?.destroy(); }
}
```

</details>

<details><summary><code>app.component.ts</code> (store service + usage)</summary>

```ts
// Putting it together in Angular. The store is provided once; the HTTP headers come from your auth service.
import { Component, inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { HttpTemplateStore, type ReportRecord, type ReportTemplate } from '@mdgs/repro';
import { ReproDesignerComponent } from './repro-designer.component';
import { ReproViewerComponent } from './repro-viewer.component';

@Injectable({ providedIn: 'root' })
export class ReportStoreService extends HttpTemplateStore {
  constructor() {
    super({ baseUrl: '/api/report-templates', headers: () => ({ Authorization: `Bearer ${localStorage.getItem('access_token') ?? ''}` }) });
  }
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ReproDesignerComponent, ReproViewerComponent],
  template: `
    <button (click)="mode = 'admin'">Design</button>
    <button (click)="mode = 'user'" [disabled]="!reportId">Run</button>

    @if (mode === 'admin') {
      <repro-designer [store]="store" [reportId]="reportId" module="sales" [data]="sample" (published)="onPublished($event)" />
    } @else {
      <repro-viewer [store]="store" [reportId]="reportId!" [loadData]="loadPayroll" />
    }
  `,
})
export class AppComponent {
  store = inject(ReportStoreService);
  private http = inject(HttpClient);

  mode: 'admin' | 'user' = 'admin';
  reportId?: string;
  sample = [{ dept: 'HR', name: 'Asha', salary: 3200 }, { dept: 'HR', name: 'Ben', salary: 2800 }];

  onPublished(rec: ReportRecord) { this.reportId = rec.id; }

  // Arrow function so `this` is bound when the viewer calls it.
  loadPayroll = (params: Record<string, unknown>, _tpl: ReportTemplate) =>
    firstValueFrom(this.http.get<object[]>('/api/payroll', { params: { period: String(params['period'] ?? '') } }));
}
```

</details>

### Vue 3

Keep the class instance **out of Vue's reactivity** (a plain `let`, not a `ref`), and pass `markRaw(store)` / `toRaw(...)` for objects that live in reactive state.

<details open><summary><code>ReproDesigner.vue</code> (admin)</summary>

```vue
<!-- Vue 3 (Composition API). Admin screen: design / save draft / publish. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import { ReproDesigner, type FieldInfo, type ReportRecord, type TemplateStore } from '@mdgs/repro';

const props = defineProps<{
  store: TemplateStore;       // pass markRaw(store) from the parent if it lives in reactive state
  reportId?: string;
  module?: string;
  data?: object[];
  fields?: FieldInfo[];
}>();
const emit = defineEmits<{ (e: 'published', rec: ReportRecord): void; (e: 'draftSaved', rec: ReportRecord): void }>();

const host = ref<HTMLElement | null>(null);
let designer: ReproDesigner | null = null;       // NOT a ref: keep the class instance out of Vue's reactivity

onMounted(() => {
  designer = new ReproDesigner(host.value!, {
    store: toRaw(props.store), reportId: props.reportId, module: props.module,
    data: toRaw(props.data) ?? [], fields: props.fields && toRaw(props.fields),
    onPublish: (rec) => emit('published', rec),
    onSaveDraft: (rec) => emit('draftSaved', rec),
  });
});

watch(() => props.data, (d) => designer?.setData(toRaw(d) ?? []));
watch(() => props.fields, (f) => f && designer?.setFields(toRaw(f)));
watch(() => props.reportId, (id) => { if (id) designer?.open(id); });

onBeforeUnmount(() => { designer?.destroy(); designer = null; });
</script>

<template>
  <div ref="host" class="repro-host" />
</template>

<style scoped>
.repro-host { height: 80vh; }
</style>
```

</details>

<details open><summary><code>ReproViewer.vue</code> (users, with a Vue-drawn progress bar)</summary>

```vue
<!-- Vue 3 viewer for end users. Draws its own loading bar from onLoadingChange (loading: false). -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import { ReproViewer, type ReportTemplate, type TemplateStore } from '@mdgs/repro';

const props = defineProps<{
  store: TemplateStore;
  reportId: string;
  loadData: (params: Record<string, unknown>, template: ReportTemplate) => Promise<object[]>;
}>();
const emit = defineEmits<{ (e: 'error', err: Error): void }>();

const host = ref<HTMLElement | null>(null);
const loading = ref(false);
let viewer: ReproViewer | null = null;

function create() {
  viewer?.destroy();
  viewer = new ReproViewer(host.value!, {
    store: toRaw(props.store), reportId: props.reportId,
    loadData: (p, t) => props.loadData(p, t),
    loading: false,                                  // our own indicator below
    onLoadingChange: (on) => { loading.value = on; },
    onError: (e) => emit('error', e),
  });
}
onMounted(create);
watch(() => props.reportId, create);
onBeforeUnmount(() => { viewer?.destroy(); viewer = null; });
</script>

<template>
  <div class="wrap">
    <div v-if="loading" class="bar" role="progressbar" aria-label="Loading report" />
    <div ref="host" class="host" />
  </div>
</template>

<style scoped>
.wrap { position: relative; height: 80vh; }
.host { height: 100%; }
.bar { position: absolute; left: 0; right: 0; top: 0; height: 3px; z-index: 5; background: linear-gradient(90deg, #2563eb 30%, transparent 30%) 0 0 / 200% 100%; animation: slide 1s linear infinite; }
@keyframes slide { to { background-position: -200% 0; } }
</style>
```

</details>

### Svelte

Written with a `use:` action, which has the same shape in Svelte 3, 4 and 5.

<details open><summary><code>ReproDesigner.svelte</code> (admin)</summary>

```svelte
<!-- Svelte 3/4/5 admin screen. Uses a `use:` action, which has the same shape in every Svelte version. -->
<script>
  import { ReproDesigner } from '@mdgs/repro';

  export let store;
  export let reportId = undefined;
  export let module = '';
  export let data = [];
  export let fields = undefined;
  export let onPublish = () => {};

  // Action: runs on mount, `update` runs when the argument changes, `destroy` on unmount.
  function designerAction(node, opts) {
    let current = opts;
    const d = new ReproDesigner(node, {
      store: opts.store, reportId: opts.reportId, module: opts.module, data: opts.data, fields: opts.fields,
      onPublish: (rec) => current.onPublish(rec),
    });
    return {
      update(next) {
        if (next.data !== current.data) d.setData(next.data);
        if (next.fields && next.fields !== current.fields) d.setFields(next.fields);
        if (next.reportId && next.reportId !== current.reportId) d.open(next.reportId);
        current = next;
      },
      destroy() { d.destroy(); },
    };
  }
</script>

<div class="host" use:designerAction={{ store, reportId, module, data, fields, onPublish }}></div>

<style>
  .host { height: 80vh; }
</style>
```

</details>

<details open><summary><code>ReproViewer.svelte</code> (users)</summary>

```svelte
<!-- Svelte 3/4/5 viewer for end users, with a Svelte-drawn loading state. -->
<script>
  import { ReproViewer } from '@mdgs/repro';

  export let store;
  export let reportId;
  export let loadData;               // (params, template) => Promise<rows>
  export let onError = () => {};

  let loading = false;

  function viewerAction(node, opts) {
    let v = create(opts);
    function create(o) {
      return new ReproViewer(node, {
        store: o.store, reportId: o.reportId,
        loadData: (p, t) => o.loadData(p, t),
        loading: false,                          // draw our own below
        onLoadingChange: (on) => { loading = on; },
        onError: (e) => o.onError(e),
      });
    }
    return {
      update(next) { if (next.reportId !== opts.reportId) { v.destroy(); v = create(next); } opts = next; },
      destroy() { v.destroy(); },
    };
  }
</script>

<div class="wrap">
  {#if loading}<div class="bar" role="progressbar" aria-label="Loading report"></div>{/if}
  <div class="host" use:viewerAction={{ store, reportId, loadData, onError }}></div>
</div>

<style>
  .wrap { position: relative; height: 80vh; }
  .host { height: 100%; }
  .bar { position: absolute; left: 0; right: 0; top: 0; height: 3px; z-index: 5; background: #2563eb; animation: pulse 1s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: .3; } }
</style>
```

</details>

### Express backend

Template API for admins (draft/publish/history), a **published-only** read API for users, your data endpoint, and server-side rendering.

<details open><summary><code>examples/integrations/express/server.mjs</code></summary>

```js
// Express backend: template API for admins, published-report API for users, and server-side rendering.
//   npm i express @mdgs/repro
//   node server.mjs
import express from 'express';
import { MemoryTemplateStore, layout, renderDocument } from '@mdgs/repro/engine';
import { createHandler } from '@mdgs/repro/rest-server';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// 1. THE STORE. MemoryTemplateStore is for demos; in production implement the same async methods
//    (list, get, getVersion, saveDraft, publish, unpublish, rollback, delete) on top of your database.
const store = new MemoryTemplateStore();

// 2. AUTH - replace with your real middleware (JWT/session). Roles decide who may design/publish.
const USERS = { 'admin-token': { name: 'Ada', role: 'admin' }, 'user-token': { name: 'Uma', role: 'user' } };
function authenticate(req, res, next) {
  const token = (req.get('authorization') || '').replace(/^Bearer /, '');
  req.user = USERS[token];
  return req.user ? next() : res.status(401).json({ error: 'Unauthorized' });
}
const adminOnly = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Admins only' }));

// 3. ADMIN API - the full template contract used by HttpTemplateStore (draft, publish, history…).
//    createHandler is a plain (req, res) handler. Two rules when mounting it in Express:
//      - it reads the request body itself, so do NOT put express.json() in front of this route
//      - it matches on the full path, so restore req.url (Express strips the mount path)
const templateApi = createHandler(store, { base: '/api/report-templates' });
app.use('/api/report-templates', authenticate, adminOnly, (req, res) => { req.url = req.originalUrl; templateApi(req, res); });

// 4. USER API - read-only, published versions only.
app.get('/api/reports', authenticate, async (req, res) => res.json(await store.list({ status: 'published', module: req.query.module })));

app.get('/api/reports/:id', authenticate, async (req, res) => {
  try {
    const rec = await store.get(req.params.id);
    if (!rec.published) return res.status(404).json({ error: 'Not published' });
    res.json({ id: rec.id, name: rec.name, version: rec.published.version, template: rec.published.template });   // never the draft
  } catch { res.status(404).json({ error: 'Not found' }); }
});

// 5. YOUR DATA ENDPOINT - filter by the parameters the template declared (paramDefs).
const PAYROLL = [
  { dept: 'HR', name: 'Asha', salary: 3200 }, { dept: 'HR', name: 'Ben', salary: 2800 }, { dept: 'IT', name: 'Chen', salary: 4100 },
];
app.get('/api/payroll', authenticate, (req, res) => res.json(PAYROLL.filter((r) => !req.query.dept || req.query.dept === 'All' || r.dept === req.query.dept)));

// 6. SERVER-SIDE RENDERING - print-ready HTML for a published report (email it, archive it, or feed a PDF engine).
app.get('/api/reports/:id/render', authenticate, async (req, res) => {
  try {
    const rec = await store.get(req.params.id);
    if (!rec.published) return res.status(404).send('Not published');
    const parameters = { ...req.query };
    const rows = PAYROLL.filter((r) => !parameters.dept || parameters.dept === 'All' || r.dept === parameters.dept);
    res.type('html').send(renderDocument(layout(rec.published.template, rows, { parameters }), { title: rec.name }));
  } catch { res.status(404).send('Not found'); }
});

// PDF (optional, needs `npm i puppeteer`): feed the same HTML to headless Chromium.
//   const page = await (await puppeteer.launch()).newPage();
//   await page.setContent(html);
//   const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });   // honours the report's paper size

app.listen(PORT, '127.0.0.1', () => console.log(`API on http://127.0.0.1:${PORT}`));
export { app, store };
```

</details>

Two rules when mounting `createHandler` in Express: don't put `express.json()` in front of it (it reads the body itself), and restore `req.url = req.originalUrl` (Express strips the mount path).

### Status of the recipes

React, Vue, Svelte and Angular were built or type-checked against the package. Express was run against a live server. Next.js and plain HTML follow the same pattern but have not been built here. The built-in PDF output was parsed with PyMuPDF, pypdf and pdftotext; it has not been opened in Acrobat or sent to a printer, and the Puppeteer snippet is untested. Run `npm pack` and install the tarball to try the same setup.

---

## Designing a report (user guide)

### The screen

- **Left:** *Insert* tools and the *Field explorer* (fields come from `fields`, or from the keys of `data[0]`).
- **Center:** the page, made of stacked **sections** (bands). Each band has a label bar; drag its bottom edge to resize it.
- **Right:** *properties* of the selection. Select nothing to edit report settings (name, paper, margins, grouping, sorting, parameters).
- **Top:** report name, New / Open… / Save draft / Publish… / History / Export JSON, undo/redo, zoom, **Export…** menu, **Preview / Print**.
- **Bottom:** element and row counts, and template validation (`✓ Template valid` or `⚠ N problems`, click for details).

### Sections (bands)

| Section | Printed | Typical content |
| --- | --- | --- |
| Report Header | once, at the start | Title, company, filters used (`{{$period}}`) |
| Page Header | top of every page | Column headings |
| Group Header | before each group | Group name (`dept`), optionally *New page* |
| **Details** | once per row | The data fields |
| Group Footer | after each group | Subtotals (`sum`, `avg`, `count`) |
| Report Footer | once, at the end | Grand totals |
| Page Footer | bottom of every page | `Page {{page}} of {{pages}}`, print date |

A section with height **0** is hidden. A section can have a *Visible if* expression. Group Headers can start a new page. A group header is kept
with its first detail row (never stranded at the bottom of a page).

### Elements

| Tool | What it prints | Key properties |
| --- | --- | --- |
| **Text** | Static text; `{{expr}}` and `{{expr \| format}}` are evaluated | Text, font, alignment |
| **Field** | A value from the row (`dept`, `employee.name`) | Field, Format, *Column label* (export header) |
| **Formula** | Result of an expression | Formula, Format |
| **Summary** | `sum / avg / count / min / max / distinctcount` of a field | Function, Field, *Scope* (current group or whole report), Format |
| **Line** | Horizontal or vertical rule | Color, thickness, style |
| **Box** | Rectangle (backgrounds, borders, cards) | Fill, border, radius |
| **Image** | Logo or photo from a URL, data URI, or a field holding a URL | URL / Field / Upload (≤ 1 MB) |
| **Page N of M**, **Print date** | Ready-made text elements | |

Every element also has position/size (X, Y, W, H), *Section* (move it to another band), text style (font, size, B/I/U, alignment, vertical alignment,
color, wrap), fill & border (background, border width/color, radius, padding) and *Visible if*.

**Choosing a field:** every *Field*, *Summary*, *Image*, group and sort box is a dropdown that lists **all** fields of your data (nested values appear as `employee.name`). Pick *Type a custom path…* for anything not in the list.

### Working with elements

| Action | How |
| --- | --- |
| Add | Click a tool, or drag it onto a section |
| Add a data field | Click it in the Field explorer, or drag it onto any section |
| Move | Drag (drop onto another section to move it there); arrow keys nudge 1 px, **Shift+arrow** 10 px |
| Resize | Select the element, then drag the **right edge** (width), the **bottom edge** (height) or the **corner** (both). Or type **W** and **H** in the properties panel, or press **Alt+arrows** (Shift = 10 px). Drag the bottom edge of a **section** to change its height |
| Select several | Shift+click; then use *Align* (left/right/top/bottom) and *Same W / Same H* |
| Copy / paste / duplicate | Ctrl+C, Ctrl+V, Ctrl+D |
| Delete | Delete / Backspace |
| Undo / redo | Ctrl+Z, Ctrl+Y (or Ctrl+Shift+Z) |
| Save draft | Ctrl+S |
| Close preview / history | Esc |
| Zoom | − / + in the toolbar |

### Grouping and sorting

Select nothing, then in the right panel:

- **Group by:** add one or more fields (multi-level). Each adds a Group Header and Group Footer. Groups sort ascending (A→Z) or descending (Z→A).
- **Sort by:** extra sort keys applied after the group keys.

Changing a group's field also updates its Group Header and Footer (a field element or `{{field}}` text that showed the old field now shows the new one). You don't need to pre-sort or pre-group your data; the engine does it.

### Conditional output

*Visible if* works on elements and sections, e.g. `[balance] > 0`, `$dept != "All"`. Highlight a row with a formula, a `Visible if`, and two stacked
elements, or hide a note when a total is zero.

### Exporting and sharing templates

*Export JSON* downloads the template; *Open…* loads one. Templates are the same JSON the store keeps (see the [reference](#template-json-reference)).

---

## Formulas, variables and formats

**Syntax:** `[Field Name]` (brackets allow spaces) or `field`, `$param`, numbers, `"strings"`, `+ - * / %`, `&` (concatenate),
`== = != <> < <= > >=`, `&& || !`, `condition ? a : b`, parentheses. Dividing by zero gives a blank, not an error.

| Function | Meaning |
| --- | --- |
| `if(c, a, b)` · `iif` · `coalesce(a, b, …)` · `isnull(v)` | logic |
| `round(n, d)` · `abs` · `floor` · `ceil` · `min2(a, b)` · `max2(a, b)` | numbers |
| `upper` · `lower` · `trim` · `len` · `left(s, n)` · `right(s, n)` · `concat(…)` · `str` · `num` | text |
| `year` · `month` · `day` · `today()` · `now()` · `datediff(a, b)` (days) · `format(v, "number:2")` | dates and formatting |
| `sum avg count min max distinctcount (expr)` | aggregate over the **current group** (in Details: the group's rows) |
| `rsum ravg rcount rmin rmax (expr)` | aggregate over the **whole report** |

Examples: `[basic] + [allowance] - [deduction]` · `([qty] * [price]) / rsum([qty] * [price])` (share of total) ·
`if([score] >= 60, "Pass", "Fail")` · `"Out of balance by " & format(abs(rsum([debit]) - rsum([credit])), "number:2")`.

**Text interpolation:** in a *Text* element, `{{expr}}` or `{{expr | format}}`, e.g. `Page {{page}} of {{pages}}`,
`{{dept}}: {{count(code)}} staff`, `Printed {{today | date:dd MMM yyyy}}`.

**Built-in variables:** `page`, `pages`, `rownum` (row number, in Details), `rowcount`, `today`, `now`, and `$param` for report parameters.

**Formats:** `number:2` · `integer` · `currency:USD` / `currency:INR` / `currency:EUR:0` · `percent:1` (0.25 → 25.0%) ·
`date` · `date:dd MMM yyyy` (tokens `yyyy yy MMMM MMM MM M dd d HH mm ss`) · `datetime` · `upper` · `lower`.
Numbers and currency use the viewer/designer `locale` option (default `en-US`).

Formulas run in a purpose-built interpreter, never `eval`. Errors show as `#ERR`, are listed in the status bar, and block publishing.

---

## Export formats

The **Export…** menu in the viewer (and the designer, using its sample data) offers:

| Format | Output | Notes |
| --- | --- | --- |
| `pdf` | PDF document | One PDF page per report page, exact paper size, all languages and custom fonts. See [PDF details](#pdf-export). |
| `xlsx` | Excel workbook | Real .xlsx, numbers stay numbers, bold frozen header row, auto column widths. Text is stored as text, so `=cmd()` is never run as a formula. |
| `doc` | Word document | The paginated report as HTML with a `.doc` extension: Word opens it, layout is approximate |
| `html` | Formatted report | Standalone, print-ready, exact paper size |
| `csv` · `tsv` | Delimited text | Formula-injection guard (`'` prefix on text starting with `= + - @`) |
| `json` | Array of objects | Keyed by column label, types preserved |
| `md` | Markdown table | Values formatted like the report |
| `txt` | Fixed-width text | Numbers right-aligned |

The tabular formats export the **Details rows** (one column per field/formula
element), not the grouped layout; use `html`/`doc`/Print when you need group headers, footers and totals.

```js
new ReproViewer(el, { store, reportId, loadData,
  exportFormats: ['xlsx', 'csv', 'html'],              // choose what users see ([] hides the menu)
  onExport: (format, { ext }) => audit.log('export', format) });

viewer.exportAs('xlsx');                               // trigger a download from your own button
const { data, mime, ext } = viewer.exportData('json'); // or just get the bytes/text (e.g. upload or email)
```

Server side: `exportReport(format, template, rows, { parameters })` from `@mdgs/repro/engine`.

---

### PDF export

`Export → PDF` (or `viewer.exportAs('pdf')`, or `toPDF(...)`) writes the PDF itself: **no dependency, no print dialog, no headless browser**. It uses the report's paper size.

**All languages and custom fonts.** Tamil, Hindi, Telugu, Malayalam, Arabic, Chinese, ₹ and anything else the browser can show appear correctly in the PDF, with proper letter shaping. No setup is needed: fonts installed on the computer and web fonts of your page are used.

How text is written:

| Text | In the PDF |
| --- | --- |
| Western European text in the standard fonts | real vector text: sharp at any zoom, selectable and searchable |
| Other scripts, ₹, or a [registered custom font](#custom-fonts) | drawn by the browser and placed as a sharp (288 dpi) image of the text; **not selectable or searchable** |

Image text makes larger files than vector text: about 3 KB for each *different* short value (repeated values are stored once), so 2,000 different Tamil names give a PDF of about 6 MB. If you need selectable text in any script, use **Print → Save as PDF**.

| | Export → PDF (built-in) | Print → Save as PDF (browser) |
| --- | --- | --- |
| Needs a dialog | no | yes |
| Fonts and languages | all (see above) | all |
| Selectable text | Western European text only | all |
| Images | JPEG data URIs only (other types and remote URLs are skipped) | all |
| Corners / dashes | square corners; solid, dashed, dotted lines | rounded corners |

#### Custom fonts

Register your font once. It then works in the designer (and appears in its **Font** list), preview, print, HTML export and PDF.

```js
import { ReproDesigner, ReproViewer, registerFonts } from '@mdgs/repro';

const fonts = [
  { family: 'Company Sans', src: '/fonts/company-regular.woff2' },
  { family: 'Company Sans', src: '/fonts/company-bold.woff2', weight: 700 },
  { family: 'Tamil Serif', src: '/fonts/NotoSerifTamil.ttf' },          // .ttf .otf .woff .woff2, or an ArrayBuffer
];

new ReproDesigner(el, { fonts });          // or: await registerFonts(fonts) once at start-up
new ReproViewer(el2, { fonts, template, data });
```

In a template, use the family name: `style: { fontFamily: '"Company Sans", sans-serif' }`. Family names may use letters, digits, spaces, `-` and `_`. A font on another domain must allow it (CORS). Fonts are embedded into exported HTML, so check that your font licence allows that.

For Tamil, Hindi and similar scripts you do not have to register anything, but registering a font (for example a Noto font) makes the output look the same on every computer.

#### PDF on a server (Node)

Node has no canvas of its own, so non-Latin text prints as `?` there unless you supply one, for example from the `canvas` or `@napi-rs/canvas` package (register the fonts with that library too):

```js
import { createCanvas } from '@napi-rs/canvas';
import { toPDF, createCanvasRasterizer } from '@mdgs/repro/engine';

const bytes = toPDF(template, rows, { rasterizer: createCanvasRasterizer(createCanvas) });
```

The server setup was not tested with these libraries; the browser output was.

---

## Parameters

Parameters are inputs the user fills in before running a report.

1. **Declare** them in the designer (*Report parameters*): name (letters/digits/underscore), label, type (`text`, `number`, `date`, `select`), default, and for `select` a comma-separated options string.
2. **Use** them: `$period` in formulas, `{{$company}}` in text, `Visible if: $dept != "All"`.
3. **Filter data** with them in your `loadData(params, template)`. The engine does not filter rows for you; your API does.

```js
new ReproViewer(el, { store, reportId, parameters: { company: 'Acme' },     // preset / override values
  loadData: (p) => api.payroll({ period: p.period, dept: p.dept }) });
```

Number parameters arrive as numbers (or `null` if empty); dates as `YYYY-MM-DD` strings.

---

## Linked data: one table, or many

Reports are not always "a bill and its items". The data can be **one table, or any number of tables with any names** (customers, orders, lines, products, patients, visits…), and the template says how they relate. Nothing is hard-coded to a master and an item list.

```js
const data = {
  customers: [{ id: 1, name: 'Acme' }, …],
  orders:    [{ id: 101, customerId: 1, date: '2026-11-02' }, …],
  lines:     [{ orderId: 101, product: 'Eggs', qty: 40, price: 5.5 }, …],
};
new ReproViewer(el, { store, reportId, loadData: async () => data });   // or designer.setData(data)
```

A plain array still works exactly as before (one table, nothing to link).

**In the designer:** select nothing → right panel → **Data sources**.

1. **Auto-link tables** reads your sample data and proposes the links (an `id` that appears as `customerId` or `orderId` in another table). Check them and change anything you like.
2. Or **+ Add link** by hand: pick the table on each side and the key field on each side. **Inner** keeps only rows with a match; **Left** also keeps rows without one.
3. **Master** is the table the report starts from (default: where the first link starts).
4. Fields appear as **`customers.name`**, **`lines.price`**. Drag them in like any field. In formulas: `[lines.qty] * [lines.price]`.

**Or in the template JSON:**

```jsonc
"sources": {
  "primary": "customers",
  "links": [
    { "from": "customers", "to": "orders", "fromKey": "id", "toKey": "customerId", "join": "inner" },
    { "from": "orders",    "to": "lines",  "fromKey": "id", "toKey": "orderId",    "join": "inner" }
  ]
}
```

### Link types

| Link | Use it when | Fields |
| --- | --- | --- |
| **Match by key** | the child rows are in another table | `from`, `to`, `fromKey`, `toKey` (comma-separated for several keys) |
| **Nested list** | the child rows are inside each parent row (`bill.items[]`), so there is only one input | `from`, `via: "items"`, `to` (the name you give the list) |
| **Alias** (`as`) | the same table is needed twice, or you want a shorter name | add `as: "manager"` to any link (an employee table joined to itself, a country used for both ship-from and ship-to) |

```jsonc
// one array input whose rows contain a list: [{ billNo, customer, items: [{ item, qty, price }] }]
"sources": { "primary": "bill", "links": [{ "from": "bill", "to": "line", "via": "items", "join": "inner" }] }
// fields: bill.customer, line.item, line.qty
```

### How the rows are built

- The report's rows are the **joined rows**: one per match, carrying the fields of every linked table. **Details** prints the deepest table; **group** by a parent field (`customers.name`, then `orders.id`) so Group Headers print the parent part and Group Footers print totals such as `sum([lines.qty] * [lines.price])`. The built-in **Invoice** (two tables) and **Sales** (three tables) examples do this.
- **Names:** `customers.name` always works. A plain `name` works too when it is unique; if two tables share a field name (an `id`), the plain name means the **later** table's value, so qualify it.
- **Chains and trees:** each link starts from the master or a table linked earlier; every table (or alias) can appear once, so use `as` to repeat one.
- Table names are free text, except they may not contain `. [ ] { } |`. Keys compare loosely (`1` matches `"1"`); an empty key never matches.

The same works on the server and for every export:

```js
import { layout, resolveData, exportReport, suggestLinks } from '@mdgs/repro/engine';
const template = { ...myTemplate, sources: suggestLinks(data) };   // or write the links yourself
const result = layout(template, data);
const rows   = resolveData(template, data);
const xlsx   = exportReport('xlsx', template, data);
```

### Limits worth knowing

- **Two child tables under one parent** (say a bill with both *items* and *payments*) multiply rows: every item pairs with every payment, so totals double-count. Put one of them in a **nested list**, pre-total it in your data, or make a second report.
- Equality joins only (no `>` or range joins). The join runs in memory and refuses results above 1,000,000 rows.
- Auto-link is a helper, not a guarantee: it needs unique key values and matching names. A message names any problem (for example *Table "lines" was not supplied (supplied: customers, orders)*), in the designer's status bar and as the viewer's error.

---

## Paper sizes

Choose the paper in the designer (nothing selected → *Paper*) or in the template: `page: { size, orientation, margins }`.

| Preset | Size | | Preset | Size |
| --- | --- | --- | --- | --- |
| `A3` `A4` `A5` `A6` | ISO A | | `Receipt80` | 80 × 200 mm thermal roll |
| `B4` `B5` | ISO B | | `Receipt58` | 58 × 200 mm thermal roll |
| `Letter` `Legal` `Tabloid` | US | | `Label4x6` | 4 × 6 in shipping label |

**Custom:** `page: { size: 'Custom', width: 80, height: 120 }` in **millimetres** (30–1500; orientation is ignored).
Printing sets a matching CSS `@page` size, so *Save as PDF* uses the right paper. One size per report; elements are not rescaled when you switch size.
With `Receipt*` / `Label4x6` the designer also sets 8 px margins.

---

## Loading indicators (bring your own)

Both `ReproViewer` and `ReproDesigner` (for store operations: open, save, publish, history) report loading, and you decide how it looks.
Pick whichever fits your app, or combine them:

```js
// 1. Built-in spinner, just re-worded or re-timed
new ReproViewer(el, { store, reportId, loading: { delay: 200, messages: { data: 'Fetching payroll…' } } });

// 2. Your own indicator inside our overlay: return a DOM node (or a string)
new ReproViewer(el, { store, reportId, loading: {
  render: ({ phase, message }) => myBrandedSpinner(message),   // phase: 'template' | 'data' | 'render'
} });

// 3. Your own UI anywhere: turn the overlay off and react to events (global top bar, skeleton screen, button state…)
new ReproViewer(el, { store, reportId, loading: false,
  onLoadingChange: (isLoading, phase) => topProgressBar.toggle(isLoading) });
// or listen for the DOM event:  el.addEventListener('repro-v:loading', (e) => e.detail.loading)   (designer: 'repro:loading')
```

- **Phases:** viewer `template` → `data` (your `loadData`) → `render` (layout + page paint); designer `open`, `save`, `publish`, `history`.
  Phases hand over to each other, so you get **one** `true` and **one** `false` per run, not a flicker between phases.
- **No flicker:** the overlay appears only if loading lasts longer than `delay` (default 120 ms) and stays at least `minDuration` (default 250 ms).
  `onLoadingChange` and the DOM event fire immediately, so you can apply your own timing.
- **State and accessibility:** `viewer.loading` / `designer.loading` are booleans; the root gets `aria-busy` and the overlay is `role="status"`.
- **Restyle the built-in one with CSS variables:** `--repro-spinner-color`, `--repro-spinner-track`, `--repro-spinner-size`, `--repro-loading-bg`, `--repro-loading-ink`.
  The classes are `.repro-loading` (overlay) and `.repro-spinner`.
- `render` returns a node or text, never HTML, so nothing is injected via `innerHTML`. If your `render` throws, the built-in spinner is used and the error is logged.
- In the designer the overlay also blocks clicks while a save or publish is in flight, and a second *Publish* while one is running is ignored.
- The React, Vue, Svelte and Angular recipes above all draw their own indicator using option 3.

---

## Template stores and the REST contract

All stores implement the same async interface, so the designer and viewer don't care where templates live:

```ts
list({ module?, status? })                         // → [{ id, name, module, status, version, hasUnpublishedChanges, … }]
get(id)                                            // → { id, name, module, draft:{template,updatedAt}, published:{version,template,publishedAt,note}|null, versions:[{version,publishedAt,note}] }
getVersion(id, version)                            // → { version, template, publishedAt, note }
saveDraft(id | null, { name, module, template })   // creates when id is null
publish(id, { note })                              // draft → next version; refused if invalid or unchanged
unpublish(id)
rollback(id, version)                              // copies an old version into the draft (publish to release it)
delete(id)
```

Errors are `StoreError` with a `code`: `not_found`, `invalid` (formula problems), `no_changes`, `too_large` (> 5 MB), `storage`.

REST contract expected by `HttpTemplateStore` (errors: non-2xx with `{ "error": "...", "code": "..." }`):

| Method and path | Body | Returns |
| --- | --- | --- |
| `GET /?module=&status=` | | `[summary]` |
| `POST /` | `{ name, module, template }` | new record (draft) |
| `GET /:id` | | record: `draft`, `published`, `versions[]` |
| `PUT /:id/draft` | `{ name, module, template }` | record |
| `GET /:id/versions/:n` | | `{ version, template, publishedAt, note }` |
| `POST /:id/publish` | `{ note }` | record |
| `POST /:id/unpublish` | | record |
| `POST /:id/rollback` | `{ version }` | record (draft replaced) |
| `DELETE /:id` | | `204` |

`createHandler(store, { base, allowOrigin })` from `@mdgs/repro/rest-server` implements this, mapping error codes to `404 / 409 / 413 / 422`.
For a database-backed store, subclass or reimplement `MemoryTemplateStore`'s methods; keep records shaped as above.

**Authorization lives on your server.** The browser can't enforce who may edit or publish. See [Security](#security).

---

## API reference

### `new ReproDesigner(container, options)`

| Option | Type | Meaning |
| --- | --- | --- |
| `template` | template | Initial template (ignored when `store` + `reportId` load one) |
| `data` | `object[]` or `{ table: object[] }` | Sample rows for Preview / Print / Export, or named tables for [linked sources](#linked-data-one-table-or-many) |
| `fields` | `{name,label?,type?}[]` | Field explorer; inferred from `data[0]` when omitted |
| `parameters` | object | Parameter values for preview |
| `locale` | string | Number/currency formatting locale (default `en-US`) |
| `zoom` | number | Initial zoom (default 1) |
| `fonts` | `{ family, src, weight?, style? }[]` | [Custom fonts](#custom-fonts) (designer and viewer) |
| `previewRows` | number | Rows used by Preview (default 2000), keeps the designer responsive |
| `store` | `TemplateStore` | Enables **Save draft / Publish… / History** |
| `reportId` | string | Open an existing report's draft from `store` |
| `module` | string | Tag stored with the report |
| `exportFormats` · `onExport(format, result)` | | Formats in the Export menu (default all, `[]` hides it); callback after a download |
| `onChange(template)` | fn | Fires on every edit (also a `repro:change` DOM event, `detail.template`) |
| `onSave(template)` | fn | Save button / Ctrl+S **when there is no store** (downloads JSON if omitted) |
| `onBeforeSaveDraft(pkg, record)` · `onBeforePublish(pkg, record)` | fn | Before saving a draft / publishing: inspect the run package, fill `pkg.meta`, or return `false` to cancel (may be `async`) |
| `onBeforeUnpublish(record)` · `onBeforeLoadVersion({ record, version, dirty })` | fn | Before Unpublish / "Load into editor"; return `false` to cancel |
| `onNew(detail)` | fn | The New button. When set (or a `repro-new` listener calls `preventDefault()`) the built-in confirm is skipped; call `detail.newReport()` to start a blank report |
| `onSaveDraft(record, pkg)` · `onPublish(record, pkg)` · `onUnpublish(record)` | fn | After a successful save / publish / unpublish, with the [run package](#publish-event-and-the-run-package). Also DOM events `repro-save-draft`, `repro-publish`, `repro-unpublish` |
| `onError(error, action)` | fn | A store call or action failed (`save-draft`, `publish`, `open`, `history`, `unpublish`, `load-version`) |
| `dialogs` | `{ confirm, prompt, alert }` | Your own dialogs instead of the browser's; each may return a Promise ([details](#confirm-dialogs-the-built-in-ones-yours-or-none)) |
| `confirmations` | boolean | `false` = no built-in confirmations, your hooks decide (default `true`) |
| `loading` · `onLoadingChange(isLoading, phase)` | | [Loading customization](#loading-indicators-bring-your-own) |

Methods: `getTemplate()` · `setTemplate(t)` · `setData(rows)` · `setFields(fields)` · `setParameters(p)` · `layout()` · `toHTML()` · `toCSV()` · `exportData(format)` · `exportAs(format)` ·
`validate()` · `preview()` · `undo()` · `redo()` · `destroy()`; with a store: `open(id)` · `requestNew()` · `newReport(template?, module?)` · `saveDraft()` · `publish()` · `unpublish()` · `loadVersion(n)` · `showHistory()` · `isDirty()` · `markClean()` · `getReportId()` · `getRecord()` · `getRunPackage(meta?)` · `ready` (promise). See [Designer events at a glance](#designer-events-at-a-glance).
Properties: `loading`.

### `new ReproViewer(container, options)`

| Option | Type | Meaning |
| --- | --- | --- |
| `template` | template | A template to show, **or** |
| `store` + `reportId` | | Load the published version (`draft: true` loads the draft) |
| `loadData(params, template)` | fn → rows, or `{ table: rows }` | Fetch rows (sync or async); an object of named tables is joined by the template's links. Or pass static `data` |
| `parameters` | object | Initial/override parameter values |
| `maxRows` | number | Refuse to preview more rows than this (default 25000; `Infinity` = no limit). Export still works |
| `autoRun` | boolean | Run on load (default `true`); `false` waits for the Run button |
| `locale` · `title` · `showToolbar` | | `showToolbar: false` hides the whole top bar (including the parameter form) |
| `exportFormats` · `onExport(format, result)` | | Formats in the Export menu (default all, `[]` hides it); callback after a download |
| `onRun(result)` · `onError(err)` | fn | |
| `loading` · `onLoadingChange(isLoading, phase)` | | [Loading customization](#loading-indicators-bring-your-own) |

Methods: `run(overrides?)` → layout result · `setTemplate(t)` · `getParameters()` · `setParameters(p)` · `print()` · `toHTML()` · `toCSV()` · `exportData(format)` · `exportAs(format)` · `setZoom(n | 'fit')` · `destroy()`.
Properties: `loading`, `ready`.

### Engine (`@mdgs/repro/engine`, no DOM needed)

| Function | Purpose |
| --- | --- |
| `layout(template, rows, { parameters, locale, now })` | → `{ pages, pageCount, rowCount, errors, page }` with positioned items |
| `renderDocument(result, { title })` · `renderPages(result)` | print-ready HTML (full document / page sections) |
| `exportReport(format, template, rows, opts)` | Any format → `{ data, mime, ext, label }` (`data` is a `Uint8Array` for xlsx) |
| `toXLSX` · `toCSV` · `toTSV` · `toJSON` · `toMarkdown` · `toText` · `toDoc` | Individual exporters; opts `{ formatted, locale, parameters, sheetName }` |
| `toTable(template, rows, opts)` | `{ headers, rows }` behind every tabular export (build your own format) |
| `validateTemplate(template)` | `[{ where, message }]` formula/summary problems |
| `resolveData(template, data)` | Join named tables as `template.sources` says → flat rows (arrays pass through) |
| `suggestLinks(data)` | Work out the links between tables from the data → a ready `sources` object |
| `normalizeSources` · `validateSources` · `sourceNames` · `activeSources` · `primaryName` · `keyFields` | helpers for linked tables |
| `buildRunPackage(record or template, meta?)` · `runPackage(pkg, data, { format?, parameters? })` | The [run package](#publish-event-and-the-run-package): build one, or run one anywhere |
| `normalizeTemplate(t)` · `blankTemplate(name)` · `defaultParameters(t)` | helpers |
| `pageDims(page)` · `mmToPx` · `pxToMm` · `PAGE_SIZES` · `CUSTOM_SIZE` | paper math |
| `compile(expr)` · `evaluate(expr, ctx)` · `formatValue(v, fmt, locale)` · `formatDate(d, pattern)` | formula and format engines |
| `builders.{text,field,formula,summary,line,box,image,imageField}` | build templates in code |
| `MemoryTemplateStore` · `LocalStorageTemplateStore` · `HttpTemplateStore` · `StoreError` | stores |

Server-side example:

```js
import { layout, renderDocument, toCSV, exportReport } from '@mdgs/repro/engine';
const result = layout(template, rows, { parameters: { company: 'Acme' } });
const html = renderDocument(result, { title: 'Payroll' });
const csv  = toCSV(template, rows);
const { data, mime, ext } = exportReport('xlsx', template, rows);   // Uint8Array; res.type(mime).send(Buffer.from(data))
```

Build a template in code:

```js
import { builders as b, blankTemplate } from '@mdgs/repro/engine';
const t = blankTemplate('Employees');
t.groups = [{ field: 'dept' }];
t.sections.groupHeader = [{ height: 24, elements: [b.field(0, 2, 300, 18, 'dept', '', { bold: true })] }];
t.sections.detail.elements = [b.field(0, 1, 200, 18, 'name'), b.field(200, 1, 100, 18, 'salary', 'currency:USD', { align: 'right' })];
t.sections.groupFooter = [{ height: 24, elements: [b.summary(200, 2, 100, 18, 'sum', 'salary', 'currency:USD', { bold: true, align: 'right' })] }];
```

TypeScript: all types ship with the package (`ReportTemplate`, `TemplateStore`, `ReportRecord`, `ViewerOptions`, `DesignerOptions`, `LoadingOptions`, `ReportData`, `DataSources`, `SourceLink`, `RunPackage`, …).

---

## Template JSON reference

```jsonc
{
  "version": 1,
  "name": "Payroll Register",
  "page": { "size": "A4", "orientation": "portrait", "margins": { "top": 30, "right": 30, "bottom": 30, "left": 30 } },
  // custom paper: "page": { "size": "Custom", "width": 80, "height": 200, "margins": { … } }   (millimetres)
  "groups": [{ "field": "dept", "sort": "asc" }],            // multi-level; each adds a groupHeader + groupFooter
  "sorts":  [{ "field": "name", "dir": "asc" }],
  "parameters": {},                                           // fixed parameter values
  "sources": { "primary": "bills", "links": [{ "from": "bills", "to": "items", "fromKey": "billNo", "toKey": "billNo", "join": "inner" }] },   // optional: linked tables. A link is { from, to, fromKey, toKey } or { from, to, via: "listField" }; add "as" to rename; join: inner | left
  "paramDefs": [{ "name": "period", "label": "Period", "type": "text", "default": "Nov 2026" }],   // text | number | date | select (+ "options": "a,b,c")
  "sections": {
    "reportHeader": { "height": 56, "elements": [ /* … */ ] },
    "pageHeader":   { "height": 26, "elements": [] },
    "groupHeader":  [{ "height": 24, "newPageBefore": false, "elements": [] }],   // one per group
    "detail":       { "height": 20, "visible": "[qty] > 0", "elements": [] },
    "groupFooter":  [{ "height": 30, "elements": [] }],
    "reportFooter": { "height": 40, "elements": [] },
    "pageFooter":   { "height": 26, "elements": [] }
  }
}
```

Elements (positions are px relative to the section; sections are laid out inside the page margins):

```jsonc
{ "id": "e1", "type": "text",    "x": 0, "y": 0, "w": 200, "h": 20, "text": "Total {{sum(salary) | currency:USD}}", "style": { "bold": true } }
{ "id": "e2", "type": "field",   "x": 0, "y": 0, "w": 120, "h": 18, "field": "employee.name", "format": "", "label": "Employee" }
{ "id": "e3", "type": "formula", "x": 0, "y": 0, "w": 100, "h": 18, "expr": "[basic] + [allowance]", "format": "number:2" }
{ "id": "e4", "type": "summary", "x": 0, "y": 0, "w": 100, "h": 18, "func": "sum", "field": "basic", "scope": "group", "format": "number:2" }
{ "id": "e5", "type": "line",    "x": 0, "y": 0, "w": 734, "h": 0, "style": { "lineWidth": 1, "color": "#000000" } }
{ "id": "e6", "type": "box",     "x": 0, "y": 0, "w": 150, "h": 60, "style": { "background": "#f1f5f9", "borderWidth": 1 } }
{ "id": "e7", "type": "image",   "x": 0, "y": 0, "w": 80, "h": 60, "src": "https://…/logo.png" }   // or "field": "photoUrl"
```

Optional on any element: `"visible": "<expression>"`. Style keys: `fontFamily fontSize bold italic underline color background align valign borderWidth borderColor borderStyle radius padding wrap lineWidth lineStyle`.
Image sources are limited to `http(s)`, relative paths and `data:image/png|jpeg|gif|webp|svg+xml;base64`.

---

## Publish event and the run package

When a report is published (or a draft is saved), the designer gives you a **run package**: everything needed to run that report, as plain JSON. Use it to store the report in your own system, build a scheduler, convert it, or add your own settings.

```js
new ReproDesigner(el, {
  store,
  // before publishing: inspect the package, fill pkg.meta, or return false to cancel
  onBeforePublish: async (pkg, record) => { if (!(await myApi.canPublish(pkg.report.name))) return false; },
  // after publishing
  onPublish: (record, pkg) => myApi.saveRunnable(pkg),
});
// the same things as bubbling DOM events, handy in any framework:
el.addEventListener('repro-publish', (e) => console.log(e.detail.record, e.detail.package));
el.addEventListener('repro-save-draft', (e) => console.log(e.detail.record, e.detail.package));  // also fires on Save draft
// the New button, unsaved-changes questions and more: see "Designer events at a glance" below
```

### Designer events at a glance

Every action the user takes in the designer gives your app a chance to react. There are two kinds:

- **Before** hooks run first and can **cancel** the action: return `false` from the option, or call `e.preventDefault()` in the DOM event.
- **After** events tell you the action is done, with the record and the run package.

| Action | Option (before) | DOM event (before, cancelable) | Option (after) | DOM event (after) |
| --- | --- | --- | --- | --- |
| **New** button | `onNew(detail)` (takes over) | `repro-new` (call `preventDefault()` to take over) | none | none |
| **Save draft** / Ctrl+S | `onBeforeSaveDraft(pkg, record)` | `repro-before-save-draft` | `onSaveDraft(record, pkg)` | `repro-save-draft` |
| **Publish…** | `onBeforePublish(pkg, record)` | `repro-before-publish` | `onPublish(record, pkg)` | `repro-publish` |
| **Unpublish** (History) | `onBeforeUnpublish(record)` | `repro-before-unpublish` | `onUnpublish(record)` | `repro-unpublish` |
| **Load into editor** (History) | `onBeforeLoadVersion({ record, version, dirty })` | `repro-before-load-version` | none | `repro:change` |
| any failure | | | `onError(error, action)` | none |

`detail` of the DOM events: `{ record, package }` for save draft, publish and unpublish (unpublish has only `record`); `{ record, package, dirty, reportId, module, newReport }` for New; `{ record, version, dirty }` for load version. All the events bubble from the designer's root element, so one listener on a parent works.

#### Confirm dialogs: the built-in ones, yours, or none

The designer asks before anything that can lose work: **New** ("Discard the current report?"), **Unpublish**, **Load into editor** with unsaved edits, and **Publish** when the report has problems. Publish also asks for a release note. You choose how that looks:

| You want | Do this |
| --- | --- |
| The browser's own dialogs | nothing (default) |
| Your own dialogs (a modal in your UI kit) | `dialogs: { confirm, prompt, alert }`; each may return a Promise |
| No built-in confirmations at all, you ask in your hooks | `confirmations: false` |

`confirm(message, { action })` returns `true` to go on or `false` to stay where you are. `action` is one of `new`, `unpublish`, `load-version`, `publish`. `prompt(message, default, { action })` returns the text, or `null` to cancel. `alert(message, { action })` shows a notice (`open-file`, `image`, `problems`, `print`).

#### Example: New with your own confirm dialog

If the user confirms, a blank report starts; otherwise they stay on the same report with nothing lost.

```js
const designer = new ReproDesigner(el, {
  store,
  onNew: async ({ dirty, newReport }) => {
    if (dirty) {
      const ok = await myModal.confirm('You have unsaved changes. Discard them and start a new report?');
      if (!ok) return;                 // stay on this report
    }
    newReport();                       // or newReport(myTemplate, 'sales') to start from a template
  },
});
```

The same with a DOM event (any framework):

```js
el.addEventListener('repro-new', async (e) => {
  e.preventDefault();                  // skip the built-in confirm
  const { dirty, newReport } = e.detail;
  if (!dirty || await myModal.confirm('Discard unsaved changes?')) newReport();
});
```

Save first, then start the new report:

```js
onNew: async ({ dirty, newReport }) => {
  if (dirty) {
    const choice = await myModal.choose('Unsaved changes', ['Save and continue', 'Discard', 'Cancel']);
    if (choice === 'Cancel') return;
    if (choice === 'Save and continue') await designer.saveDraft();
  }
  newReport();
},
```

#### Example: replace every built-in dialog with your own

```js
new ReproDesigner(el, {
  store,
  dialogs: {
    confirm: (message, { action }) => myModal.confirm(message),                       // New, Unpublish, Load version, Publish with problems
    prompt: (message, def, { action }) => myModal.ask(message, def),                  // the release note when publishing (null = cancel)
    alert: (message, { action }) => myToast.error(message),                           // bad template file, image too big, print blocked
  },
});
```

#### Example: you ask in your own hooks (no built-in confirmations)

```js
new ReproDesigner(el, {
  store,
  confirmations: false,                                  // the designer never asks by itself
  onNew: async ({ dirty, newReport }) => { if (!dirty || await ask('Discard changes?')) newReport(); },
  onBeforeUnpublish: async (record) => await ask(`Unpublish "${record.name}"? Users lose access.`),   // false cancels
  onBeforeLoadVersion: async ({ version, dirty }) => !dirty || await ask(`Replace your edits with v${version}?`),
});
```

#### Example: control Save draft and Publish

```js
new ReproDesigner(el, {
  store,
  // Save draft: refuse when the user may not edit this module
  onBeforeSaveDraft: async (pkg, record) => {
    if (!(await api.canEdit(pkg.report.module))) { myToast.error('You cannot edit this report.'); return false; }
  },
  // Publish: add your own settings, change the release note, or cancel
  onBeforePublish: async (pkg, record) => {
    if (!(await ask(`Publish "${pkg.report.name}" as v${pkg.report.version}?`))) return false;   // stay on the page
    pkg.meta.tenantId = tenantId;                         // travels with the run package
    pkg.report.note = pkg.report.note || 'Published from admin';   // the note stored with this version
  },
  onPublish: (record, pkg) => api.put(`/reports/${pkg.report.id}`, pkg),     // store it in your backend
  onUnpublish: (record) => api.delete(`/reports/${record.id}/live`),
  onError: (error, action) => myToast.error(`${action} failed: ${error.message}`),
});
```

Throwing inside a before hook also stops the action, and the message is shown in the designer.

#### Example: the same through DOM events

```js
el.addEventListener('repro-before-save-draft', (e) => { if (!allowed) e.preventDefault(); });   // cancel
el.addEventListener('repro-before-publish',    (e) => { if (!ready)   e.preventDefault(); });   // cancel
el.addEventListener('repro-before-unpublish',  (e) => { e.preventDefault(); askThenUnpublish(); });
el.addEventListener('repro-save-draft', (e) => api.saveDraft(e.detail.package));
el.addEventListener('repro-publish',    (e) => api.publish(e.detail.package));
el.addEventListener('repro-unpublish',  (e) => api.unpublish(e.detail.record.id));
```

Note: a DOM listener cannot wait for an answer, so to ask a question first use the option hooks (they may be `async`) or `confirmations: false` with your own calls to the methods below.

#### Methods for your own buttons and flows

| Method | Does |
| --- | --- |
| `requestNew()` | The same as clicking **New**: runs `onNew` / `repro-new`, or the built-in confirm |
| `newReport(template?, module?)` | Starts a blank (or the given) report right now, no questions |
| `saveDraft()` | Saves the draft (runs the save-draft hooks); resolves with the record |
| `publish()` | Publish flow (asks for a note, runs the publish hooks) |
| `unpublish()` | Unpublish flow; resolves `true` when it was unpublished |
| `loadVersion(version)` | Copies an older version into the editor; resolves `true` when it was loaded |
| `showHistory()` | Opens the version history |
| `open(reportId)` | Loads a stored report's draft |
| `isDirty()` | `true` while there are unsaved edits |
| `markClean()` | Marks the current state as saved (after you stored it yourself) |
| `getReportId()` · `getRecord()` | The id and the stored record (`null` until the first save) |
| `getRunPackage(meta?)` | The [run package](#publish-event-and-the-run-package) of what is on screen now, unsaved edits included |
| `getTemplate()` · `setTemplate(t)` | Read or replace the template |

Example: your own toolbar next to the designer.

```html
<button id="new">New</button> <button id="save">Save</button> <button id="pub">Publish</button>
```

```js
document.getElementById('new').onclick  = () => designer.requestNew();      // hooks and dialogs apply
document.getElementById('save').onclick = () => designer.saveDraft();
document.getElementById('pub').onclick  = () => designer.publish();

// warn when the user closes the tab with unsaved edits
window.addEventListener('beforeunload', (e) => { if (designer.isDirty()) e.preventDefault(); });

// store a snapshot in your own backend, then tell the designer it is saved
async function backup() {
  await api.put('/reports/backup', designer.getRunPackage({ by: userId }));
  designer.markClean();
}
```

What is inside `pkg`:

| Field | Meaning |
| --- | --- |
| `format`, `formatVersion` | `"repro-report-run"`, `1` |
| `report` | `id`, `name`, `module`, `version`, `publishedAt`, `note` |
| `template` | the full, normalised template (pages, sections, groups, `sources` links) |
| `page` | page settings plus the size in pixels |
| `parameters` | `defs` (what to ask the user) and `defaults` |
| `data` | what to feed the report: `kind` (`rows` or `tables`), `requiredInput` (table names your API must return), `tables`, `links` |
| `exports` | export formats available |
| `meta` | free space for your own settings |

Run a package anywhere (no browser needed):

```js
import { runPackage, buildRunPackage } from '@mdgs/repro/engine';
const result = runPackage(pkg, data);                                  // pages, items, errors
const pdf    = runPackage(pkg, data, { format: 'pdf', parameters: { dept: 'Sales' } });  // { data, mime, ext }
const pkg2   = buildRunPackage(record, { tenant: 'acme' });            // build one yourself from a store record
```

---

## Examples and multi-module apps

The same package serves every product. Each product supplies **rows** and keeps **templates** in the shared store, tagged with `module`.

Runnable examples with sample data are in [`examples/templates.js`](examples/templates.js):
`import { examples } from '@mdgs/repro/examples'` gives `invoice` (two linked tables, one bill per page) and `sales` (three linked tables: customers, orders and lines, grouped by customer and order).

**Multi-tenant or multi-module apps:** tag reports with `module` (and keep the tenant on the server), list with `store.list({ module: 'sales', status: 'published' })`,
and scope every query by the signed-in tenant in your API.

---

## Performance and memory

Designing and previewing are built not to hang, and the widgets don't leak when you mount and unmount them (create in a mount hook, `destroy()` in the unmount hook; the framework recipes do this).

### Benchmark: huge data

Measured with Node 24 on Windows 11 (Intel Core i7-11800H, 16 threads, 32 GB RAM), single run each, so expect some variation. The report is a 7-column register (6 fields and a formula per row), grouped by department with group and report totals, about 50 rows per page. Each figure is the time for the DOM-free engine to produce that output from rows already in memory. Run it yourself with the script in [Run the benchmark](#run-the-benchmark).

| Rows | Pages | Layout | HTML render | CSV | XLSX | PDF | HTML size | Peak heap |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1,000 | 21 | 44 ms | 8 ms | 10 ms | 13 ms | 56 ms | 0.5 MB | 10 MB |
| 10,000 | 201 | 0.3 s | 70 ms | 0.1 s | 0.2 s | 0.7 s | 5.4 MB | 65 MB |
| 50,000 | 1,001 | 0.7 s | 0.2 s | 0.3 s | 0.5 s | 2.3 s | 27 MB | 143 MB |
| 100,000 | 2,001 | 2.1 s | 0.4 s | 1.0 s | 1.0 s | 4.7 s | 54 MB | 235 MB |
| 250,000 | 5,001 | 5.1 s | 1.2 s | 2.0 s | 3.7 s | 15.6 s | 136 MB | 467 MB |
| 500,000 | 10,001 | 11.0 s | 2.7 s | 3.7 s | 6.0 s | 31.5 s | 272 MB | 1.2 GB |

Linked tables (customers, orders and lines joined by key, see [Linked data](#linked-data-one-table-or-many)):

| Customers / orders / lines | Joined rows | Join time |
| ---: | ---: | ---: |
| 1,000 / 3,000 / 9,000 | 9,000 | 17 ms |
| 10,000 / 30,000 / 90,000 | 90,000 | 0.13 s |
| 50,000 / 150,000 / 450,000 | 450,000 | 0.8 s |

How to read this:

- Time grows roughly in line with the row count; nothing in the engine is quadratic.
- **PDF is the slowest format** because every page is laid out and encoded. If you only need the data, CSV and XLSX are several times faster.
- Memory is mostly the laid-out pages and the output string, so the peak is a few times the size of the output. The 500,000-row run needed about 1.2 GB of heap: run very large exports on the server with a raised `--max-old-space-size`, not in a browser tab.
- These numbers are for the engine in Node. In a browser, the on-screen preview of 50,000 rows or more is limited by how fast the browser can draw the HTML, which is why the viewer stops at `maxRows` (below).
- Results depend on the template: more cells per row, formulas and more groups take longer.

#### Run the benchmark

Save as `bench.mjs` in your project and run `node --expose-gc bench.mjs`:

```js
import { layout, renderDocument, exportReport, blankTemplate, builders as b } from '@mdgs/repro/engine';

const t = blankTemplate('Register');
t.groups = [{ field: 'dept', sort: 'asc' }];
t.sections.groupHeader = [{ height: 22, elements: [b.field(0, 0, 200, 20, 'dept', '', { bold: true })] }];
t.sections.detail = { height: 20, elements: [
  b.field(0, 0, 60, 18, 'code'), b.field(60, 0, 120, 18, 'name'), b.field(180, 0, 100, 18, 'designation'),
  b.field(280, 0, 70, 18, 'basic', 'number:2'), b.field(350, 0, 70, 18, 'allowance', 'number:2'),
  b.field(420, 0, 70, 18, 'deduction', 'number:2'), b.formula(490, 0, 80, 18, '[basic] + [allowance] - [deduction]', 'number:2') ] };
t.sections.groupFooter = [{ height: 22, elements: [b.summary(280, 0, 70, 18, 'sum', 'basic', 'number:2')] }];
t.sections.reportFooter = { height: 22, elements: [b.summary(280, 0, 70, 18, 'sum', 'basic', 'number:2', {}, 'report')] };

const rows = (n) => Array.from({ length: n }, (_, i) => ({ code: 'E' + i, name: 'N' + i, dept: 'D' + (i % 8), designation: 'R', basic: 3000 + i, allowance: 500, deduction: 200 }));
const time = (f) => { const s = performance.now(); const r = f(); return [Math.round(performance.now() - s), r]; };

for (const n of [10000, 100000, 500000]) {
  const data = rows(n);
  const [layoutMs, result] = time(() => layout(t, data, {}));
  const [htmlMs] = time(() => renderDocument(result, {}));
  const [csvMs] = time(() => exportReport('csv', t, data, {}));
  const [xlsxMs] = time(() => exportReport('xlsx', t, data, {}));
  const [pdfMs] = time(() => exportReport('pdf', t, data, {}));
  console.log(n, { pages: result.pages.length, layoutMs, htmlMs, csvMs, xlsxMs, pdfMs });
}
```

What keeps the UI responsive:

- **Designer preview** lays out only the first `previewRows` sample rows (default **2,000**) and says so in the preview. Design with a sample, not your whole database. (`designer.layout()` / `toHTML()` always use all rows.)
- **Viewer** refuses to build an on-screen preview above `maxRows` (default **25,000**; `Infinity` disables it) and shows "N rows is too many to preview… use Export". Export (Excel, CSV, PDF…) still works on the loaded rows. It also yields to the browser before laying out so the loading indicator can paint.
- **Dragging** in the designer moves the existing nodes and redraws at most once per frame; with 600 elements a drag burst costs about 50 ms. Pointer listeners are removed on pointer-up, pointer-cancel and `destroy()`, and the undo history is capped at 100 steps.
- **Rendered HTML** shares one CSS class per distinct style instead of repeating inline styles (4x smaller, so the preview iframe loads faster).

Layout, sorting and rendering run on the main thread. For on-screen use, load fewer rows (filter in your API, which is the recommended design anyway). For very large exports (hundreds of thousands of rows) run the DOM-free engine on the server or in a Web Worker; the [benchmark](#benchmark-huge-data) shows what to expect. Inputs of 500,000 rows work.

What was checked: heap stays flat across hundreds of mount/unmount cycles of the designer and viewer (including previews and exports) in Chromium, and across 150 engine and store iterations in Node with forced garbage collection (about 0.3 MB of noise). The test suite fails if layout of 10,000 rows becomes slow or the HTML grows past ~900 bytes per row. A browser's own memory for a very large iframe preview is outside the library's control.

---

## Security

- **Your API is the real gate.** The browser UI can't enforce who may edit or publish. On the server: authenticate every request, allow *design/publish* only for admins,
  let ordinary users read **published** versions only (the [Express recipe](#express-backend) does exactly this), and scope reports by tenant.
  The bundled reference server has no authentication by design.
- Formulas run in a purpose-built interpreter: no `eval`/`Function`, prototype keys are blocked, function lookup is allow-listed.
- Rendered HTML escapes all data; template styles are validated; image URLs are limited to safe schemes; the preview iframe is sandboxed (no scripts).
- CSV/TSV export prefixes text cells starting with `= + - @` to neutralise spreadsheet formula injection.
- Stores validate and cap template size (5 MB).
- **CSP:** the library injects `<style>` elements and renders reports with inline styles inside an `iframe srcdoc`, so your policy needs `style-src 'unsafe-inline'`.
- Still treat templates as code-adjacent: only trusted users should edit them, and validate on the server.

---

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Designer/viewer is invisible or tiny | The container needs a height (`height: 80vh`). |
| Field explorer is empty | Pass `fields`, or `data` with at least one row (fields are inferred from `data[0]`). |
| A field prints blank | The name doesn't match a key in the row. Names are **case-sensitive**; nested values use dotted paths (`employee.name`). |
| Numbers don't format / sum | Values must be numbers, not strings like `"3,200"`. |
| `#ERR` in output, `⚠ N problems` in the status bar | A formula has an error; click the status bar for the location. Publishing is refused until fixed. |
| *Table "x" was not supplied* | The template links a table your data does not contain. Return an object with every table in `data.requiredInput` (see the [run package](#publish-event-and-the-run-package)), or fix the link in **Data sources**. |
| Totals are doubled with linked tables | Two child tables under one parent multiply rows. Use a nested list, pre-total one table, or split the report (see [Linked data](#limits-worth-knowing)). |
| A total is wrong | Check the summary **scope** (*Current group* vs *Whole report*) and `sum()` vs `rsum()` in formulas. |
| Text is cut off | Rows have a fixed height; make the element taller or the text shorter. |
| *Cannot publish: …* | Fix the listed formula problems, or you haven't changed anything since the last publish (*Nothing to publish*). |
| Backgrounds missing when printing | Enable **Background graphics** in the print dialog. |
| PDF shows `?` | It was made without a canvas (plain Node): pass a `rasterizer`, see [PDF details](#pdf-export). |
| PDF is missing an image | The built-in PDF writer embeds JPEG data-URI images only. Use Print → Save as PDF for other types. |
| Print / PDF uses the wrong paper | Chrome and Edge honour the report's paper size; Firefox/Safari may need the paper chosen in the dialog. |
| Excel/CSV lacks the group totals | Tabular exports contain the Details rows only. Use *HTML*, *Word* or *Print* / *PDF* for the grouped layout with totals. |
| Print button does nothing | The page is inside a sandboxed iframe that blocks printing: use *HTML* download, or allow `allow-modals`. |
| `HttpTemplateStore` fails with CORS | Serve the API from the same origin, or send CORS headers and use `credentials`/`headers`. |
| Very large reports are slow | `layout()` runs on the main thread (see [Performance](#performance-and-memory)). Filter in your API, raise `maxRows` knowingly, or run the DOM-free engine in a Web Worker or on the server. |
| "N rows is too many to preview" | The viewer's `maxRows` guard (default 25,000). Narrow the parameters, use Export, or raise `maxRows`. |
| Designer preview says "first 2,000 of N rows" | `previewRows` caps designer preview; totals in that preview cover only those rows. |
| Two admins overwrote each other | There is no edit locking: the last *Save draft* wins. |
| React StrictMode creates two designers | Return `destroy()` from the effect (the recipe does); don't create instances during render. |

---

## Known limitations

- Fixed-height sections: text does not auto-grow a row (long text is clipped), so size elements accordingly.
- In the built-in PDF export, non-Latin and custom-font text is placed as images (not selectable), and only JPEG images are embedded (see [PDF details](#pdf-export)). Word export is HTML-in-.doc (not .docx); Excel export is a flat Details sheet (no grouping or styling beyond the header).
- No charts, cross-tabs or sub-reports yet; one paper size per report. Linked tables join on equality keys only and in memory (1,000,000 joined rows at most).
- Stores have no optimistic locking (last save wins).
- Parameters are plain inputs (no dependent/cascading lists); data filtering is done in your `loadData`.
- The designer is mouse/keyboard driven; touch-screen editing is untested.

## How it compares to what's on npm

Checked on npm in Nov 2026:

| Package | License | Notes |
| --- | --- | --- |
| Stimulsoft, DevExpress Reporting, ActiveReports (MESCIUS), Telerik, Bold Reports, Wyn | Commercial | Full-featured designers; paid licences |
| `pdfme` (`@pdfme/ui`) | MIT | Fixed-layout PDF template designer: no bands, grouping or summaries |
| `jsreport` | LGPL | Server-side, HTML/Handlebars templating; not a visual designer |
| `report-studio`, `ddreport-designer`, `@xihan-report/designer`, `angular-my-report` | MIT | Smaller projects, some tied to one framework |

This package aims at the gap: a **free, dependency-free, framework-neutral** designer with grouping, summaries, a publish workflow and a viewer.

---

## License

MIT © Manikumaran Jaganathan
