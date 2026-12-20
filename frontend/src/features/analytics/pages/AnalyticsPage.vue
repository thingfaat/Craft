<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertTriangle } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { STAGES } from '@/types/workspace'

const router = useRouter()
const store = useWorkspaceData()
const tab = ref('rd')
const scope = ref('team')
const period = ref('2026-12')
const system = ref('all')

const audit = (title: string) => ({
  source: `来源：${title}（模拟聚合）`,
  time: '时点：2026-12-20 09:00 快照',
  denominator: '分母：当前授权范围内对象；缺值不计为 0',
  integrity: '数据完整性：合成示例，部分生产/工时证据缺失已标识',
})
const rdRows = computed(() =>
  store.requirements.filter((r) => system.value === 'all' || r.systemId === system.value),
)
const capacityRows = computed(() =>
  store.users.map((u) => ({
    u,
    cap: store.capacity(u.id),
    actual: store.tasks.filter((t) => t.ownerId === u.id).reduce((s, t) => s + t.actualH, 0),
    taskCount: store.tasks.filter((t) => t.ownerId === u.id).length,
  })),
)
const aiStats = computed(() => ({
  total: store.aiTasks.length,
  completed: store.aiTasks.filter((t) => t.status === 'completed').length,
  failed: store.aiTasks.filter((t) => t.status === 'failed' || t.status === 'cancelled').length,
  adopted: store.aiTasks.filter((t) => t.decision === 'adopted' || t.decision === 'partial').length,
  rejected: store.aiTasks.filter((t) => t.decision === 'rejected').length,
  pending: store.aiTasks.filter((t) => t.decision === 'pending' && t.status === 'completed').length,
  expired: store.aiTasks.filter((t) => store.isAiExpired(t)).length,
}))
const stageCounts = computed(() =>
  STAGES.map((s) => ({
    ...s,
    count: store.requirements.filter((r) => r.currentStage === s.key).length,
  })),
)
function aiRoute(t: { targetType: string; targetId: string }) {
  if (t.targetType === 'requirement') return `/requirements/${t.targetId}?tab=ai`
  if (t.targetType === 'version') return `/versions/${t.targetId}?tab=ai`
  if (t.targetType === 'code') return '/code-review?section=issues'
  return '/production/retro'
}
</script>

<template>
  <div>
    <PageHeader
      title="管理分析"
      description="研发交付、团队效能、质量、版本考核、生产稳定性、AI 提效统一分析；显示来源时点、分母、数据完整性与明细下钻。"
    >
      <template #actions
        ><Badge variant="outline">指标版本 v1.0</Badge
        ><Badge variant="outline">时点 2026-12-20 09:00</Badge></template
      >
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <Select v-model="scope"
          ><SelectTrigger class="h-9 w-[150px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="team">空间：研发一组</SelectItem
            ><SelectItem value="all">空间：多系统综合</SelectItem
            ><SelectItem value="personal">空间：个人</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="period"
          ><SelectTrigger class="h-9 w-[130px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="2026-12">2026-12</SelectItem
            ><SelectItem value="2026-Q4">2026 Q4</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="system"
          ><SelectTrigger class="h-9 w-[150px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部系统</SelectItem
            ><SelectItem v-for="s in store.systems" :key="s.id" :value="s.id">{{
              s.name
            }}</SelectItem></SelectContent
          ></Select
        >
        <span class="ml-auto text-xs text-muted-foreground"
          >缺值不按 0 处理；候选阈值不当作已证实；AI 效果不自动用于绩效排名</span
        >
      </div>
      <Tabs v-model="tab">
        <TabsList class="flex h-auto w-full flex-wrap justify-start"
          ><TabsTrigger value="rd">研发交付</TabsTrigger
          ><TabsTrigger value="team">团队效能</TabsTrigger
          ><TabsTrigger value="quality">质量</TabsTrigger
          ><TabsTrigger value="version">版本考核</TabsTrigger
          ><TabsTrigger value="production">生产稳定性</TabsTrigger
          ><TabsTrigger value="ai">AI 提效</TabsTrigger></TabsList
        >
      </Tabs>

      <!-- 研发交付 -->
      <template v-if="tab === 'rd'">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>在途需求</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{ rdRows.length }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground">来源：需求管理</CardContent></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>部分交付</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                rdRows.filter((r) => r.delivery === '部分交付').length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >交付状态独立于阶段</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>阻断 / 受阻需求</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                rdRows.filter((r) => r.quality === '阻断').length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >来源：质量中心门禁</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>阶段停留（最长）</CardDescription
              ><CardTitle class="text-lg"
                >{{ stageCounts.slice().sort((a, b) => b.count - a.count)[0]?.label }}
                {{ stageCounts.slice().sort((a, b) => b.count - a.count)[0]?.count }}</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >来源：需求生命周期</CardContent
            ></Card
          >
        </div>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm">需求阶段分布与里程碑偏差（点击下钻源需求）</CardTitle
            ><CardDescription
              >{{ audit('需求管理').source }} · {{ audit('需求管理').time }} ·
              {{ audit('需求管理').denominator }}</CardDescription
            ></CardHeader
          >
          <CardContent class="flex flex-col gap-3">
            <div class="grid grid-cols-4 gap-2 sm:grid-cols-6 xl:grid-cols-11">
              <button
                v-for="s in stageCounts"
                :key="s.key"
                class="rounded-md border p-2 text-left hover:bg-accent"
                @click="router.push({ path: '/requirements', query: { stage: s.key } })"
              >
                <div class="truncate text-[11px] text-muted-foreground">{{ s.label }}</div>
                <div class="text-lg font-semibold tabular-nums">{{ s.count }}</div>
              </button>
            </div>
            <div class="rounded-md border">
              <Table>
                <TableHeader
                  ><TableRow
                    ><TableHead>需求</TableHead><TableHead>当前阶段</TableHead
                    ><TableHead>计划完成</TableHead><TableHead>候选版本</TableHead
                    ><TableHead>交付</TableHead><TableHead>质量</TableHead
                    ><TableHead>明细下钻</TableHead></TableRow
                  ></TableHeader
                >
                <TableBody>
                  <TableRow v-for="r in rdRows" :key="r.id">
                    <TableCell class="text-sm font-medium">{{ r.id }} {{ r.title }}</TableCell>
                    <TableCell
                      ><Badge variant="outline">{{
                        store.stageLabel(r.currentStage)
                      }}</Badge></TableCell
                    >
                    <TableCell class="text-xs tabular-nums">{{ r.plannedEnd }}</TableCell>
                    <TableCell class="text-xs">{{
                      r.candidateVersions.join('、') || '未指定'
                    }}</TableCell>
                    <TableCell><StatusBadge :status="r.delivery" /></TableCell>
                    <TableCell><StatusBadge :status="r.quality" /></TableCell>
                    <TableCell
                      ><button
                        class="text-xs underline-offset-4 hover:underline"
                        @click="router.push(`/requirements/${r.id}`)"
                      >
                        查看需求源对象
                      </button></TableCell
                    >
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </template>

      <!-- 团队效能 -->
      <template v-else-if="tab === 'team'">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>周可用容量合计</CardDescription
              ><CardTitle class="text-2xl tabular-nums"
                >{{
                  capacityRows.reduce(
                    (s, r) => s + (r.cap.standard - r.cap.unavailable - r.cap.reserve),
                    0,
                  )
                }}h</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >标准扣除不可用与运维预留</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>已分配（计划）</CardDescription
              ><CardTitle class="text-2xl tabular-nums"
                >{{ capacityRows.reduce((s, r) => s + r.cap.allocated, 0) }}h</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground">来源：资源调度</CardContent></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>实际投入（登记）</CardDescription
              ><CardTitle class="text-2xl tabular-nums"
                >{{ capacityRows.reduce((s, r) => s + r.actual, 0) }}h</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >来源：任务叶节点投入</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>容量缺口</CardDescription
              ><CardTitle class="text-2xl tabular-nums"
                >{{ capacityRows.reduce((s, r) => s + r.cap.conflict, 0) }}h</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >缺口在资源调度处置</CardContent
            ></Card
          >
        </div>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm">团队投入与容量（估算与实际分列）</CardTitle
            ><CardDescription
              >{{ audit('资源调度 / 任务实际投入').source }} ·
              {{ audit('资源调度 / 任务实际投入').denominator }}</CardDescription
            ></CardHeader
          >
          <CardContent>
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>人员</TableHead><TableHead>角色</TableHead
                  ><TableHead>可用容量</TableHead><TableHead>已分配</TableHead
                  ><TableHead>剩余/缺口</TableHead><TableHead>实际投入</TableHead
                  ><TableHead>任务数</TableHead><TableHead>下钻</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="r in capacityRows" :key="r.u.id">
                  <TableCell class="font-medium">{{ r.u.name }}</TableCell><TableCell
                    class="text-xs"
                    >{{ r.u.roleLabel }}</TableCell
                  >
                  <TableCell class="tabular-nums"
                    >{{ r.cap.standard - r.cap.unavailable - r.cap.reserve }}h</TableCell
                  ><TableCell class="tabular-nums">{{ r.cap.allocated }}h</TableCell>
                  <TableCell
                    class="tabular-nums"
                    :class="r.cap.remaining < 0 ? 'font-semibold text-destructive' : ''"
                    >{{ r.cap.remaining }}h</TableCell
                  >
                  <TableCell class="tabular-nums"
                    >{{ r.actual }}h
                    <span class="text-[11px] text-muted-foreground">（登记口径）</span></TableCell
                  >
                  <TableCell class="tabular-nums">{{ r.taskCount }}</TableCell>
                  <TableCell
                    ><button
                      class="text-xs underline-offset-4 hover:underline"
                      @click="router.push({ path: '/team', query: { focus: r.u.id } })"
                    >
                      查看人员档案
                    </button></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </template>

      <!-- 质量 -->
      <template v-else-if="tab === 'quality'">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>门禁阻断</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                store.gates.filter((g) => g.status === '阻断').length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground">来源：质量中心</CardContent></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>门禁通过</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                store.gates.filter((g) => g.status === '通过').length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >不适用/豁免不计为通过</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>Review 未关闭问题</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                store.requirements
                  .flatMap((r) => r.dev?.issues ?? [])
                  .filter((i) => i.status !== 'verified').length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >来源：代码审查专业空间</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>审查任务待执行/部分</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                store.reviewTasks.filter((t) => t.status !== '已完成').length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground">四层覆盖独立统计</CardContent></Card
          >
        </div>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm">质量门禁明细</CardTitle
            ><CardDescription
              >{{ audit('质量中心').source }} · {{ audit('质量中心').denominator }} ·
              {{ audit('质量中心').integrity }}</CardDescription
            ></CardHeader
          >
          <CardContent>
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>门禁</TableHead><TableHead>对象</TableHead><TableHead>规则</TableHead
                  ><TableHead>状态</TableHead><TableHead>阻断原因/证据</TableHead
                  ><TableHead>下钻</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="g in store.gates" :key="g.id">
                  <TableCell class="font-mono text-xs">{{ g.id }}</TableCell><TableCell>{{
                    g.objectId
                  }}</TableCell
                  ><TableCell class="text-sm">{{ g.rule }}</TableCell
                  ><TableCell><StatusBadge :status="g.status" /></TableCell
                  ><TableCell class="max-w-[260px] text-xs">{{ g.reason || g.evidence }}</TableCell>
                  <TableCell
                    ><button
                      class="text-xs underline-offset-4 hover:underline"
                      @click="router.push({ path: '/quality', query: { gate: g.id } })"
                    >
                      查看源检查
                    </button></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </template>

      <!-- 版本考核 -->
      <template v-else-if="tab === 'version'">
        <div class="rounded-md border p-3 text-xs text-muted-foreground">
          版本考核区分：原规则事实、正式认定与预测（各自独立）；预测不冒充正式认定，定版后变更保留历史考核记录。
        </div>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm">版本就绪事实与预测</CardTitle
            ><CardDescription
              >{{ audit('版本管理').source }} · {{ audit('版本管理').time }} ·
              {{ audit('版本管理').denominator }}</CardDescription
            ></CardHeader
          >
          <CardContent>
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>版本</TableHead><TableHead>窗口 / 方式</TableHead
                  ><TableHead>正式范围</TableHead><TableHead>就绪事实</TableHead
                  ><TableHead>阻断项</TableHead><TableHead>预测（非正式认定）</TableHead
                  ><TableHead>下钻</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="v in store.versions" :key="v.id">
                  <TableCell class="font-medium">{{ v.id }}</TableCell><TableCell class="text-xs"
                    >{{ v.window }} · {{ v.method }}</TableCell
                  ><TableCell class="text-xs"
                    >{{ v.formalUnitIds.length }} 单元 /
                    {{ v.scopeLocked ? '已锁定' : '未锁定' }}</TableCell
                  >
                  <TableCell
                    ><StatusBadge :status="store.versionReady(v) ? '已就绪' : '未就绪'"
                  /></TableCell>
                  <TableCell class="max-w-[280px] text-xs text-destructive">{{
                    store.versionBlockers(v).join('；') || '无'
                  }}</TableCell>
                  <TableCell class="text-xs">{{
                    store.versionReady(v)
                      ? '按当前证据可按期'
                      : `存在 ${store.versionBlockers(v).length} 项阻断，按期风险高`
                  }}</TableCell>
                  <TableCell
                    ><button
                      class="text-xs underline-offset-4 hover:underline"
                      @click="router.push(`/versions/${v.id}`)"
                    >
                      查看版本源对象
                    </button></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </template>

      <!-- 生产稳定性 -->
      <template v-else-if="tab === 'production'">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>生产事件</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                store.incidents.length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >已恢复
              {{
                store.incidents.filter((i) => i.status === '已恢复' || i.status === '已关闭').length
              }}</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>根因已确认问题</CardDescription
              ><CardTitle class="text-2xl tabular-nums"
                >{{ store.problems.filter((p) => p.rootCauseStatus === '根因已确认').length }} /
                {{ store.problems.length }}</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >事件恢复不自动关闭根因</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>维护执行</CardDescription
              ><CardTitle class="text-lg"
                >{{ store.maintenances.filter((m) => m.execution.status !== '未执行').length }} /
                {{ store.maintenances.length }}</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >授权与复核有效才可执行</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>运维投入（登记）</CardDescription
              ><CardTitle class="text-2xl tabular-nums"
                >{{ store.users.reduce((s, u) => s + u.opsReserveHours, 0) }}h</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >周运维预留合计；实际工时缺证不按 0</CardContent
            ></Card
          >
        </div>
        <div class="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">事件与问题</CardTitle
              ><CardDescription
                >{{ audit('生产治理').source }} · {{ audit('生产治理').integrity }}</CardDescription
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="i in store.incidents"
                :key="i.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/production/incidents', query: { focus: i.id } })"
              >
                <span class="font-mono text-xs">{{ i.id }}</span><span class="font-medium">{{
                  i.title
                }}</span
                ><StatusBadge class="ml-auto" :status="i.status" />
              </button>
              <button
                v-for="p in store.problems"
                :key="p.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/production/problems', query: { focus: p.id } })"
              >
                <span class="font-mono text-xs">{{ p.id }}</span><span class="font-medium">{{
                  p.title
                }}</span
                ><StatusBadge
                  class="ml-auto"
                  :status="p.rootCauseStatus === '根因已确认' ? '根因已确认' : '待确认'"
                />
              </button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"><CardTitle class="text-sm">维护与复盘</CardTitle></CardHeader>
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="m in store.maintenances"
                :key="m.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/production/maintenance', query: { focus: m.id } })"
              >
                <span class="font-mono text-xs">{{ m.id }}</span><span class="font-medium">{{
                  m.title
                }}</span
                ><StatusBadge class="ml-auto" :status="m.authStatus" />
              </button>
              <button
                v-for="r in store.retros"
                :key="r.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push('/production/retro')"
              >
                <span class="font-mono text-xs">{{ r.id }}</span><span class="font-medium">{{
                  r.title
                }}</span
                ><StatusBadge class="ml-auto" :status="r.status" />
              </button>
              <p class="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
                <AlertTriangle
                  class="mt-0.5 size-3.5 shrink-0"
                />复发与效果需在后续版本/事件中持续跟踪；当前无足够观察数据。
              </p>
            </CardContent>
          </Card>
        </div>
      </template>

      <!-- AI 提效 -->
      <template v-else>
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>AI 任务总数</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{ aiStats.total }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >完成 {{ aiStats.completed }} · 失败/取消 {{ aiStats.failed }}</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>已采纳 / 部分采纳</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                aiStats.adopted
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >仅采纳内容进入源草稿</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>人工驳回 / 过期</CardDescription
              ><CardTitle class="text-2xl tabular-nums"
                >{{ aiStats.rejected }} / {{ aiStats.expired }}</CardTitle
              ></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >保留原因与输入版本</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>待人工确认</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                aiStats.pending
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >不自动执行任何源操作</CardContent
            ></Card
          >
        </div>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm"
              >AI 工作记录与采纳情况（同场景任务时间/重复输入缺测，不伪造数据）</CardTitle
            ><CardDescription
              >{{ audit('AI 工作记录').source }} · 缺证：任务耗时与重复输入减少量尚未测量，不显示为
              0；AI 效果不自动用于绩效排名。</CardDescription
            ></CardHeader
          >
          <CardContent>
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>任务</TableHead><TableHead>场景</TableHead><TableHead>对象</TableHead
                  ><TableHead>输入版本</TableHead><TableHead>状态</TableHead
                  ><TableHead>人工确认</TableHead><TableHead>下钻</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="t in store.aiTasks" :key="t.id">
                  <TableCell class="font-mono text-xs">{{ t.id }}</TableCell><TableCell
                    class="text-sm"
                    >{{ t.title }}</TableCell
                  ><TableCell class="text-xs">{{ t.targetId }}</TableCell>
                  <TableCell class="font-mono text-xs"
                    >{{ t.inputVersion }}
                    <Badge v-if="store.isAiExpired(t)" variant="outline">已过期</Badge></TableCell
                  >
                  <TableCell
                    ><StatusBadge
                      :status="
                        t.status === 'completed'
                          ? '已完成'
                          : t.status === 'failed'
                            ? '失败'
                            : '已取消'
                      "
                  /></TableCell>
                  <TableCell
                    ><StatusBadge
                      :status="
                        t.decision === 'pending'
                          ? '待确认'
                          : t.decision === 'adopted'
                            ? '已采纳'
                            : t.decision === 'partial'
                              ? '部分采纳'
                              : t.decision === 'rejected'
                                ? '已驳回'
                                : '已过期'
                      "
                  /></TableCell>
                  <TableCell
                    ><button
                      class="text-xs underline-offset-4 hover:underline"
                      @click="router.push(aiRoute(t))"
                    >
                      查看源记录
                    </button></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </template>
      <p class="text-xs text-muted-foreground">
        所有统计来自同一模拟数据层；快照版本、来源与数据完整性随指标展示，缺失数据不以 0 代替。
      </p>
    </div>
  </div>
</template>
