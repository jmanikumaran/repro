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
