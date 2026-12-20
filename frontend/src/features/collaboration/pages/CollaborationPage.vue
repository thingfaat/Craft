<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Bell, Check, ClipboardCheck, ExternalLink, Inbox, Search, Sparkles } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { AiTask, AiType } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const panel = computed({
  get: () => String(route.params.tab ?? 'todos'),
  set: (v) => router.replace({ params: { tab: v } }),
})

// ---------- 待办 ----------
interface TodoItem {
  id: string
  title: string
  meta: string
  route: string
  kind: string
  source: string
}
const todoFilter = ref('all')
const todos = computed<TodoItem[]>(() => {
  const list: TodoItem[] = []
  for (const ap of store.approvals.filter((a) => a.status === 'pending')) {
    list.push({
      id: ap.id,
      title: `待审批：${ap.title}`,
      meta: `${ap.objectLabel} · 需要 ${ap.requiredRole} · 申请人 ${ap.requestedBy} · ${ap.requestedAt}`,
      route:
        ap.objectType === 'version'
          ? `/versions/${ap.objectId}`
          : ap.objectType === 'maintenance'
            ? `/production/maintenance?focus=${ap.objectId}`
            : ap.objectType === 'requirement'
              ? `/requirements/${ap.objectId}?stage=analysis`
              : '/planning',
      kind: '审批',
      source: ap.objectLabel,
    })
  }
  for (const r of store.requirements) {
    if (r.currentStage === 'analysis' && r.analysis) {
      for (const q of r.analysis.questions.filter((x) => x.status !== 'confirmed')) {
        list.push({
          id: `${r.id}-${q.id}`,
          title: `疑问 ${q.id}：${q.text}`,
          meta: `${r.id} · ${q.status === 'pending' ? `待业务答复（${store.userName(q.answererId)}）` : '已答复待需求责任人确认'}${q.blocking ? ' · 阻断' : ''}`,
          route: `/requirements/${r.id}?stage=analysis`,
          kind: q.status === 'pending' ? '答复' : '确认',
          source: r.id,
        })
      }
    }
    for (const i of r.dev?.issues.filter((x) => x.status !== 'verified') ?? []) {
      list.push({
        id: `${r.id}-${i.id}`,
        title: `Review 问题 ${i.id}：${i.title}`,
        meta: `${r.id} · ${i.status === 'open' ? '待整改' : '待独立复核'} · ${i.severity}`,
        route: `/requirements/${r.id}?stage=dev`,
        kind: i.status === 'open' ? '整改' : '复核',
        source: r.id,
      })
    }
  }
  for (const m of store.maintenances) {
    if (
      !m.closed &&
      (m.reviewValid === false ||
        m.authStatus !== '已授权' ||
        m.execution.status === '未执行' ||
        m.execution.status === '部分成功' ||
        !m.verification.data)
    ) {
      list.push({
        id: m.id,
        title: `${m.id}：${m.title}`,
        meta: `${m.scriptVersion} · 复核${m.reviewValid ? '有效' : '失效'} · 授权${m.authStatus} · 执行${m.execution.status}`,
        route: `/production/maintenance?focus=${m.id}`,
        kind: '维护',
        source: m.id,
      })
    }
  }
  for (const p of store.problems.filter((x) => !x.closed)) {
    list.push({
      id: `pb-${p.id}`,
      title: `${p.id} 根因/修复跟踪：${p.title}`,
      meta: `${p.rootCauseStatus} · 修复需求 ${p.fixReqId ?? '未创建'} · 效果验证 ${p.effectVerified ? '通过' : '未完成'}`,
      route: `/production/problems?focus=${p.id}`,
      kind: '生产',
      source: p.id,
    })
  }
  for (const u of store.users) {
    const cap = store.capacity(u.id)
    if (cap.conflict > 0)
      list.push({
        id: `cap-${u.id}`,
        title: `容量冲突：${u.name} 缺口 ${cap.conflict}h`,
        meta: '2026-12-21 周 · 需资源调度预演与批准',
        route: '/resources',
        kind: '资源',
        source: '资源调度',
      })
  }
  return list
})
const filteredTodos = computed(() =>
  todoFilter.value === 'all' ? todos.value : todos.value.filter((t) => t.kind === todoFilter.value),
)

// ---------- 审批 ----------
const approvalFilter = ref('pending')
const comments = ref<Record<string, string>>({})
const filteredApprovals = computed(() =>
  store.approvals.filter(
    (a) => approvalFilter.value === 'all' || a.status === approvalFilter.value,
  ),
)
function approve(id: string) {
  report(store.approveApproval(id, comments.value[id] || '同意（模拟审批）'))
}
function reject(id: string) {
  report(store.rejectApproval(id, comments.value[id] || ''))
}

// ---------- 消息 ----------
const notifyFilter = ref('all')
const filteredNotifications = computed(() =>
  store.notifications.filter(
    (n) => notifyFilter.value === 'all' || (notifyFilter.value === 'unread' ? !n.read : n.read),
  ),
)
function openNotification(n: { id: string; objectType?: string; objectId?: string }) {
  store.toggleNotificationRead(n.id)
  if (n.objectType === 'requirement' && n.objectId) router.push(`/requirements/${n.objectId}`)
  else if (n.objectType === 'version' && n.objectId) router.push(`/versions/${n.objectId}`)
  else if (n.objectType === 'maintenance' && n.objectId)
    router.push(`/production/maintenance?focus=${n.objectId}`)
  else if (n.objectType === 'task' && n.objectId) router.push('/resources')
}

// ---------- AI 工作记录 ----------
const aiFilter = ref('all')
const aiKeyword = ref('')
const aiSelectedId = ref('')
const filteredAi = computed(() =>
  store.aiTasks.filter((t) => {
    if (aiFilter.value === 'pending' && !(t.status === 'completed' && t.decision === 'pending'))
      return false
    if (aiFilter.value === 'expired' && !store.isAiExpired(t)) return false
    if (
      aiFilter.value === 'abnormal' &&
      !(t.status === 'failed' || t.status === 'cancelled' || t.decision === 'rejected')
    )
      return false
    if (
      aiKeyword.value &&
      !`${t.id} ${t.title} ${t.targetId}`.toLowerCase().includes(aiKeyword.value.toLowerCase())
    )
      return false
    return true
  }),
)
const selectedAi = computed<AiTask | null>(
  () => filteredAi.value.find((t) => t.id === aiSelectedId.value) ?? filteredAi.value[0] ?? null,
)
function aiDecisionLabel(t: AiTask) {
  if (t.status === 'failed') return '失败'
  if (t.status === 'cancelled') return '已取消'
  if (store.isAiExpired(t)) return '已过期'
  return t.decision === 'pending'
    ? '待确认'
    : t.decision === 'adopted'
      ? '已采纳'
      : t.decision === 'partial'
        ? '部分采纳'
        : t.decision === 'rejected'
          ? '已驳回'
          : '已过期'
}
function aiRoute(t: AiTask) {
  if (t.targetType === 'requirement') return `/requirements/${t.targetId}?tab=ai`
  if (t.targetType === 'version') return `/versions/${t.targetId}?tab=ai`
  if (t.targetType === 'code') return '/code-review?section=issues'
  return '/production/retro'
}
const aiTargetType = ref<'requirement' | 'version' | 'production'>('requirement')
const aiTargetId = ref('REQ-2026-001')
const aiType = ref<AiType>('question-detect')
const aiTargets = computed(() =>
  aiTargetType.value === 'requirement'
    ? store.requirements.map((r) => ({ value: r.id, label: `${r.id} ${r.title}` }))
    : aiTargetType.value === 'version'
      ? store.versions.map((v) => ({ value: v.id, label: `${v.id} ${v.window}` }))
      : store.problems.map((p) => ({ value: p.id, label: `${p.id} ${p.title}` })),
)
const typeOptions: { value: AiType; label: string }[] = [
  { value: 'question-detect', label: '识别需求疑问' },
  { value: 'minutes-analyze', label: '分析沟通纪要与歧义' },
  { value: 'spec-generate', label: '生成规格与验收标准候选' },
  { value: 'spec-diff', label: '规格差异候选' },
  { value: 'feasibility', label: '可行性与立项材料候选' },
  { value: 'task-split', label: '任务拆解候选' },
  { value: 'design-draft', label: '技术设计候选草稿' },
  { value: 'design-coverage', label: '设计覆盖检查' },
  { value: 'dev-context', label: '实施上下文与代码候选' },
  { value: 'code-review', label: 'Review 复核建议' },
  { value: 'test-cases', label: '测试用例候选' },
  { value: 'sit-regression', label: '测试覆盖与回归建议' },
  { value: 'uat-scenarios', label: '业务验收场景候选' },
  { value: 'prep-materials', label: '交付范围与材料缺件分析' },
  { value: 'verify-analyze', label: '验证差异与缺口分析' },
  { value: 'close-summary', label: '需求总结与知识改进候选' },
  { value: 'version-readiness', label: '版本就绪风险' },
  { value: 'team-advice', label: '人员推荐与培养建议' },
  { value: 'maintenance-plan', label: '维护方案与回退候选' },
  { value: 'retro', label: '复盘行动候选' },
]
function onTypeTarget(v: unknown) {
  aiTargetType.value = String(v) as 'requirement' | 'version' | 'production'
  aiTargetId.value = aiTargets.value[0]?.value ?? ''
  aiType.value =
    aiTargetType.value === 'version'
      ? 'version-readiness'
      : aiTargetType.value === 'production'
        ? 'retro'
        : 'question-detect'
}
function runAi(mode?: 'failed' | 'cancelled') {
  const res = mode
    ? store.simulateTerminalAi(aiType.value, aiTargetType.value, aiTargetId.value, mode)
    : store.runAi(aiType.value, aiTargetType.value, aiTargetId.value)
  report(res)
  aiSelectedId.value = store.aiTasks[0]?.id ?? ''
}
</script>

<template>
  <div>
    <PageHeader
      title="全局协作"
      description="统一待办、审批、消息与 AI 工作记录的完整办理页；抽屉用于快捷查看，完整页支持筛选、批量与源对象下钻。"
    >
      <template #actions>
        <Tabs v-model="panel">
          <TabsList class="flex h-auto flex-wrap"
            ><TabsTrigger value="todos" class="gap-1"><Inbox class="size-4" />待办</TabsTrigger
            ><TabsTrigger value="approvals" class="gap-1"
              ><ClipboardCheck class="size-4" />审批</TabsTrigger
            ><TabsTrigger value="notifications" class="gap-1"
              ><Bell class="size-4" />消息</TabsTrigger
            ><TabsTrigger value="ai" class="gap-1"
              ><Sparkles class="size-4" />AI 记录</TabsTrigger
            ></TabsList
          >
        </Tabs>
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <!-- 待办 -->
      <template v-if="panel === 'todos'">
        <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
          <Badge variant="outline"
            >当前模拟角色：{{ store.currentUser.name }} · {{ store.currentUser.roleLabel }}</Badge
          >
          <Button
            v-for="f in [
              { v: 'all', l: `全部 ${todos.length}` },
              { v: '审批', l: '审批' },
              { v: '答复', l: '疑问答复' },
              { v: '确认', l: '疑问确认' },
              { v: '整改', l: '整改' },
              { v: '复核', l: '复核' },
              { v: '生产', l: '生产' },
              { v: '维护', l: '维护' },
              { v: '资源', l: '资源' },
            ]"
            :key="f.v"
            size="sm"
            :variant="todoFilter === f.v ? 'default' : 'outline'"
            class="h-8 text-xs"
            @click="todoFilter = f.v"
            >{{ f.l }}</Button
          >
          <span class="ml-auto text-xs text-muted-foreground"
            >点击进入源对象当前阶段办理；办结以源对象实际结果为准</span
          >
        </div>
        <Card>
          <CardContent class="pt-4">
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>类型</TableHead><TableHead>待办事项</TableHead
                  ><TableHead>来源 / 状态说明</TableHead
                  ><TableHead class="text-right">办理</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="t in filteredTodos" :key="t.id">
                  <TableCell
                    ><Badge variant="outline">{{ t.kind }}</Badge></TableCell
                  >
                  <TableCell class="font-medium">{{ t.title }}</TableCell>
                  <TableCell class="max-w-[360px] text-xs text-muted-foreground">{{
                    t.meta
                  }}</TableCell>
                  <TableCell class="text-right"
                    ><Button size="sm" variant="outline" @click="router.push(t.route)"
                      >前往源对象 <ExternalLink class="size-3.5" /></Button
                  ></TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <EmptyState
              v-if="!filteredTodos.length"
              class="mt-4"
              title="当前筛选下没有待办"
              description="可切换筛选或模拟角色；历史办结记录保留在源对象。"
            />
          </CardContent>
        </Card>
      </template>

      <!-- 审批 -->
      <template v-else-if="panel === 'approvals'">
        <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
          <Button
            v-for="f in [
              { v: 'pending', l: '待办理' },
              { v: 'approved', l: '已批准' },
              { v: 'rejected', l: '已拒绝' },
              { v: 'all', l: '全部' },
            ]"
            :key="f.v"
            size="sm"
            :variant="approvalFilter === f.v ? 'default' : 'outline'"
            class="h-8 text-xs"
            @click="approvalFilter = f.v"
            >{{ f.l }}</Button
          >
          <span class="ml-auto text-xs text-muted-foreground"
            >当前角色 {{ store.currentUser.name }} ·
            {{ store.currentUser.roleLabel }}；必要角色与职责分离在批准时校验</span
          >
        </div>
        <div class="flex flex-col gap-3">
          <Card v-for="ap in filteredApprovals" :key="ap.id">
            <CardHeader class="pb-2">
              <div class="flex flex-wrap items-center gap-2">
                <CardTitle class="text-base">{{ ap.id }} · {{ ap.title }}</CardTitle
                ><StatusBadge
                  :status="
                    ap.status === 'pending'
                      ? '待审批'
                      : ap.status === 'approved'
                        ? '已批准'
                        : '已拒绝'
                  "
                /><Badge variant="outline">需要角色 {{ ap.requiredRole }}</Badge
                ><Badge
                  v-if="ap.status === 'pending' && ap.requiredRole === store.role"
                  variant="default"
                  >当前角色可办理</Badge
                >
              </div>
              <CardDescription
                >源对象 {{ ap.objectLabel }} · 申请人 {{ ap.requestedBy }} ·
                {{ ap.requestedAt }}</CardDescription
              >
            </CardHeader>
            <CardContent class="flex flex-col gap-3 text-sm">
              <div class="rounded-md border p-3 text-xs">
                <span class="font-medium text-foreground">办理说明与当前依据：</span>{{ ap.detail }}
              </div>
              <div class="flex flex-wrap gap-1 text-xs">
                <Badge variant="secondary"
                  >当前基线：{{
                    ap.onApprove?.startsWith('scope') || ap.onApprove?.startsWith('reversion')
                      ? store.versions.find((v) => v.id === ap.objectId)?.programBaseline ||
                        store.versionBaseline(store.versions.find((v) => v.id === ap.objectId)!)
                      : '见源对象'
                  }}</Badge
                >
                <Badge variant="outline">证据与整改入口在源对象查看</Badge>
              </div>
              <template v-if="ap.status === 'pending'">
                <Textarea
                  v-model="comments[ap.id]"
                  rows="2"
                  class="text-xs"
                  placeholder="审批意见（驳回必填原因）"
                />
                <div class="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    :disabled="ap.requiredRole !== store.role"
                    @click="approve(ap.id)"
                    ><Check class="size-4" /> 批准</Button
                  >
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="ap.requiredRole !== store.role"
                    @click="reject(ap.id)"
                    >驳回</Button
                  >
                  <Button
                    size="sm"
                    variant="ghost"
                    @click="
                      router.push(
                        ap.objectType === 'version'
                          ? `/versions/${ap.objectId}`
                          : ap.objectType === 'maintenance'
                            ? `/production/maintenance?focus=${ap.objectId}`
                            : ap.objectType === 'requirement'
                              ? `/requirements/${ap.objectId}`
                              : '/planning',
                      )
                    "
                    >查看源对象</Button
                  >
                  <span
                    v-if="ap.requiredRole !== store.role"
                    class="self-center text-xs text-muted-foreground"
                    >需切换为 {{ ap.requiredRole }} 角色后办理；当前尝试会被模拟权限阻止。</span
                  >
                </div>
              </template>
              <div v-else class="text-xs text-muted-foreground">
                办理人 {{ ap.decidedBy }} · {{ ap.decidedAt }} · 意见：{{ ap.comment }}
              </div>
            </CardContent>
          </Card>
          <EmptyState v-if="!filteredApprovals.length" title="当前筛选下没有审批事项" />
        </div>
      </template>

      <!-- 消息 -->
      <template v-else-if="panel === 'notifications'">
        <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
          <Button
            v-for="f in [
              { v: 'all', l: '全部' },
              { v: 'unread', l: '未读' },
              { v: 'read', l: '已读' },
            ]"
            :key="f.v"
            size="sm"
            :variant="notifyFilter === f.v ? 'default' : 'outline'"
            class="h-8 text-xs"
            @click="notifyFilter = f.v"
            >{{ f.l }}</Button
          >
          <Button
            size="sm"
            variant="outline"
            class="h-8 text-xs"
            @click="store.markAllNotificationsRead()"
            >全部标为已读</Button
          >
          <span class="ml-auto text-xs text-muted-foreground"
            >消息已读不等于办理完成；按源关系、权限与状态推送</span
          >
        </div>
        <div class="flex flex-col gap-2">
          <div
            v-for="n in filteredNotifications"
            :key="n.id"
            class="flex flex-wrap items-start gap-3 rounded-lg border p-3 text-sm"
            :class="n.read ? 'opacity-70' : ''"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-medium">{{ n.title }}</span><StatusBadge
                  v-if="n.tone === 'warning'"
                  status="待确认"
                /><Badge v-if="!n.read" variant="destructive">未读</Badge
                ><span class="text-xs text-muted-foreground">{{ n.at }}</span>
              </div>
              <div class="mt-1 text-xs text-muted-foreground">{{ n.body }}</div>
              <div class="mt-1 text-xs">
                来源：{{ n.objectType ?? '系统' }} {{ n.objectId ?? '' }}
              </div>
            </div>
            <div class="flex gap-2">
              <Button size="sm" variant="outline" @click="store.toggleNotificationRead(n.id)">{{
                n.read ? '标为未读' : '标为已读'
              }}</Button>
              <Button size="sm" variant="outline" @click="openNotification(n)">前往源对象</Button>
            </div>
          </div>
          <EmptyState v-if="!filteredNotifications.length" title="没有符合条件的消息" />
        </div>
      </template>

      <!-- AI 记录 -->
      <template v-else>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm">新建 AI 模拟任务（先选择授权目标）</CardTitle
            ><CardDescription
              >无当前对象上下文时先选择授权目标与合法材料；任务状态、输入版本与输出记录统一保存。</CardDescription
            ></CardHeader
          >
          <CardContent class="flex flex-col gap-2">
            <div class="grid gap-2 sm:grid-cols-3">
              <Select :model-value="aiTargetType" @update:model-value="onTypeTarget"
                ><SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem value="requirement">需求对象</SelectItem
                  ><SelectItem value="version">版本对象</SelectItem
                  ><SelectItem value="production">生产问题</SelectItem></SelectContent
                ></Select
              >
              <Select v-model="aiTargetId"
                ><SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem v-for="t in aiTargets" :key="t.value" :value="t.value">{{
                    t.label
                  }}</SelectItem></SelectContent
                ></Select
              >
              <Select v-model="aiType"
                ><SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem v-for="o in typeOptions" :key="o.value" :value="o.value">{{
                    o.label
                  }}</SelectItem></SelectContent
                ></Select
              >
            </div>
            <div class="flex flex-wrap gap-2">
              <Button size="sm" :disabled="!store.can('ai.run')" @click="runAi()"
                ><Sparkles class="size-4" /> 运行模拟任务</Button
              >
              <Button
                size="sm"
                variant="outline"
                :disabled="!store.can('ai.run')"
                @click="runAi('failed')"
                >模拟失败</Button
              >
              <Button
                size="sm"
                variant="outline"
                :disabled="!store.can('ai.run')"
                @click="runAi('cancelled')"
                >模拟取消</Button
              >
              <span class="self-center text-xs text-muted-foreground"
                >AI 不能代替审批、正式门禁、Git 提交、业务验证或生产操作。</span
              >
            </div>
          </CardContent>
        </Card>

        <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
          <div class="relative w-56">
            <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input
              v-model="aiKeyword"
              class="h-9 pl-8"
              placeholder="搜索任务编号、标题、对象"
            />
          </div>
          <Button
            v-for="f in [
              { v: 'all', l: '全部' },
              { v: 'pending', l: '待确认' },
              { v: 'expired', l: '已过期' },
              { v: 'abnormal', l: '失败/取消/驳回' },
            ]"
            :key="f.v"
            size="sm"
            :variant="aiFilter === f.v ? 'default' : 'outline'"
            class="h-8 text-xs"
            @click="aiFilter = f.v"
            >{{ f.l }}</Button
          >
          <span class="ml-auto text-xs text-muted-foreground"
            >共 {{ filteredAi.length }} 条 AI 记录</span
          >
        </div>

        <div class="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div class="flex flex-col gap-2">
            <button
              v-for="t in filteredAi"
              :key="t.id"
              class="flex flex-col gap-1 rounded-md border p-3 text-left text-sm hover:bg-accent"
              :class="selectedAi?.id === t.id ? 'bg-accent' : 'bg-card'"
              @click="aiSelectedId = t.id"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="truncate font-medium">{{ t.title }}</span><StatusBadge
                  :status="aiDecisionLabel(t)"
                />
              </div>
              <span class="font-mono text-[11px] text-muted-foreground"
                >{{ t.id }} · 对象 {{ t.targetId }}</span
              >
              <span class="text-[11px] text-muted-foreground"
                >输入 {{ t.inputVersion }} · {{ t.actorName }} · {{ t.createdAt }}</span
              >
            </button>
            <EmptyState v-if="!filteredAi.length" title="没有符合条件的 AI 记录" />
          </div>
          <Card v-if="selectedAi">
            <CardHeader class="pb-3">
              <div class="flex flex-wrap items-center gap-2">
                <CardTitle class="text-base">{{ selectedAi.title }}</CardTitle><Badge
                  variant="outline"
                  >{{ selectedAi.id }}</Badge
                ><StatusBadge
                  :status="
                    selectedAi.status === 'completed'
                      ? '已完成'
                      : selectedAi.status === 'failed'
                        ? '失败'
                        : '已取消'
                  "
                /><StatusBadge :status="aiDecisionLabel(selectedAi)" />
              </div>
              <CardDescription
                >对象 {{ selectedAi.targetId }} · 阶段 {{ selectedAi.stageLabel }} · 输入版本
                {{ selectedAi.inputVersion }} · 执行人 {{ selectedAi.actorName }} ·
                {{ selectedAi.createdAt }}</CardDescription
              >
            </CardHeader>
            <CardContent class="flex flex-col gap-3 text-sm">
              <div
                v-if="store.isAiExpired(selectedAi)"
                class="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs text-destructive"
              >
                输入版本已过期：当前版本
                {{ store.contextVersion(selectedAi) }}，禁止直接采纳；需回到源对象基于新版本重建。
              </div>
              <div v-if="selectedAi.decision === 'rejected'" class="rounded-md border p-3 text-xs">
                <span class="font-medium">人工驳回原因：</span>{{ selectedAi.rejectReason }}
              </div>
              <div v-if="selectedAi.note" class="rounded-md border p-3 text-xs">
                {{ selectedAi.note }}
              </div>
              <div class="flex flex-wrap gap-1 text-xs">
                <span class="text-muted-foreground">合法材料：</span
                ><Badge v-for="m in selectedAi.materials" :key="m" variant="secondary">{{
                  m
                }}</Badge
                ><Badge variant="outline">用途/策略：仅候选</Badge>
              </div>
              <div
                v-for="o in selectedAi.outputs"
                :key="o.id"
                class="rounded-md border p-3 text-xs"
              >
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium text-foreground">{{ o.title }}</span><Badge
                    v-if="o.adopted"
                    variant="default"
                    >已采纳</Badge
                  >
                </div>
                <div class="mt-1">{{ o.detail }}</div>
                <div v-if="o.before || o.after" class="mt-2 grid gap-2 md:grid-cols-2">
                  <div class="rounded bg-muted/50 p-2">
                    <div class="text-muted-foreground">变更前</div>
                    {{ o.before }}
                  </div>
                  <div class="rounded border p-2">
                    <div class="text-muted-foreground">候选（变更后）</div>
                    {{ o.after }}
                  </div>
                </div>
                <div class="mt-2 flex flex-wrap gap-1">
                  <span class="text-muted-foreground">来源：</span
                  ><Badge v-for="s in o.sources" :key="s" variant="secondary">{{ s }}</Badge>
                </div>
                <div v-if="o.facts.length" class="mt-1">
                  <span class="text-muted-foreground">事实：</span>{{ o.facts.join('；') }}
                </div>
                <div v-if="o.assumptions.length" class="mt-1">
                  <span class="text-muted-foreground">假设：</span>{{ o.assumptions.join('；') }}
                </div>
                <div v-if="o.gaps.length" class="mt-1 text-destructive">
                  <span class="text-muted-foreground">缺证：</span>{{ o.gaps.join('；') }}
                </div>
              </div>
              <div
                v-if="!selectedAi.outputs.length"
                class="rounded-md border border-dashed p-3 text-xs text-muted-foreground"
              >
                未产生候选（失败/取消不伪造完成）。
              </div>
              <div class="flex flex-wrap gap-2">
                <Button size="sm" @click="router.push(aiRoute(selectedAi))"
                  >打开源对象 AI 工作区进行采纳/驳回 <ExternalLink class="size-3.5" /></Button
                ><Button size="sm" variant="outline" @click="router.push(aiRoute(selectedAi))"
                  >查看源产物与确认记录</Button
                >
              </div>
            </CardContent>
          </Card>
          <EmptyState
            v-else
            title="选择一条 AI 记录查看详情"
            description="左侧筛选任务记录；采纳与驳回须在源对象上下文中完成。"
          />
        </div>
      </template>
    </div>
  </div>
</template>
