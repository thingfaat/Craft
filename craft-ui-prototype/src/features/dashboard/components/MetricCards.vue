<script setup lang="ts">
import { ClipboardList, ListChecks, ShieldCheck, Clock3, ArrowUpRight } from '@lucide/vue'
import { metrics } from '../fixtures'
const icons = {
  requirements: ClipboardList,
  tasks: ListChecks,
  quality: ShieldCheck,
  pending: Clock3,
}
</script>

<template>
  <div class="metric-grid">
    <article v-for="metric in metrics" :key="metric.label" class="surface metric-card">
      <div class="metric-top">
        <span>{{ metric.label }}</span>
        <span class="metric-icon" :data-color="metric.color"
          ><component :is="icons[metric.icon]" :size="17"
        /></span>
      </div>
      <strong class="metric-number">{{ metric.value }}</strong>
      <div class="metric-caption">
        <span :class="['metric-change', { attention: metric.color === 'amber' }]"
          ><ArrowUpRight v-if="metric.color !== 'amber'" :size="13" />{{ metric.change }}</span
        >
        {{ metric.caption }}
      </div>
    </article>
  </div>
</template>
