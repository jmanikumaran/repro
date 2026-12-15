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
