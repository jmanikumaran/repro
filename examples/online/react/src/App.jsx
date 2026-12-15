import { useEffect, useRef, useState } from 'react';
import { ReproDesigner, ReproViewer } from '@mdgs/repro';
import { examples } from '@mdgs/repro/examples';

// The invoice example: two linked tables (bills and items), one bill per page.
// Replace `data` with rows from your own API.
const sample = examples.invoice;

export default function App() {
  const [tab, setTab] = useState('design');
  const template = useRef(sample.template);   // the template as last designed

  return (
    <>
      <div className="tabs">
        <b>Repro</b>
        <button className={tab === 'design' ? 'on' : ''} onClick={() => setTab('design')}>Design</button>
        <button className={tab === 'run' ? 'on' : ''} onClick={() => setTab('run')}>Run</button>
      </div>
      {tab === 'design'
        ? <Designer onChange={(t) => { template.current = t; }} />
        : <Viewer template={template.current} />}
    </>
  );
}

function Designer({ onChange }) {
  const host = useRef(null);
  useEffect(() => {
    // create in the effect, destroy in the cleanup: no leaks when the tab changes
    const designer = new ReproDesigner(host.current, {
      template: sample.template,
      data: sample.data,
      fields: sample.fields,
      onChange,
    });
    return () => designer.destroy();
  }, []);
  return <div className="host" ref={host} />;
}

function Viewer({ template }) {
  const host = useRef(null);
  useEffect(() => {
    const viewer = new ReproViewer(host.current, { template, data: sample.data });
    return () => viewer.destroy();
  }, [template]);
  return <div className="host" ref={host} />;
}
