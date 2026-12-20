<script setup lang="ts">
import { computed, ref } from 'vue'
import { ArrowRight, Check, GitBranch, Plus, Play } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'workflow'))
const workflows = computed(() => items.value.filter((s) => s.kind === 'workflow'))
const selectedTemplate = ref<string>('WF-REQ-ANALYSIS')
const template = computed(
  () =>
    workflows.value.find((w) => w.code === selectedTemplate.value) ?? workflows.value[0] ?? null,
)
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)
const validateMessage = ref('')
const canvasNodes = computed(() =>
  (template.value?.data?.nodes ?? []).map((n) =>
    typeof n === 'string' ? { name: n, type: '人工', role: '待指定', required: true } : n,
  ),
)
const previewRole = ref('BA')
const roleOptions = ['BA', 'PM', 'DEV', 'QA', 'RM', 'OPS', 'BUSINESS', 'ADMIN']

function validateTemplate() {
  const t = template.value
  if (!t) return
  const nodes = (t.data?.nodes ?? []).map((n) =>
    typeof n === 'string' ? { name: n, type: '人工', role: '待指定', required: true } : n,
  )
  const checks = [
    { pass: nodes.length >= 2, label: '包含至少 2 个节点' },
    { pass: nodes.every((n) => n.role), label: '每个节点登记处理器/必要角色' },
    {
      pass: nodes.filter((n) => n.type === '人工').every((n) => roleOptions.includes(n.role)),
      label: '人工节点角色合法（无任意权限提升）',
    },
    { pass: Boolean(t.data?.condition), label: '准入条件已登记' },
    { pass: Boolean(t.data?.branch), label: '异常/驳回分支已登记' },
  ]
  const failed = checks.filter((c) => !c.pass)
  if (failed.length) {
    validateMessage.value = `校验未通过：${failed.map((c) => c.label).join('；')}`
    report({ ok: false, message: validateMessage.value })
    return
  }
  validateMessage.value = `校验通过：${checks.length} 项检查通过（模拟预检）；预演角色 ${previewRole.value} 在「${nodes.find((n) => n.type === '人工')?.name}」可办理。正式发布需审核。`
  report(store.validateSetting(t.id))
}
function simulatePreview() {
  const t = template.value
  if (!t) return
  const nodes = (t.data?.nodes ?? []).map((n) =>
    typeof n === 'string' ? { name: n, type: '人工', role: '待指定', required: true } : n,
  )
  const first = nodes.find((n) => n.type === '人工')
  const canDo = first?.role === previewRole.value
  validateMessage.value = `流程预演（未提交实例）：以 ${previewRole.value} 角色运行「${t.name}」——${canDo ? `可在「${first?.name}」办理；` : `在「${first?.name}」等待 ${first?.role}，不能越权办理；`}${t.data?.branch}。预演不会创建正式实例。`
  report({ ok: true, message: '流程预演完成（模拟），未生成正式实例' })
}
function migrate() {
  const t = template.value
  if (!t) return
  if (t.data?.migrated) {
    report({ ok: false, message: '当前模板实例已完成迁移' })
    return
  }
  report(
    store.appendSettingHistory(
      t.id,
      '流程实例迁移',
      `将 ${t.data?.instances ?? 0} 个在途实例按授权从旧版本迁移至 ${t.version}；保留原状态与依据`,
      { migrated: true, migratedAt: '2026-12-20' },
    ),
  )
}
const instances = computed(() =>
  store.approvals.map((a) => ({
    ...a,
    templateCode: a.onApprove?.startsWith('analysis-approve')
      ? 'WF-REQ-ANALYSIS'
      : a.onApprove?.startsWith('reversion') || a.onApprove?.startsWith('scope')
        ? 'WF-VERSION-RELEASE'
        : '其它流程',
  })),
)
</script>

<template>
  <div class="flex flex-col gap-4">
    <Card>
      <CardHeader class="pb-3">
        <div class="flex flex-wrap items-center gap-2">
          <CardTitle class="flex items-center gap-2 text-sm"
            ><GitBranch class="size-4" /> 流程模板画布</CardTitle
          >
          <Badge variant="outline">{{ template?.code }}</Badge><Badge variant="secondary">{{
            template?.version
          }}</Badge>
          <div class="ml-auto w-64">
            <Select v-model="selectedTemplate"
              ><SelectTrigger class="h-8"><SelectValue /></SelectTrigger
              ><SelectContent
                ><SelectItem v-for="w in workflows" :key="w.code" :value="w.code">{{
                  w.name
                }}</SelectItem></SelectContent
              ></Select
            >
          </div>
        </div>
        <CardDescription
          >受控可视化编排：阶段、人工/自动节点、必要角色、条件、分支、并行汇聚与适用性；仅登记合法处理器，不连接真实流程引擎。</CardDescription
        >
      </CardHeader>
      <CardContent v-if="template" class="flex flex-col gap-4">
        <ScrollArea orientation="horizontal" class="w-full rounded-md border bg-muted/30">
          <div class="flex min-w-max gap-2 p-4">
            <template v-for="(n, i) in canvasNodes" :key="i">
              <div class="flex min-w-[150px] items-center gap-2">
                <div
                  class="flex-1 rounded-md border bg-card p-3 text-sm shadow-xs"
                  :class="n.type === '人工' ? '' : 'border-dashed'"
                >
                  <div class="font-medium">{{ n.name }}</div>
                  <div class="mt-1 flex flex-wrap items-center gap-1 text-xs">
                    <Badge :variant="n.type === '人工' ? 'default' : 'secondary'"
                      >{{ n.type }}节点</Badge
                    ><Badge variant="outline">{{ n.role }}</Badge
                    ><Badge v-if="n.required" variant="outline">必要角色</Badge>
                  </div>
                </div>
                <ArrowRight
                  v-if="Number(i) < canvasNodes.length - 1"
                  class="size-4 shrink-0 text-muted-foreground"
                />
              </div>
            </template>
          </div>
        </ScrollArea>
        <div class="grid gap-3 text-sm md:grid-cols-2">
          <div class="rounded-md border p-3 text-xs">
            <div class="text-muted-foreground">条件与适用性</div>
            {{ template.data?.condition }}
          </div>
          <div class="rounded-md border p-3 text-xs">
            <div class="text-muted-foreground">分支 / 驳回 / 重定版</div>
            {{ template.data?.branch }}
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="w-44">
            <Select v-model="previewRole"
              ><SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger
              ><SelectContent
                ><SelectItem v-for="r in roleOptions" :key="r" :value="r">{{
                  r
                }}</SelectItem></SelectContent
              ></Select
            >
          </div>
          <Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage')"
            @click="simulatePreview"
            ><Play class="size-4" /> 角色预演</Button
          >
          <Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage')"
            @click="validateTemplate"
            ><Check class="size-4" /> 校验（草稿→待审核）</Button
          >
          <Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage') || template.data?.migrated"
            @click="migrate"
            >实例迁移（{{ template.data?.instances ?? 0 }} 个在途）</Button
          >
          <span v-if="template.data?.migrated" class="text-xs text-muted-foreground"
            >实例已迁移，原实例状态与证据保留</span
          >
        </div>
        <div v-if="validateMessage" class="rounded-md border border-dashed p-3 text-xs">
          {{ validateMessage }}
        </div>
        <div class="rounded-md border p-3 text-xs text-muted-foreground">
          发布后生效；已发布模板修改需新版本并校验审核，在途实例按授权迁移，不强制静默升级。
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">流程实例及迁移（来自源审批）</CardTitle
        ><CardDescription>显示运行中/已结束实例；不替代源对象审批办理</CardDescription></CardHeader
      >
      <CardContent>
        <ScrollArea orientation="horizontal" class="w-full rounded-md border"
          ><table class="w-max min-w-full text-sm">
            <thead>
              <tr class="border-b bg-muted/40 text-left text-xs">
                <th class="px-3 py-2">实例</th>
                <th class="px-3 py-2">流程模板</th>
                <th class="px-3 py-2">源对象</th>
                <th class="px-3 py-2">状态</th>
                <th class="px-3 py-2">当前节点 / 办理人</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="i in instances" :key="i.id" class="border-b last:border-b-0">
                <td class="px-3 py-2 font-mono text-xs">{{ i.id }}</td>
                <td class="px-3 py-2 text-xs">{{ i.templateCode }}</td>
                <td class="px-3 py-2 text-xs">{{ i.objectLabel }}</td>
                <td class="px-3 py-2">
                  <Badge variant="outline">{{
                    i.status === 'pending'
                      ? '运行中'
                      : i.status === 'approved'
                        ? '已完成'
                        : '已终止'
                  }}</Badge>
                </td>
                <td class="px-3 py-2 text-xs">
                  {{
                    i.status === 'pending'
                      ? `等待 ${i.requiredRole} 办理`
                      : `${i.decidedBy ?? '—'} · ${i.comment ?? ''}`
                  }}
                </td>
              </tr>
            </tbody>
          </table></ScrollArea
        >
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3"><CardTitle class="text-sm">流程与审批配置项</CardTitle></CardHeader>
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end">
          <Button size="sm" :disabled="!store.can('settings.manage')" @click="addOpen = true"
            ><Plus class="size-4" /> 新增流程模板</Button
          >
        </div>
        <SettingItemsTable :items="items" @select="(i) => (selected = i)" />
      </CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="workflow"
      kind="workflow"
      title="新增流程模板"
      :extra-fields="[
        { key: 'condition', label: '准入条件' },
        { key: 'branch', label: '分支/驳回处理' },
        {
          key: 'nodes',
          label: '节点说明（逗号分隔：提交评审, 负责人审批, 生效）',
          type: 'textarea',
        },
      ]"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
