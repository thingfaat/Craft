<script setup lang="ts">
import { computed, ref } from 'vue'
import { BellRing, ChartColumn, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'stats-notify'))
const metrics = computed(() => items.value.filter((s) => s.kind === 'metric'))
const templates = computed(() => items.value.filter((s) => s.kind === 'template'))
const notifies = computed(() => items.value.filter((s) => s.kind === 'notify'))
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)
const addKind = ref<'metric' | 'notify'>('metric')
const previewText = ref('')

const extraFields = computed(() =>
  addKind.value === 'metric'
    ? [
        { key: 'formula', label: '计算公式' },
        { key: 'denominator', label: '分母口径' },
        { key: 'caliber', label: '统计口径/规则版本' },
        { key: 'snapshot', label: '快照时点', placeholder: '每日 09:00' },
      ]
    : [
        { key: 'trigger', label: '触发条件' },
        { key: 'receivers', label: '接收责任' },
        { key: 'channels', label: '通知渠道', placeholder: '站内 + 邮件（模拟）' },
      ],
)
function verifyMetric(m: SettingItem) {
  report(
    store.appendSettingHistory(
      m.id,
      '验证指标口径',
      `公式：${m.data?.formula}；分母：${m.data?.denominator}；口径：${m.data?.caliber}；0 分母显示缺值而非 0；当前值 ${m.data?.value}`,
      { verified: true },
    ),
  )
}
function previewNotify(n: SettingItem) {
  previewText.value = `通知预览（模拟）：当「${n.data?.trigger}」发生时，向「${n.data?.receivers}」通过「${n.data?.channels}」发送；强制管理项=${n.data?.forced ? '是（不可关闭）' : '否'}；消息已读不等于待办办结。`
  report({ ok: true, message: '通知规则预览已生成（未发送任何真实消息）' })
}
function openAdd(kind: 'metric' | 'notify') {
  addKind.value = kind
  addOpen.value = true
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><ChartColumn class="size-4" /> 指标口径、公式与快照</CardTitle
          ><CardDescription
            >指标名称、计算公式/分母/口径/时点/规则版本/快照；缺值不按 0</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="m in metrics" :key="m.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ m.name }}</span><Badge variant="outline">{{
                m.code
              }}</Badge
              ><Badge variant="secondary">{{ m.version }}</Badge
              ><StatusBadge :status="m.status" /><Badge v-if="m.data?.verified" variant="default"
                >口径已验证</Badge
              >
            </div>
            <div class="mt-2 grid gap-1 text-xs">
              <div><span class="text-muted-foreground">公式：</span>{{ m.data?.formula }}</div>
              <div><span class="text-muted-foreground">分母：</span>{{ m.data?.denominator }}</div>
              <div>
                <span class="text-muted-foreground">口径/规则版本：</span>{{ m.data?.caliber }}
              </div>
              <div>
                <span class="text-muted-foreground">快照：</span>{{ m.data?.snapshot }} ·
                当前值（2026-12-20 09:00）：{{ m.data?.value }}
              </div>
            </div>
            <div class="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('settings.manage') || m.status !== '启用'"
                @click="verifyMetric(m)"
                >验证口径</Button
              ><Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                @click="$router.push('/analytics')"
                >在管理分析查看快照</Button
              >
            </div>
            <p class="mt-1 text-xs text-muted-foreground">
              修改口径或公式需新版本并审核发布；历史快照保持原口径版本。
            </p>
          </div>
          <div class="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
            数据可信度：每个指标展示来源时点与完整性；AI 提效耗时尚未测量显示为缺证，不显示为 0。
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><BellRing class="size-4" /> 通知规则、接收责任与强制管理项</CardTitle
          ><CardDescription
            >按源关系、权限和状态推送；强制管理项不可被个人偏好关闭</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="n in notifies" :key="n.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ n.name }}</span><Badge variant="outline">{{
                n.code
              }}</Badge
              ><Badge variant="secondary">{{ n.version }}</Badge
              ><StatusBadge :status="n.status" /><Badge v-if="n.data?.forced" variant="destructive"
                >强制管理项</Badge
              >
            </div>
            <div class="mt-2 grid gap-1 text-xs">
              <div><span class="text-muted-foreground">触发条件：</span>{{ n.data?.trigger }}</div>
              <div>
                <span class="text-muted-foreground">接收责任：</span>{{ n.data?.receivers }}
              </div>
              <div><span class="text-muted-foreground">渠道：</span>{{ n.data?.channels }}</div>
            </div>
            <Button size="sm" variant="outline" class="mt-2 h-7 text-xs" @click="previewNotify(n)"
              >预览通知触发（模拟）</Button
            >
          </div>
          <div v-if="previewText" class="rounded-md border border-dashed bg-muted/30 p-3 text-xs">
            {{ previewText }}
          </div>
          <div v-for="t in templates" :key="t.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ t.name }}</span><Badge
                variant="outline"
                >{{ t.code }}</Badge
              ><Badge variant="secondary">{{ t.version }}</Badge
              ><StatusBadge :status="t.status" />
            </div>
            <div class="mt-1">
              章节：{{ (t.data?.sections ?? []).join(' → ') }} · 格式 {{ t.data?.format }}
            </div>
          </div>
          <div class="rounded-md border p-3 text-xs">
            <div class="mb-1 font-medium text-foreground">个人偏好与强制项</div>
            <label class="flex items-center gap-2"
              ><input type="checkbox" checked disabled />
              门禁阻断/授权审批强制通知（强制管理项，不可关闭）</label
            >
            <label class="flex items-center gap-2"
              ><input type="checkbox" checked /> 每日工作摘要提醒（个人偏好，仅展示与提醒）</label
            >
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">统计与通知配置项（{{ items.length }}）</CardTitle
        ><CardDescription
          >预览、验证、审核发布；快照与通知触发保留版本历史</CardDescription
        ></CardHeader
      >
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage')"
            @click="openAdd('metric')"
            ><Plus class="size-4" /> 新增指标</Button
          ><Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage')"
            @click="openAdd('notify')"
            ><Plus class="size-4" /> 新增通知规则</Button
          >
        </div>
        <SettingItemsTable :items="items" @select="(i) => (selected = i)" />
      </CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="stats-notify"
      :kind="addKind"
      :title="addKind === 'metric' ? '新增统计指标' : '新增通知规则'"
      :extra-fields="extraFields"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
