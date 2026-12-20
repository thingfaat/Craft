<script setup lang="ts">
import { Inbox } from '@lucide/vue'

defineProps<{ title: string; description?: string }>()
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center"
  >
    <div class="flex size-10 items-center justify-center rounded-full bg-muted">
      <Inbox class="size-5 text-muted-foreground" />
    </div>
    <div class="text-sm font-medium">{{ title }}</div>
    <div v-if="description" class="max-w-md text-xs text-muted-foreground">{{ description }}</div>
    <slot />
  </div>
</template>
