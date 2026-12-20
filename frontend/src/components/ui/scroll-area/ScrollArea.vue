<script setup lang="ts">
import type { ScrollAreaRootProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { ref } from 'vue'
import { cn } from 'cn'
import { ScrollAreaCorner, ScrollAreaRoot, ScrollAreaViewport } from 'reka-ui'
import ScrollBar from './ScrollBar.vue'

const props = withDefaults(
  defineProps<
    ScrollAreaRootProps & {
      class?: HTMLAttributes['class']
      orientation?: 'vertical' | 'horizontal' | 'both'
    }
  >(),
  { orientation: 'vertical' },
)

const delegatedProps = reactiveOmit(props, 'class', 'orientation')
const viewport = ref<{ $el?: HTMLElement } | HTMLElement | null>(null)

function getViewport(): HTMLElement | null {
  const v = viewport.value
  if (!v) return null
  return (v as { $el?: HTMLElement }).$el ?? (v as HTMLElement) ?? null
}

defineExpose({ viewport, getViewport })
</script>

<template>
  <ScrollAreaRoot
    data-slot="scroll-area"
    v-bind="delegatedProps"
    :class="cn('relative flex flex-col', props.class)"
  >
    <ScrollAreaViewport
      ref="viewport"
      data-slot="scroll-area-viewport"
      class="focus-visible:ring-ring/50 min-h-0 min-w-0 flex-auto rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-3 focus-visible:outline-1"
    >
      <slot />
    </ScrollAreaViewport>
    <ScrollBar v-if="props.orientation !== 'horizontal'" />
    <ScrollBar v-if="props.orientation !== 'vertical'" orientation="horizontal" />
    <ScrollAreaCorner />
  </ScrollAreaRoot>
</template>
