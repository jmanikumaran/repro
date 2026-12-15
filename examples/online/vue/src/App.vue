<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ReproDesigner, ReproViewer } from '@mdgs/repro';
import { examples } from '@mdgs/repro/examples';

// The invoice example: two linked tables (bills and items), one bill per page.
// Replace `data` with rows from your own API.
const sample = examples.invoice;

const tab = ref('design');
const host = ref(null);
let widget = null;
let template = sample.template;   // the template as last designed

function mount() {
  widget?.destroy();               // create on mount, destroy on unmount: no leaks
  widget = tab.value === 'design'
    ? new ReproDesigner(host.value, { template, data: sample.data, fields: sample.fields, onChange: (t) => { template = t; } })
    : new ReproViewer(host.value, { template, data: sample.data });
}

onMounted(mount);
watch(tab, () => nextTick(mount));
onBeforeUnmount(() => widget?.destroy());
</script>

<template>
  <div class="tabs">
    <b>Repro</b>
    <button :class="{ on: tab === 'design' }" @click="tab = 'design'">Design</button>
    <button :class="{ on: tab === 'run' }" @click="tab = 'run'">Run</button>
  </div>
  <div class="host" ref="host"></div>
</template>
