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
