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
