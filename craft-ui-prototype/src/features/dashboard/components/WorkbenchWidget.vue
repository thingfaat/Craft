<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import type { WorkbenchWidget, WidgetTarget } from '../fixtures'
defineProps<{ widget: WorkbenchWidget }>()
const emit = defineEmits<{ navigate: [target: WidgetTarget] }>()
</script>
<template>
  <article class="surface wb-widget" :data-widget="widget.id">
    <header class="wb-widget-heading">
      <h3>{{ widget.title }}</h3>
      <button
        type="button"
        class="icon-button"
        :aria-label="`查看${widget.title}`"
        @click="emit('navigate', widget.target)"
      >
        <ArrowUpRight :size="16" />
      </button>
    </header>
    <div class="wb-widget-summary">
      <strong :class="{ 'wb-risk-text': widget.tone === 'risk' }">{{ widget.value }}</strong>
      <p>{{ widget.caption }}</p>
    </div>
    <div class="wb-widget-rows">
      <div v-for="row in widget.rows" :key="row.label" class="wb-widget-row">
        <div>
          <span>{{ row.label }}</span><strong>{{ row.value }}</strong>
        </div>
        <div
          v-if="row.progress !== undefined"
          class="wb-mini-progress"
          role="progressbar"
          :aria-valuenow="row.progress"
          :aria-label="row.label"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <i :style="{ width: `${row.progress}%` }"></i>
        </div>
      </div>
    </div>
  </article>
</template>
