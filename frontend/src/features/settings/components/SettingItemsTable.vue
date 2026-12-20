<script setup lang="ts">
import { Eye } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import ConfirmButton from '@/components/shared/ConfirmButton.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const props = withDefaults(defineProps<{ items: SettingItem[]; showHistory?: boolean }>(), {
  showHistory: true,
})
const emit = defineEmits<{ (e: 'select', item: SettingItem): void; (e: 'changed'): void }>()
const store = useWorkspaceData()

function validate(i: SettingItem) {
  report(store.validateSetting(i.id))
}
function publish(i: SettingItem) {
  report(store.publishSetting(i.id))
}
function disable(i: SettingItem) {
  report(store.disableSetting(i.id))
}
</script>

<template>
  <div class="rounded-lg border">
    <Table>
      <TableHeader
        ><TableRow
          ><TableHead>编码</TableHead><TableHead>名称 / 说明</TableHead><TableHead>责任人</TableHead
          ><TableHead>版本</TableHead><TableHead>状态</TableHead><TableHead>更新时间</TableHead
          ><TableHead class="text-right">操作</TableHead></TableRow
        ></TableHeader
      >
      <TableBody>
        <TableRow v-for="s in props.items" :key="s.id">
          <TableCell class="font-mono text-xs">{{ s.code }}</TableCell>
          <TableCell
            ><div class="font-medium">{{ s.name }}</div>
            <div class="max-w-[320px] text-xs text-muted-foreground">{{ s.note }}</div></TableCell
          >
          <TableCell class="text-xs">{{ store.userName(s.ownerId) }}</TableCell>
          <TableCell
            ><Badge variant="outline">{{ s.version }}</Badge></TableCell
          >
          <TableCell><StatusBadge :status="s.status" /></TableCell>
          <TableCell class="text-xs tabular-nums">{{ s.updatedAt }}</TableCell>
          <TableCell class="text-right">
            <div class="flex flex-wrap justify-end gap-1">
              <slot name="extra" :item="s" />
              <Button
                v-if="s.status === '草稿' || s.status === '候选验证' || s.status === '已失效'"
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('settings.manage')"
                @click="validate(s)"
                >校验</Button
              >
              <ConfirmButton
                v-if="
                  s.status === '待审核' ||
                  s.status === '候选验证' ||
                  s.status === '已失效' ||
                  s.status === '停用'
                "
                :title="`确认审核发布「${s.name}」？`"
                :description="`发布 ${s.code} ${s.version} 后将立即影响引用它的源对象门禁/流程/场景（模拟）；历史版本保留，已生效规则修改需重新校验发布。`"
                confirm-label="审核发布"
                variant="default"
                button-class="h-7 text-xs"
                :disabled="!store.can('settings.manage')"
                @confirm="publish(s)"
                >审核发布</ConfirmButton
              >
              <ConfirmButton
                v-if="s.status === '启用'"
                :title="`确认停用「${s.name}」？`"
                :description="`停用 ${s.code} 后将不再对新的办理生效，但保留历史引用与版本记录；依赖该配置的规则需重新核验（模拟）。`"
                confirm-label="确认停用"
                variant="outline"
                button-class="h-7 text-xs"
                :disabled="!store.can('settings.manage')"
                @confirm="disable(s)"
                >停用</ConfirmButton
              >
              <Button
                v-if="props.showHistory"
                size="sm"
                variant="ghost"
                class="h-7 px-2 text-xs"
                @click="emit('select', s)"
                ><Eye class="size-3.5" /> 详情</Button
              >
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <EmptyState
      v-if="!props.items.length"
      class="m-4"
      title="暂无配置项"
      description="可通过新增按钮创建草稿配置（需平台管理员角色）。"
    />
  </div>
</template>
