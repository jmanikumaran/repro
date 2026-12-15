<script>
  import { ReproDesigner, ReproViewer } from '@mdgs/repro';
  import { examples } from '@mdgs/repro/examples';

  // The invoice example: two linked tables (bills and items), one bill per page.
  // Replace `data` with rows from your own API.
  const sample = examples.invoice;

  let tab = $state('design');
  let host;
  let template = sample.template;     // the template as last designed

  // create when the tab (or host) is ready, destroy in the cleanup: no leaks
  $effect(() => {
    const widget = tab === 'design'
      ? new ReproDesigner(host, { template, data: sample.data, fields: sample.fields, onChange: (t) => { template = t; } })
      : new ReproViewer(host, { template, data: sample.data });
    return () => widget.destroy();
  });
</script>

<div class="tabs">
  <b>Repro</b>
  <button class:on={tab === 'design'} onclick={() => (tab = 'design')}>Design</button>
  <button class:on={tab === 'run'} onclick={() => (tab = 'run')}>Run</button>
</div>
<div class="host" bind:this={host}></div>
