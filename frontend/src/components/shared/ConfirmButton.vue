<script setup lang="ts">
import { ref } from 'vue'
import { ShieldAlert } from '@lucide/vue'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

const props = withDefaults(
  defineProps<{
    title: string
    description: string
    confirmLabel?: string
    disabled?: boolean
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
    size?: 'default' | 'sm' | 'lg' | 'icon'
    buttonClass?: string
    risk?: 'high' | 'normal'
  }>(),
  { confirmLabel: '确认', disabled: false, variant: 'outline', size: 'sm', risk: 'high' },
)
const emit = defineEmits<{ (e: 'confirm'): void }>()
const open = ref(false)
function confirm() {
  open.value = false
  emit('confirm')
}
</script>

<template>
  <AlertDialog v-model:open="open">
    <AlertDialogTrigger as-child>
      <Button
        :variant="props.variant"
        :size="props.size"
        :disabled="props.disabled"
        :class="props.buttonClass"
      >
        <slot />
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle class="flex items-center gap-2">
          <ShieldAlert v-if="props.risk === 'high'" class="size-4 text-destructive" />
          {{ props.title }}
        </AlertDialogTitle>
        <AlertDialogDescription>{{ props.description }}</AlertDialogDescription>
      </AlertDialogHeader>
      <div class="rounded-md border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
        <slot name="detail"
          >此操作仅作用于原型模拟数据，会产生可见状态变化与历史记录；正式办理仍以源流程规则、角色权限和独立复核为准。</slot
        >
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel>取消</AlertDialogCancel>
        <AlertDialogAction @click="confirm">{{ props.confirmLabel }}</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
