<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { computed } from 'vue'

import { PanelLeftClose, PanelLeftOpen } from '@lucide/vue'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { useSidebar } from './utils'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const { toggleSidebar, isMobile, openMobile, open } = useSidebar()
const expanded = computed(() => (isMobile.value ? openMobile.value : open.value))
</script>

<template>
  <Button
    data-sidebar="trigger"
    data-slot="sidebar-trigger"
    variant="ghost"
    size="icon-sm"
    :class="cn('', props.class)"
    :aria-label="expanded ? '收起侧边栏' : '展开侧边栏'"
    :aria-expanded="expanded"
    @click="toggleSidebar"
  >
    <component :is="expanded ? PanelLeftClose : PanelLeftOpen" class="cn-rtl-flip" />
  </Button>
</template>
