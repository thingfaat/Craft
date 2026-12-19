<script setup lang="ts">
defineProps<{ state: string }>()
</script>
<template>
  <span class="badge" :data-state="state">{{ state }}</span>
</template>
<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  border-radius: 5px;
  padding: 3px 9px;
  color: var(--accent);
  background: var(--accent-soft);
  font-size: 12px;
  white-space: nowrap;
}
.badge[data-state='已完成'] {
  background: #e1f5ef;
  color: var(--success);
}
.badge[data-state='待处理'] {
  background: #fff2dc;
  color: var(--warning);
}
.badge[data-state='待复核'] {
  color: #6448ab;
  background: #f1edff;
}
</style>
