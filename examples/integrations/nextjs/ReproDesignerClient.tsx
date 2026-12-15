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
