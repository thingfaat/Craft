<script setup lang="ts">
import { computed, ref } from 'vue'
import { BookOpen, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'base-config'))
const dicts = computed(() => items.value.filter((s) => s.kind === 'dict'))
const metas = computed(() => items.value.filter((s) => s.kind === 'metadata'))
const calendar = computed(() => items.value.find((s) => s.kind === 'calendar'))
const selectedDictCode = ref('DICT-INV-STATUS')
const selectedDict = computed(
  () => dicts.value.find((d) => d.code === selectedDictCode.value) ?? dicts.value[0] ?? null,
)
const newValue = ref('')
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)

function addDictValue() {
  const d = selectedDict.value
  if (!d) return
  const val = newValue.value.trim()
  if (!val) {
    report({ ok: false, message: '字典项值不能为空' })
    return
  }
  const list: string[] = [...(d.data?.items ?? [])]
  if (list.includes(val)) {
    report({ ok: false, message: `预检未通过：字典值「${val}」已存在，编码口径唯一` })
    return
  }
  const res = store.updateSetting(
    d.id,
    { data: { items: [...list, val], pendingConfirm: true } },
    '新增字典项',
  )
  if (report(res)) newValue.value = ''
}
function removeDictValue(v: string) {
  const d = selectedDict.value
  if (!d) return
  report(
    store.updateSetting(
      d.id,
      { data: { items: (d.data?.items ?? []).filter((x: string) => x !== v) } },
      '停用字典项',
    ),
  )
}
const configLayers = [
  { layer: '系统级（最高强制）', examples: '工作日历、工量单位、强制门禁', rule: '不可被下级覆盖' },
  { layer: '团队级', examples: '团队默认容量口径、共享资源预留', rule: '可收紧不可放宽系统级' },
  { layer: '应用系统级', examples: '数据字典版本、金额字段标准', rule: '影响需求/设计/测试引用' },
  { layer: '个人偏好', examples: '工作台组件偏好、通知偏好', rule: '仅影响展示，不改变强制管理项' },
]
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><BookOpen class="size-4" /> 统一数据字典与字段标准</CardTitle
          ><CardDescription
            >字典唯一编码、历史引用保留；新增先预检再审核版本发布</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="d in dicts" :key="d.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ d.name }}</span><Badge variant="outline">{{
                d.code
              }}</Badge
              ><Badge variant="secondary">{{ d.version }}</Badge
              ><StatusBadge :status="d.status" />
            </div>
            <div class="mt-2 flex flex-wrap gap-1">
              <Badge v-for="v in d.data?.items ?? []" :key="v" variant="secondary">{{
                v
              }}</Badge><Badge v-if="d.data?.pendingConfirm" variant="outline"
                >口径待业务确认</Badge
              >
            </div>
            <div class="mt-1 text-xs text-muted-foreground">
              {{ d.data?.standard }} · 责任 {{ d.data?.owner }}
            </div>
          </div>
          <div class="rounded-md border border-dashed p-3">
            <div class="mb-2 text-xs font-medium">字典项维护（影响 REQ-2026-001 Q-001 口径）</div>
            <Select v-model="selectedDictCode"
              ><SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger
              ><SelectContent
                ><SelectItem v-for="d in dicts" :key="d.code" :value="d.code"
                  >{{ d.name }}（{{ d.code }}）</SelectItem
                ></SelectContent
              ></Select
            >
            <div v-if="selectedDict" class="mt-2 flex flex-wrap gap-1">
              <Badge
                v-for="v in selectedDict.data?.items ?? []"
                :key="v"
                variant="secondary"
                class="cursor-pointer"
                title="点击停用该字典项"
                @click="removeDictValue(v)"
                >{{ v }} ×</Badge
              >
            </div>
            <div class="mt-2 flex gap-2">
              <Input
                v-model="newValue"
                class="h-8 text-xs"
                placeholder="新增字典值（模拟预检唯一性）"
              /><Button
                size="sm"
                class="h-8"
                :disabled="!store.can('settings.manage')"
                @click="addDictValue"
                ><Plus class="size-3.5" /> 预检并加入</Button
              >
            </div>
            <p class="mt-1 text-xs text-muted-foreground">
              变更后版本递增并回到草稿/待核验；停用保留历史引用，不删除被需求引用的历史值。
            </p>
          </div>
          <div v-for="m in metas" :key="m.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ m.name }}</span><Badge
                variant="outline"
                >{{ m.code }}</Badge
              ><Badge variant="secondary">{{ m.version }}</Badge
              ><StatusBadge :status="m.status" />
            </div>
            <div class="mt-1">
              字段 {{ m.data?.field }} · 类型 {{ m.data?.type }} · 规则 {{ m.data?.rule }}
            </div>
            <div class="mt-1 text-muted-foreground">
              与外规质量联动：{{ m.data?.linkedRule }}；变更影响校验规则与测试用例，需重核。
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">配置层级与工作日历 / 工量单位</CardTitle
          ><CardDescription
            >多层配置实际生效并显示强制限制；资源调度与计划使用同一日历口径</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="l in configLayers" :key="l.layer" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ l.layer }}</span><Badge
                variant="outline"
                >{{ l.rule }}</Badge
              >
            </div>
            <div class="mt-1 text-muted-foreground">示例：{{ l.examples }}</div>
          </div>
          <div v-if="calendar" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ calendar.name }}</span><Badge
                variant="outline"
                >{{ calendar.code }}</Badge
              ><Badge variant="secondary">{{ calendar.version }}</Badge
              ><StatusBadge :status="calendar.status" />
            </div>
            <div class="mt-1">
              工作日：{{ calendar.data?.workdays }} · {{ calendar.data?.hoursPerDay }}h/日 · 单位
              {{ calendar.data?.unit }} · 节假日 {{ calendar.data?.holidays }}
            </div>
            <div class="mt-2 grid grid-cols-5 gap-1 text-center">
              <div
                v-for="d in ['周一', '周二', '周三', '周四', '周五']"
                :key="d"
                class="rounded bg-muted/60 p-1.5"
              >
                {{ d }}
                <div class="font-semibold">8h</div>
              </div>
            </div>
            <div class="mt-1 text-muted-foreground">
              陈工容量示例：40h − 不可用 4h − 运维预留 4h = 可用 32h（与资源调度一致）。
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">基础配置项（{{ items.length }}）</CardTitle
        ><CardDescription>新增、预检、审核版本、停用与历史引用</CardDescription></CardHeader
      >
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end">
          <Button size="sm" :disabled="!store.can('settings.manage')" @click="addOpen = true"
            ><Plus class="size-4" /> 新增字典/标准</Button
          >
        </div>
        <SettingItemsTable :items="items" @select="(i) => (selected = i)" />
      </CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="base-config"
      kind="dict"
      title="新增基础配置/字典"
      :extra-fields="[
        { key: 'items', label: '字典项（逗号分隔）', placeholder: '正常, 冻结中' },
        { key: 'standard', label: '数据标准/口径说明' },
      ]"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
