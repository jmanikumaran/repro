'use client';   // the designer and viewer touch the DOM, so they live in a client component

import { useEffect, useRef, useState } from 'react';
import { ReproDesigner, ReproViewer } from '@mdgs/repro';
import { examples } from '@mdgs/repro/examples';

// The invoice example: two linked tables (bills and items), one bill per page.
// Replace `data` with rows from your own API.
const sample = examples.invoice;

export default function Report() {
  const [tab, setTab] = useState('design');
  const host = useRef(null);
  const template = useRef(sample.template);   // the template as last designed

  // create in the effect, destroy in the cleanup: no leaks when the tab changes or on unmount
  useEffect(() => {
    const widget = tab === 'design'
      ? new ReproDesigner(host.current, { template: template.current, data: sample.data, fields: sample.fields, onChange: (t) => { template.current = t; } })
      : new ReproViewer(host.current, { template: template.current, data: sample.data });
    return () => widget.destroy();
  }, [tab]);

  const btn = (name) => ({ onClick: () => setTab(name), style: { padding: '4px 12px', borderRadius: 5, border: 0, cursor: 'pointer', background: tab === name ? '#fff' : undefined, fontWeight: tab === name ? 600 : undefined } });
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: 8, background: '#1e3a8a', color: '#fff', display: 'flex', gap: 6, alignItems: 'center' }}>
        <b>Repro</b>
        <button {...btn('design')}>Design</button>
        <button {...btn('run')}>Run</button>
      </div>
      <div ref={host} style={{ flex: 1, minHeight: 0, padding: 8 }} />
    </div>
  );
}
