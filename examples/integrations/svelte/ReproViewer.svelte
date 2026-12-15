<!-- Svelte 3/4/5 viewer for end users, with a Svelte-drawn loading state. -->
<script>
  import { ReproViewer } from '@mdgs/repro';

  export let store;
  export let reportId;
  export let loadData;               // (params, template) => Promise<rows>
  export let onError = () => {};

  let loading = false;

  function viewerAction(node, opts) {
    let v = create(opts);
    function create(o) {
      return new ReproViewer(node, {
        store: o.store, reportId: o.reportId,
        loadData: (p, t) => o.loadData(p, t),
        loading: false,                          // draw our own below
        onLoadingChange: (on) => { loading = on; },
        onError: (e) => o.onError(e),
      });
    }
    return {
      update(next) { if (next.reportId !== opts.reportId) { v.destroy(); v = create(next); } opts = next; },
      destroy() { v.destroy(); },
    };
  }
</script>

<div class="wrap">
  {#if loading}<div class="bar" role="progressbar" aria-label="Loading report"></div>{/if}
  <div class="host" use:viewerAction={{ store, reportId, loadData, onError }}></div>
</div>

<style>
  .wrap { position: relative; height: 80vh; }
  .host { height: 100%; }
  .bar { position: absolute; left: 0; right: 0; top: 0; height: 3px; z-index: 5; background: #2563eb; animation: pulse 1s ease-in-out infinite; }
  @keyframes pulse { 50% { opacity: .3; } }
</style>
