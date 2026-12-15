<!-- Svelte 3/4/5 admin screen. Uses a `use:` action, which has the same shape in every Svelte version. -->
<script>
  import { ReproDesigner } from '@mdgs/repro';

  export let store;
  export let reportId = undefined;
  export let module = '';
  export let data = [];
  export let fields = undefined;
  export let onPublish = () => {};

  // Action: runs on mount, `update` runs when the argument changes, `destroy` on unmount.
  function designerAction(node, opts) {
    let current = opts;
    const d = new ReproDesigner(node, {
      store: opts.store, reportId: opts.reportId, module: opts.module, data: opts.data, fields: opts.fields,
      onPublish: (rec) => current.onPublish(rec),
    });
    return {
      update(next) {
        if (next.data !== current.data) d.setData(next.data);
        if (next.fields && next.fields !== current.fields) d.setFields(next.fields);
        if (next.reportId && next.reportId !== current.reportId) d.open(next.reportId);
        current = next;
      },
      destroy() { d.destroy(); },
    };
  }
</script>

<div class="host" use:designerAction={{ store, reportId, module, data, fields, onPublish }}></div>

<style>
  .host { height: 80vh; }
</style>
