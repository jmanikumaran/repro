import { createEffect, createSignal, onCleanup } from 'solid-js';
import { ReproDesigner, ReproViewer } from '@mdgs/repro';
import { examples } from '@mdgs/repro/examples';

// The invoice example: two linked tables (bills and items), one bill per page.
// Replace `data` with rows from your own API.
const sample = examples.invoice;

export default function App() {
  const [tab, setTab] = createSignal('design');
  let host;
  let template = sample.template;   // the template as last designed

  // re-created when the tab changes; destroyed in the cleanup: no leaks
  createEffect(() => {
    const widget = tab() === 'design'
      ? new ReproDesigner(host, { template, data: sample.data, fields: sample.fields, onChange: (t) => { template = t; } })
      : new ReproViewer(host, { template, data: sample.data });
    onCleanup(() => widget.destroy());
  });

  return (
    <>
      <div class="tabs">
        <b>Repro</b>
        <button classList={{ on: tab() === 'design' }} onClick={() => setTab('design')}>Design</button>
        <button classList={{ on: tab() === 'run' }} onClick={() => setTab('run')}>Run</button>
      </div>
      <div class="host" ref={host} />
    </>
  );
}
