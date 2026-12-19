<script setup lang="ts">
import { VueFlow } from '@vue-flow/core'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import { ref, onMounted, onBeforeUnmount } from 'vue'
const nodes = ['登记', '复核', '归档'].map((label, i) => ({
  id: String(i),
  label,
  position: { x: i * 230, y: 40 },
}))
const edges = [
  { id: 'a', source: '0', target: '1' },
  { id: 'b', source: '1', target: '2' },
]
const root = ref<HTMLDivElement>()
const flow = ref<InstanceType<typeof VueFlow>>()
const observer = new ResizeObserver(() => flow.value?.fitView())
onMounted(() => observer.observe(root.value!))
onBeforeUnmount(() => observer.disconnect())
</script>
<template>
  <div ref="root" class="h-72" aria-label="模拟流程">
    <VueFlow
      ref="flow"
      :nodes="nodes"
      :edges="edges"
      :nodes-connectable="false"
      :nodes-draggable="false"
      fit-view-on-init
    />
  </div>
</template>
