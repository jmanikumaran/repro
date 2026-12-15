<!-- Vue 3 viewer for end users. Draws its own loading bar from onLoadingChange (loading: false). -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import { ReproViewer, type ReportTemplate, type TemplateStore } from '@mdgs/repro';

const props = defineProps<{
  store: TemplateStore;
  reportId: string;
  loadData: (params: Record<string, unknown>, template: ReportTemplate) => Promise<object[]>;
}>();
const emit = defineEmits<{ (e: 'error', err: Error): void }>();

const host = ref<HTMLElement | null>(null);
const loading = ref(false);
let viewer: ReproViewer | null = null;

function create() {
  viewer?.destroy();
  viewer = new ReproViewer(host.value!, {
    store: toRaw(props.store), reportId: props.reportId,
    loadData: (p, t) => props.loadData(p, t),
    loading: false,                                  // our own indicator below
    onLoadingChange: (on) => { loading.value = on; },
    onError: (e) => emit('error', e),
  });
}
onMounted(create);
watch(() => props.reportId, create);
onBeforeUnmount(() => { viewer?.destroy(); viewer = null; });
</script>

<template>
  <div class="wrap">
    <div v-if="loading" class="bar" role="progressbar" aria-label="Loading report" />
    <div ref="host" class="host" />
  </div>
</template>

<style scoped>
.wrap { position: relative; height: 80vh; }
.host { height: 100%; }
.bar { position: absolute; left: 0; right: 0; top: 0; height: 3px; z-index: 5; background: linear-gradient(90deg, #2563eb 30%, transparent 30%) 0 0 / 200% 100%; animation: slide 1s linear infinite; }
@keyframes slide { to { background-position: -200% 0; } }
</style>
