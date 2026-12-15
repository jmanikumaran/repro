// Reference REST backend for HttpTemplateStore, using only node:http and an in-memory store.
//   node examples/rest-server.mjs [port]      ->  http://127.0.0.1:4000/api/report-templates
//
// IMPORTANT: this has NO authentication and keeps data in memory. It exists to show the contract.
// In production, put your own auth in front, check who may design/publish, and persist in your database
// (implement the same methods as MemoryTemplateStore against SQL/Mongo/etc. and reuse createHandler()).
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { MemoryTemplateStore } from '../dist/engine.js';

const BASE = '/api/report-templates';
const MAX_BODY = 6 * 1024 * 1024;

export function createHandler(store, { allowOrigin, base = BASE } = {}) {
  const send = (res, status, body) => {
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
    if (allowOrigin) Object.assign(headers, { 'Access-Control-Allow-Origin': allowOrigin, 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS' });
    res.writeHead(status, headers);
    res.end(status === 204 ? undefined : JSON.stringify(body));
  };
  const readJson = (req) => new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(new Error('Body too large'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(Object.assign(new Error('Invalid JSON'), { status: 400 })); } });
    req.on('error', reject);
  });
  const STATUS = { not_found: 404, invalid: 422, no_changes: 409, too_large: 413 };

  return async (req, res) => {
    try {
      if (req.method === 'OPTIONS') return send(res, 204);
      const url = new URL(req.url, 'http://x');
      if (!url.pathname.startsWith(base)) return send(res, 404, { error: 'Not found' });
      const parts = url.pathname.slice(base.length).split('/').filter(Boolean).map(decodeURIComponent);
      const [id, sub, arg] = parts;
      const m = req.method;
      if (!id) {
        if (m === 'GET') return send(res, 200, await store.list({ module: url.searchParams.get('module') || undefined, status: url.searchParams.get('status') || undefined }));
        if (m === 'POST') return send(res, 201, await store.saveDraft(null, await readJson(req)));
      } else if (!sub) {
        if (m === 'GET') return send(res, 200, await store.get(id));
        if (m === 'DELETE') { await store.delete(id); return send(res, 204); }
      } else if (sub === 'draft' && m === 'PUT') return send(res, 200, await store.saveDraft(id, await readJson(req)));
      else if (sub === 'versions' && arg && m === 'GET') return send(res, 200, await store.getVersion(id, arg));
      else if (sub === 'publish' && m === 'POST') return send(res, 200, await store.publish(id, await readJson(req)));
      else if (sub === 'unpublish' && m === 'POST') return send(res, 200, await store.unpublish(id));
      else if (sub === 'rollback' && m === 'POST') return send(res, 200, await store.rollback(id, (await readJson(req)).version));
      return send(res, 405, { error: 'Method not allowed' });
    } catch (e) {
      send(res, e.status || STATUS[e.code] || 500, { error: e.status || STATUS[e.code] ? e.message : 'Internal error', code: e.code });
    }
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2]) || 4000;
  http.createServer(createHandler(new MemoryTemplateStore(), { allowOrigin: process.env.CORS_ORIGIN })).listen(port, '127.0.0.1', () => console.log(`Template API: http://127.0.0.1:${port}${BASE}`));
}
