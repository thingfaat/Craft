<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'

const props = defineProps<{ objectId: string; prefix?: string }>()
const store = useWorkspaceData()
const notes = ref<Record<string, string>>({})

const pending = computed(() =>
  store.approvals.filter(
    (a) =>
      a.status === 'pending' &&
      a.objectId === props.objectId &&
      (!props.prefix || (a.onApprove ?? '').startsWith(props.prefix)),
  ),
)

function approve(id: string) {
  report(store.approveApproval(id, notes.value[id] || '同意（模拟审批）'))
}
function reject(id: string) {
  report(store.rejectApproval(id, notes.value[id] || ''))
}
</script>

<template>
  <div v-if="pending.length" class="flex flex-col gap-2">
    <div v-for="ap in pending" :key="ap.id" class="rounded-md border bg-muted/30 p-3 text-sm">
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-medium">{{ ap.id }} · {{ ap.title }}</span>
        <Badge variant="outline">待 {{ ap.requiredRole }} 审批</Badge>
        <Badge v-if="ap.requiredRole === store.role" variant="default">当前角色可办理</Badge>
      </div>
      <p class="mt-1 text-xs text-muted-foreground">
        {{ ap.detail }} · 申请人 {{ ap.requestedBy }} · {{ ap.requestedAt }}
      </p>
      <Textarea
        v-model="notes[ap.id]"
        rows="2"
        class="mt-2 min-h-8 text-xs"
        placeholder="审批意见（驳回必填）"
      />
      <div class="mt-2 flex flex-wrap items-center gap-2">
        <Button size="sm" :disabled="ap.requiredRole !== store.role" @click="approve(ap.id)"
          ><Check class="size-4" /> 批准</Button
        >
        <Button
          size="sm"
          variant="outline"
          :disabled="ap.requiredRole !== store.role"
          @click="reject(ap.id)"
          ><X class="size-4" /> 驳回</Button
        >
        <span v-if="ap.requiredRole !== store.role" class="text-xs text-muted-foreground"
          >需切换为 {{ ap.requiredRole }} 角色后办理；未授权操作会被模拟权限阻止。</span
        >
      </div>
    </div>
  </div>
</template>
