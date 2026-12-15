<!-- Vue 3 (Composition API). Admin screen: design / save draft / publish. -->
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import { ReproDesigner, type FieldInfo, type ReportRecord, type TemplateStore } from '@mdgs/repro';

const props = defineProps<{
  store: TemplateStore;       // pass markRaw(store) from the parent if it lives in reactive state
  reportId?: string;
  module?: string;
  data?: object[];
  fields?: FieldInfo[];
}>();
const emit = defineEmits<{ (e: 'published', rec: ReportRecord): void; (e: 'draftSaved', rec: ReportRecord): void }>();

const host = ref<HTMLElement | null>(null);
let designer: ReproDesigner | null = null;       // NOT a ref: keep the class instance out of Vue's reactivity

onMounted(() => {
  designer = new ReproDesigner(host.value!, {
    store: toRaw(props.store), reportId: props.reportId, module: props.module,
    data: toRaw(props.data) ?? [], fields: props.fields && toRaw(props.fields),
    onPublish: (rec) => emit('published', rec),
    onSaveDraft: (rec) => emit('draftSaved', rec),
  });
});

watch(() => props.data, (d) => designer?.setData(toRaw(d) ?? []));
watch(() => props.fields, (f) => f && designer?.setFields(toRaw(f)));
watch(() => props.reportId, (id) => { if (id) designer?.open(id); });

onBeforeUnmount(() => { designer?.destroy(); designer = null; });
</script>

<template>
  <div ref="host" class="repro-host" />
</template>

<style scoped>
.repro-host { height: 80vh; }
</style>
