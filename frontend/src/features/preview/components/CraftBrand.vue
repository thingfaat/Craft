<script setup lang="ts">
defineProps<{ compact?: boolean }>()
</script>
<template>
  <div class="brand" aria-label="Craft">
    <svg width="32" height="34" viewBox="0 0 32 34" aria-hidden="true">
      <path fill="#66d9da" d="M1 9 16 0l14 8-7 4-7-4-8 5v9l-7 4Z" />
      <path fill="#5c9bff" d="M1 26l7-4 8 4 8-5 7 4-15 9Z" />
      <path fill="currentColor" d="m11 15 6-4 9 5-7 4-8-4Z" /></svg
    ><span v-if="!compact">Craft</span>
  </div>
</template>
<style scoped>
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.7px;
}
</style>
