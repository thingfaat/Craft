<script setup lang="ts">
import { computed } from 'vue'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const props = defineProps<{ item: SettingItem | null }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const store = useWorkspaceData()
const open = computed({
  get: () => !!props.item,
  set: (v) => {
    if (!v) emit('close')
  },
})
const dataEntries = computed(() =>
  Object.entries(props.item?.data ?? {}).filter(([k]) => k !== 'lastTest'),
)
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="flex h-full w-full flex-col overflow-hidden sm:max-w-lg">
      <template v-if="props.item">
        <SheetHeader>
          <SheetTitle>{{ props.item.name }}</SheetTitle>
          <SheetDescription
            >{{ props.item.code }} · {{ props.item.version }} · 责任人
            {{ store.userName(props.item.ownerId) }} · 更新
            {{ props.item.updatedAt }}</SheetDescription
          >
        </SheetHeader>
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="mt-4 flex flex-col gap-4 text-sm">
            <div class="flex flex-wrap items-center gap-2">
              <StatusBadge :status="props.item.status" /><Badge
                v-if="props.item.kind"
                variant="outline"
                >{{ props.item.kind }}</Badge
              >
            </div>
            <p class="text-xs text-muted-foreground">{{ props.item.note }}</p>
            <div class="rounded-md border p-3">
              <div class="mb-2 text-xs font-medium text-muted-foreground">配置数据（合成）</div>
              <div
                v-for="[k, v] in dataEntries"
                :key="k"
                class="grid grid-cols-[110px_1fr] gap-2 border-b py-1.5 text-xs last:border-b-0"
              >
                <span class="text-muted-foreground">{{ k }}</span>
                <span class="break-all">{{
                  Array.isArray(v)
                    ? v.join('、')
                    : typeof v === 'object' && v !== null
                      ? JSON.stringify(v)
                      : String(v)
                }}</span>
              </div>
              <div v-if="!dataEntries.length" class="text-xs text-muted-foreground">
                暂无额外结构化数据
              </div>
            </div>
            <div class="rounded-md border p-3 text-xs">
              <div class="mb-2 font-medium text-foreground">版本与历史（保留原记录）</div>
              <div v-for="(h, i) in props.item.history ?? []" :key="i" class="border-l-2 py-1 pl-2">
                <span class="font-medium">{{ h.action }}</span> · {{ h.actor }} · {{ h.at }}
                <div class="text-muted-foreground">{{ h.detail }}</div>
              </div>
              <div v-if="!(props.item.history ?? []).length" class="text-muted-foreground">
                暂无历史记录
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <Button
                v-if="props.item.status === '启用'"
                size="sm"
                variant="outline"
                :disabled="!store.can('settings.manage')"
                @click="
                  report(
                    store.invalidateSetting(props.item.id, '依赖规则/基线变化，人工触发失效重核'),
                  )
                "
                >失效重核</Button
              >
              <Button size="sm" variant="ghost" @click="emit('close')">关闭</Button>
            </div>
          </div>
        </ScrollArea>
      </template>
    </SheetContent>
  </Sheet>
</template>
