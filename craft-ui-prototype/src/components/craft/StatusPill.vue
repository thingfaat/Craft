<script setup lang="ts">
defineProps<{ status: string }>()
</script>
<template>
  <span class="status-pill" :data-status="status"><i></i>{{ status }}</span>
</template>
