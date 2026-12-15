// React wrapper for the admin screen (design / save draft / publish).
// Works with React 17/18/19 and StrictMode. For plain JS, just delete the type annotations.
import { useEffect, useRef } from 'react';
import { ReproDesigner, type TemplateStore, type FieldInfo, type ReportRecord } from '@mdgs/repro';

interface Props {
  store: TemplateStore;
  reportId?: string;                 // open an existing report's draft; omit to start a new one
  module?: string;                   // e.g. 'sales' - lets you filter reports per product module
  data?: object[];                   // sample rows used by Preview / Print / CSV inside the designer
  fields?: FieldInfo[];              // optional; inferred from data[0] when omitted
  onPublish?: (record: ReportRecord) => void;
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
