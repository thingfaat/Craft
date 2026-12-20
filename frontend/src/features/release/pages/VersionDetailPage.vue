<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertTriangle,
  Check,
  CircleCheck,
  ExternalLink,
  History,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
} from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import ApprovalInline from '@/features/collaboration/components/ApprovalInline.vue'
import ConfirmButton from '@/components/shared/ConfirmButton.vue'
import AiWorkbench from '@/features/ai/components/AiWorkbench.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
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
import type { AiType, VersionNodeKey } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const v = computed(() => store.versions.find((x) => x.id === String(route.params.id)))

const nodeOrder: VersionNodeKey[] = [
  'plan',
  'prep',
  'program',
  'material',
  'test',
  'itsm',
  'reversion',
  'execute',
  'verify',
  'close',
]
const selectedNode = ref<VersionNodeKey>((route.query.node as VersionNodeKey) || 'plan')
watch(
  () => route.query.node,
  (n) => {
    if (n && nodeOrder.includes(n as VersionNodeKey)) selectedNode.value = n as VersionNodeKey
  },
)
function selectNode(key: VersionNodeKey) {
  selectedNode.value = key
  router.replace({ query: { ...route.query, node: key } })
}
const tab = computed({
  get: () => String(route.query.tab ?? 'workspace'),
  set: (val) =>
    router.replace({ query: { ...route.query, tab: val === 'workspace' ? undefined : val } }),
})

interface ScopedUnit {
  unit: { id: string; name: string; versionId: string; status: string; scope: string }
  reqId: string
  reqTitle: string
  reqStage: string
  reqQuality: string
  sitPassed: boolean
  uatConfirmed: boolean
  prepReady: boolean
  materialsDone: number
  materialsTotal: number
}
function unitsFor(ids: string[]): ScopedUnit[] {
  const out: ScopedUnit[] = []
  for (const unitId of ids) {
    for (const r of store.requirements) {
      const u = r.prep?.units.find((x) => x.id === unitId)
      if (u)
        out.push({
          unit: u,
          reqId: r.id,
          reqTitle: r.title,
          reqStage: store.stageLabel(r.currentStage),
          reqQuality: r.quality,
          sitPassed: Boolean(r.sit?.passed),
          uatConfirmed: Boolean(r.uat?.confirmed),
          prepReady: Boolean(r.prep?.ready),
          materialsDone: r.prep?.materials.filter((m) => m.done).length ?? 0,
          materialsTotal: r.prep?.materials.length ?? 0,
        })
    }
  }
  return out
}
const formalUnits = computed(() => unitsFor(v.value?.formalUnitIds ?? []))
const candidateUnits = computed(() => unitsFor(v.value?.candidateUnitIds ?? []))
const notFormalCandidates = computed(() =>
  candidateUnits.value.filter((u) => !(v.value?.formalUnitIds ?? []).includes(u.unit.id)),
)
const baseline = computed(() => (v.value ? store.versionBaseline(v.value) : ''))
const authFingerprint = computed(() => (v.value ? store.versionAuthFingerprint(v.value) : ''))
const blockers = computed(() => (v.value ? store.versionBlockers(v.value) : []))
const ready = computed(() => (v.value ? store.versionReady(v.value) : false))
const versionGates = computed(() =>
  store.gates.filter((g) => g.objectType === 'version' && g.objectId === String(route.params.id)),
)
const node = computed(() => v.value?.nodes.find((n) => n.key === selectedNode.value))
const nodeLabel = computed(() => node.value?.label ?? '')
const nextNode = computed(() =>
  v.value?.nodes.find((n) => !['approved', 'done'].includes(n.status)),
)

const aiQuick: { type: AiType; label: string }[] = [
  { type: 'version-readiness', label: '分析版本就绪风险' },
]

const authNo = ref('AUTH-DEMO-2026-1201')
const execNote = ref('Runbook 步骤 RB-V1.2.0 执行完成（合成模拟记录）')
const rollbackNote = ref('已按回退步骤恢复上一程序版本与配置，补偿异常批次；等待重新授权与再次执行')
const reversionReason = ref('定版后范围代码新增提交，需基于新基线重定版并重新核验材料、测试与授权')
const materialNote = ref('调整投产脚本执行顺序与回退检查步骤（合成示例）')
type VerifyStatus = '待验证' | '通过' | '失败' | '延迟验证'
const verifyDraft = reactive<
  Record<string, { evidence: string; techStatus: VerifyStatus; bizStatus: VerifyStatus }>
>({})
watch(
  () => v.value?.execution?.status,
  (status) => {
    if (status !== '全部成功') {
      for (const key of Object.keys(verifyDraft)) delete verifyDraft[key]
    }
  },
)
function initDraft(unitId: string) {
  if (!verifyDraft[unitId])
    verifyDraft[unitId] = { evidence: '', techStatus: '待验证', bizStatus: '待验证' }
}
function setVerify(unitId: string) {
  initDraft(unitId)
  const d = verifyDraft[unitId]
  report(
    store.verifyVersionUnit(
      String(route.params.id),
      unitId,
      d.techStatus === '通过',
      d.bizStatus === '通过',
      d.evidence,
      d.techStatus,
      d.bizStatus,
    ),
  )
}
const removingUnitId = ref<string | null>(null)
const residualNote = ref('')
function openRemove(unitId: string) {
  removingUnitId.value = unitId
  residualNote.value = ''
}
function confirmRemove() {
  if (!v.value || !removingUnitId.value) return
  const ok = report(
    store.removeFromFormalScope(v.value.id, removingUnitId.value, residualNote.value),
  )
  if (ok) removingUnitId.value = null
}
function scopePending(unitId: string) {
  const id = v.value?.id ?? ''
  return store.approvals.some(
    (a) => a.status === 'pending' && (a.onApprove ?? '').startsWith(`scope:${id}:${unitId}:`),
  )
}
</script>

<template>
  <div v-if="v">
    <PageHeader
      :title="`${v.name} · ${v.method}投产窗口 ${v.window}`"
      :description="`${store.systemName(v.systemId)} · 版本负责人 ${store.userName(v.ownerId)} · 当前状态 ${v.status}`"
    >
      <template #actions>
        <Button
          variant="outline"
          size="sm"
          @click="
            route.query.from ? router.push(String(route.query.from)) : router.push('/versions')
          "
          >返回版本列表</Button
        >
        <Button variant="outline" size="sm" @click="router.push('/calendar')">投产日历</Button>
        <Button variant="outline" size="sm" @click="tab = 'ai'"
          ><Sparkles class="size-4" /> AI 就绪分析</Button
        >
      </template>
    </PageHeader>

    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">就绪状态</div>
          <div class="mt-1"><StatusBadge :status="ready ? '已就绪' : '未就绪'" /></div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">正式范围</div>
          <div class="mt-1 flex items-center gap-1">
            <Badge variant="outline">{{ v.formalUnitIds.length }} 个单元</Badge
            ><StatusBadge :status="v.scopeLocked ? '已锁定' : '未锁定'" />
          </div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">程序定版</div>
          <div class="mt-1">
            <StatusBadge
              :status="
                v.programApproved && v.programApprovedBaseline === baseline
                  ? '已批准'
                  : v.programBaseline
                    ? '失效'
                    : '待检查'
              "
            />
          </div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">材料定版</div>
          <div class="mt-1">
            <StatusBadge
              :status="
                v.materialApproved && v.materialApprovedVersion === v.materialVersion
                  ? '已批准'
                  : '待检查'
              "
            />
          </div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">测试定版</div>
          <div class="mt-1"><StatusBadge :status="v.testApproved ? '已批准' : '待检查'" /></div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">ITSM 授权</div>
          <div class="mt-1">
            <StatusBadge
              :status="
                v.itsm.status === '已授权'
                  ? v.itsm.authBaseline === authFingerprint
                    ? '已授权'
                    : '失效'
                  : v.itsm.status
              "
            />
          </div>
        </div>
      </div>

      <Card :class="blockers.length ? 'border-destructive/40' : ''">
        <CardHeader class="pb-2">
          <div class="flex flex-wrap items-center gap-2">
            <CardTitle class="text-sm">就绪与阻断事项</CardTitle>
            <StatusBadge :status="ready ? '已就绪' : '未就绪'" />
            <span class="ml-auto text-xs text-muted-foreground"
              >当前基线：{{ baseline }} · 下一节点：{{
                nextNode ? `${nextNode.label}（${nextNode.date}）` : '无'
              }}</span
            >
          </div>
        </CardHeader>
        <CardContent class="text-sm">
          <div v-if="blockers.length" class="flex flex-wrap gap-2">
            <Badge
              v-for="b in blockers"
              :key="b"
              variant="outline"
              class="border-destructive/40 text-destructive"
              >{{ b }}</Badge
            >
          </div>
          <div v-else class="flex items-center gap-2 text-sm">
            <CircleCheck class="size-4" /> 三项定版与 ITSM 授权均有效，可登记模拟投产执行。
          </div>
        </CardContent>
      </Card>

      <!-- 节点导航 -->
      <div class="rounded-lg border p-2">
        <ScrollArea orientation="horizontal" class="w-full pb-1">
          <div class="flex min-w-max gap-1">
            <button
              v-for="(n, idx) in v.nodes"
              :key="n.key"
              class="flex min-w-[96px] flex-1 flex-col items-start gap-1 rounded-md border px-2.5 py-2 text-left text-xs transition-colors"
              :class="selectedNode === n.key ? 'border-primary bg-accent' : 'hover:bg-accent'"
              @click="selectNode(n.key)"
            >
              <div class="flex w-full items-center gap-1.5">
                <span class="text-muted-foreground">{{ idx + 1 }}</span><span
                  class="truncate font-medium"
                  >{{ n.label }}</span
                ><span
                  v-if="n.status === 'approved' || n.status === 'done'"
                  class="ml-auto size-2 rounded-full bg-primary"
                /><span
                  v-else-if="n.status === 'blocked' || n.status === 'invalid'"
                  class="ml-auto size-2 rounded-full bg-destructive"
                />
              </div>
              <span class="text-[11px] text-muted-foreground">{{ n.date }}</span>
            </button>
          </div>
        </ScrollArea>
      </div>

      <Tabs v-model="tab">
        <TabsList
          ><TabsTrigger value="workspace">节点工作区</TabsTrigger
          ><TabsTrigger value="ai">AI 助手</TabsTrigger
          ><TabsTrigger value="history">历史记录</TabsTrigger></TabsList
        >
      </Tabs>

      <div v-if="tab === 'ai'">
        <AiWorkbench target-type="version" :target-id="v.id" :quick-types="aiQuick" />
      </div>

      <Card v-else-if="tab === 'history'">
        <CardHeader
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><History class="size-4" /> 版本历史</CardTitle
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3">
          <div v-for="(h, i) in v.history" :key="i" class="border-l-2 pl-3 text-sm">
            <div class="flex flex-wrap gap-2">
              <span class="font-medium">{{ h.action }}</span><span
                class="text-xs text-muted-foreground"
                >{{ h.actor }} · {{ h.at }}</span
              >
            </div>
            <div class="text-xs text-muted-foreground">{{ h.detail }}</div>
          </div>
        </CardContent>
      </Card>

      <div v-else class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card>
          <CardHeader class="pb-3">
            <div class="flex flex-wrap items-center gap-2">
              <CardTitle class="text-base">{{ nodeLabel }} · 节点工作区</CardTitle>
              <StatusBadge
                :status="
                  node?.status === 'approved' || node?.status === 'done'
                    ? '已完成'
                    : node?.status === 'blocked' || node?.status === 'invalid'
                      ? '阻断'
                      : node?.status === 'in_progress'
                        ? '进行中'
                        : '待检查'
                "
              />
              <Badge variant="outline">{{ node?.date }}</Badge>
              <span class="ml-auto text-xs text-muted-foreground"
                >责任 {{ store.userName(node?.ownerId ?? '') }}</span
              >
            </div>
            <CardDescription>{{ node?.note }}</CardDescription>
          </CardHeader>
          <CardContent class="flex flex-col gap-4">
            <!-- 计划与范围 -->
            <template v-if="selectedNode === 'plan'">
              <div class="rounded-md border p-3 text-sm">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium">正式范围（{{ formalUnits.length }}）</span
                  ><Badge v-if="v.scopeLocked" variant="default">已批准锁定</Badge
                  ><Badge v-else variant="outline">未锁定</Badge>
                </div>
                <div class="mt-2">
                  <Table>
                    <TableHeader
                      ><TableRow
                        ><TableHead>交付单元</TableHead><TableHead>需求</TableHead
                        ><TableHead>需求阶段 / 质量</TableHead><TableHead>SIT / UAT</TableHead
                        ><TableHead>操作</TableHead></TableRow
                      ></TableHeader
                    >
                    <TableBody>
                      <TableRow v-for="u in formalUnits" :key="u.unit.id">
                        <TableCell
                          ><div class="font-mono text-xs">{{ u.unit.id }}</div>
                          <div class="text-xs text-muted-foreground">
                            {{ u.unit.name }}
                          </div></TableCell
                        >
                        <TableCell
                          ><RouterLink
                            :to="`/requirements/${u.reqId}`"
                            class="text-sm underline-offset-4 hover:underline"
                            >{{ u.reqId }}</RouterLink
                          >
                          <div class="text-xs text-muted-foreground">
                            {{ u.reqTitle }}
                          </div></TableCell
                        >
                        <TableCell
                          ><div class="flex flex-wrap gap-1">
                            <Badge variant="outline">{{ u.reqStage }}</Badge><StatusBadge
                              :status="u.reqQuality"
                            /></div
                        ></TableCell>
                        <TableCell class="text-xs"
                          ><StatusBadge :status="u.sitPassed ? '通过' : '待检查'" />
                          <StatusBadge :status="u.uatConfirmed ? '通过' : '待检查'"
                        /></TableCell>
                        <TableCell>
                          <Button
                            v-if="!v.scopeLocked"
                            size="sm"
                            variant="outline"
                            class="h-7 text-xs"
                            :disabled="!store.can('version.scope')"
                            @click="openRemove(u.unit.id)"
                            >移出（需残留核验）</Button
                          >
                          <span v-else class="text-xs text-muted-foreground">已锁定</span>
                          <div
                            v-if="v.residualChecks?.[u.unit.id]"
                            class="mt-1 text-[11px] text-muted-foreground"
                          >
                            已核验残留：{{ v.residualChecks[u.unit.id] }}
                          </div>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                <p class="mt-2 text-xs text-muted-foreground">
                  仅台账移除不足以证明实际代码移除；锁定后调整需走版本变更与重定版。
                </p>
              </div>
              <div class="rounded-md border p-3 text-sm">
                <div class="font-medium">候选范围（未纳入 {{ notFormalCandidates.length }}）</div>
                <div class="mt-2 flex flex-col gap-2">
                  <div
                    v-for="u in notFormalCandidates"
                    :key="u.unit.id"
                    class="flex flex-wrap items-center gap-2 rounded-md border p-2"
                  >
                    <span class="font-mono text-xs">{{ u.unit.id }}</span><span
                      class="flex-1 text-sm"
                      >{{ u.reqId }} · {{ u.reqTitle }}</span
                    >
                    <Badge variant="outline">{{ u.reqStage }}</Badge><StatusBadge
                      :status="u.reqQuality"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      :disabled="
                        v.scopeLocked || !store.can('version.scope') || scopePending(u.unit.id)
                      "
                      @click="report(store.addToFormalScope(v.id, u.unit.id))"
                      >{{ scopePending(u.unit.id) ? '纳入审批中' : '纳入正式范围' }}</Button
                    >
                  </div>
                  <div v-if="!notFormalCandidates.length" class="text-xs text-muted-foreground">
                    候选单元均已纳入正式范围。
                  </div>
                </div>
                <p class="mt-2 text-xs text-muted-foreground">
                  候选版本不等于正式纳入；纳入后锁定前仍可调整。
                </p>
              </div>
              <ApprovalInline :object-id="v.id" prefix="scope:" />
              <div class="flex flex-wrap items-center gap-2">
                <ConfirmButton
                  v-if="!v.scopeLocked"
                  title="确认批准并锁定正式范围？"
                  :description="`锁定后正式范围（${v.formalUnitIds.join('、') || '空'}）不再通过普通编辑调整；后续纳入/移出需走版本变更与代码核验，范围为空时不可锁定。`"
                  confirm-label="批准并锁定范围"
                  variant="default"
                  :disabled="v.scopeLocked || !store.can('version.scope')"
                  @confirm="report(store.lockScope(v.id))"
                  ><Lock class="size-4" /> 正式范围模拟批准并锁定</ConfirmButton
                ><Button v-else size="sm" disabled><Lock class="size-4" /> 正式范围已锁定</Button>
                <span v-if="v.scopeLocked" class="text-xs text-muted-foreground"
                  >范围已锁定于 {{ v.formalUnitIds.join('、') }}</span
                >
                <span v-else class="text-xs text-muted-foreground"
                  >需版本负责人（沈岚）批准锁定。</span
                >
              </div>
            </template>

            <!-- 交付准备 -->
            <template v-else-if="selectedNode === 'prep'">
              <div class="flex flex-col gap-2">
                <div
                  v-for="u in formalUnits"
                  :key="u.unit.id"
                  class="flex flex-wrap items-center gap-2 rounded-md border p-3 text-sm"
                >
                  <span class="font-mono text-xs">{{ u.unit.id }}</span><span class="font-medium">{{
                    u.reqId
                  }}</span
                  ><span class="text-muted-foreground">{{ u.reqTitle }}</span>
                  <Badge variant="outline" class="ml-auto"
                    >材料 {{ u.materialsDone }}/{{ u.materialsTotal }}</Badge
                  >
                  <StatusBadge :status="u.prepReady ? '已完成' : '待检查'" />
                  <Button
                    size="sm"
                    variant="outline"
                    class="h-7 text-xs"
                    @click="router.push(`/requirements/${u.reqId}?stage=prep`)"
                    >前往需求准备 <ExternalLink class="size-3"
                  /></Button>
                </div>
                <EmptyState
                  v-if="!formalUnits.length"
                  title="尚无正式范围"
                  description="请先在「计划与范围」确认正式范围并锁定。"
                />
              </div>
              <div class="rounded-md border p-3 text-xs text-muted-foreground">
                交付准备分析缺件、日期及人员冲突；正式投产以三类定版、ITSM 授权与验证为准。
              </div>
            </template>

            <!-- 程序定版 -->
            <template v-else-if="selectedNode === 'program'">
              <div class="grid gap-3 md:grid-cols-3 text-sm">
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">当前代码基线</div>
                  <div class="mt-1 font-mono text-xs">{{ baseline }}</div>
                </div>
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">定版状态</div>
                  <div class="mt-1">
                    <StatusBadge
                      :status="
                        v.programApproved && v.programApprovedBaseline === baseline
                          ? '已批准'
                          : v.programApproved
                            ? '失效'
                            : '待检查'
                      "
                    />
                  </div>
                </div>
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">定版基线 / 批准基线</div>
                  <div class="mt-1 text-xs">
                    {{ v.programBaseline || '未形成' }} /
                    {{ v.programApprovedBaseline || '未批准' }}
                  </div>
                </div>
              </div>
              <div>
                <div class="mb-2 text-sm font-medium">范围需求当前审查状态</div>
                <div class="flex flex-col gap-2">
                  <div
                    v-for="u in formalUnits"
                    :key="u.unit.id"
                    class="rounded-md border p-3 text-sm"
                  >
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-mono text-xs">{{ u.reqId }}</span><span
                        class="font-medium"
                        >{{ u.reqTitle }}</span
                      ><StatusBadge :status="u.reqQuality" /><span
                        class="ml-auto text-xs text-muted-foreground"
                        >{{
                          store.stageLabel(
                            store.requirements.find((r) => r.id === u.reqId)?.currentStage ??
                              'receive',
                          )
                        }}</span
                      >
                    </div>
                    <div class="mt-1 flex flex-wrap gap-1 text-xs">
                      <Badge
                        v-for="c in store.requirements.find((r) => r.id === u.reqId)?.dev
                          ?.commits ?? []"
                        :key="c.id"
                        variant="secondary"
                        >{{ c.id }} {{ c.baseline }}</Badge
                      >
                      <Badge
                        v-for="i in (
                          store.requirements.find((r) => r.id === u.reqId)?.dev?.issues ?? []
                        ).filter((x) => x.status !== 'verified')"
                        :key="i.id"
                        variant="destructive"
                        >{{ i.id }} {{ i.status === 'open' ? '未整改' : '待复核' }}</Badge
                      >
                    </div>
                  </div>
                  <div v-if="!formalUnits.length" class="text-xs text-muted-foreground">
                    正式范围为空。
                  </div>
                </div>
              </div>
              <div
                v-if="v.programApproved && v.programApprovedBaseline !== baseline"
                class="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
              >
                <AlertTriangle class="mt-0.5 size-4 text-destructive" />
                <div>
                  <div class="font-medium text-destructive">定版后基线变化，旧程序定版已失效</div>
                  <div class="text-xs text-muted-foreground">
                    需在「重定版」节点提交申请，经批准后重新核验；不可通过普通编辑修改已批准内容。
                  </div>
                  <Button size="sm" variant="outline" class="mt-2" @click="selectNode('reversion')"
                    >前往重定版</Button
                  >
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  :disabled="
                    !store.can('program.approve') ||
                    (v.programApproved && v.programApprovedBaseline === baseline)
                  "
                  @click="report(store.approveProgram(v.id))"
                  ><Check class="size-4" /> 批准程序定版</Button
                >
                <span v-if="!store.can('program.approve')" class="text-xs text-muted-foreground"
                  >程序定版批准需研发负责人（周宁）。</span
                >
                <span
                  v-if="v.programApproved && v.programApprovedBaseline === baseline"
                  class="text-xs text-muted-foreground"
                  >当前基线 {{ baseline }} 已定版。</span
                >
              </div>
            </template>

            <!-- 材料定版 -->
            <template v-else-if="selectedNode === 'material'">
              <div class="grid gap-3 md:grid-cols-4 text-sm">
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">材料版本</div>
                  <div class="mt-1 font-medium">{{ v.materialVersion }}</div>
                </div>
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">独立复核</div>
                  <div class="mt-1">
                    <StatusBadge :status="v.materialReviewed ? '通过' : '失效'" />
                  </div>
                </div>
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">材料定版</div>
                  <div class="mt-1">
                    <StatusBadge
                      :status="
                        v.materialApproved && v.materialApprovedVersion === v.materialVersion
                          ? '已批准'
                          : '待检查'
                      "
                    />
                  </div>
                </div>
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">已批准版本</div>
                  <div class="mt-1 text-xs">{{ v.materialApprovedVersion || '无' }}</div>
                </div>
              </div>
              <div class="rounded-md border p-3 text-sm">
                <div class="mb-2 font-medium">Runbook 与材料内容（合成示例）</div>
                <ScrollArea orientation="horizontal" class="w-full rounded bg-muted">
                  <pre class="min-w-max p-3 text-xs leading-relaxed">
1. 停止批量任务调度（窗口 02:00）
2. 部署应用系统 A 程序制品 V1.2.0（程序基线 {{ baseline }}）
3. 执行配置脚本 config-v1.0（顺序：参数 → 校验 → 启停）
4. 启动批量任务并验证积压处理
回退：恢复上一程序版本并回滚配置；验证责任：沈岚（技术）/ 顾敏（业务）</pre>
                </ScrollArea>
              </div>
              <div class="rounded-md border border-dashed p-3">
                <div class="mb-2 text-sm font-medium">
                  修改材料 / 脚本（模拟变更，使独立复核与材料定版失效）
                </div>
                <Textarea v-model="materialNote" rows="2" class="text-sm" />
                <div class="mt-2 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('version.material')"
                    @click="report(store.editMaterial(v.id, materialNote))"
                    >提交材料变更</Button
                  >
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('material.review') || v.materialReviewed"
                    @click="report(store.reviewMaterial(v.id))"
                    >完成独立复核</Button
                  >
                  <Button
                    size="sm"
                    :disabled="!store.can('version.material') || !v.materialReviewed"
                    @click="report(store.approveMaterial(v.id))"
                    ><Check class="size-4" /> 批准材料定版</Button
                  >
                </div>
                <p class="mt-2 text-xs text-muted-foreground">
                  脚本或材料修改会立即让旧独立复核与定版失效，必须重新独立复核，不能跳过。
                </p>
              </div>
            </template>

            <!-- 测试定版 -->
            <template v-else-if="selectedNode === 'test'">
              <div class="rounded-md border">
                <Table>
                  <TableHeader
                    ><TableRow
                      ><TableHead>交付单元</TableHead><TableHead>需求</TableHead
                      ><TableHead>SIT 结果</TableHead><TableHead>UAT 结果</TableHead
                      ><TableHead>报告/版本</TableHead></TableRow
                    ></TableHeader
                  >
                  <TableBody>
                    <TableRow v-for="u in formalUnits" :key="u.unit.id">
                      <TableCell class="font-mono text-xs">{{ u.unit.id }}</TableCell>
                      <TableCell
                        ><RouterLink
                          :to="`/requirements/${u.reqId}`"
                          class="text-sm underline-offset-4 hover:underline"
                          >{{ u.reqId }} {{ u.reqTitle }}</RouterLink
                        ></TableCell
                      >
                      <TableCell
                        ><StatusBadge :status="u.sitPassed ? '通过' : '阻断'" />
                        <div class="mt-1 text-[11px] text-muted-foreground">
                          {{
                            store.requirements.find((r) => r.id === u.reqId)?.sit?.reportVersion ||
                            '无报告'
                          }}
                        </div></TableCell
                      >
                      <TableCell
                        ><StatusBadge :status="u.uatConfirmed ? '通过' : '阻断'"
                      /></TableCell>
                      <TableCell class="text-xs">{{ v.testReportVersion || '未定版' }}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  :disabled="!store.can('test.approve') || v.testApproved"
                  @click="report(store.approveTests(v.id))"
                  ><Check class="size-4" /> 批准测试定版</Button
                >
                <span v-if="!store.can('test.approve')" class="text-xs text-muted-foreground"
                  >测试定版批准需测试工程师（许工）。</span
                >
                <Badge v-if="v.testApproved" variant="default"
                  >测试已定版 {{ v.testReportVersion }}</Badge
                >
              </div>
              <p class="text-xs text-muted-foreground">
                SIT/UAT 实际结果、范围、缺陷、回归与测试报告版本必须齐备；缺必要结果时测试定版阻断。
              </p>
            </template>

            <!-- ITSM -->
            <template v-else-if="selectedNode === 'itsm'">
              <div class="grid gap-3 md:grid-cols-2 text-sm">
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">ITSM 时间申请与正式流程</div>
                  <div class="mt-1 font-mono text-sm">{{ v.itsm.ticket || '未登记' }}</div>
                  <div class="mt-1 text-xs text-muted-foreground">
                    状态：{{ v.itsm.status }} · 来源 {{ v.itsm.source || '—' }}
                  </div>
                </div>
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">授权基线与期限</div>
                  <div class="mt-1 font-mono text-xs">{{ v.itsm.authBaseline || '未授权' }}</div>
                  <div class="mt-1 text-xs text-muted-foreground">
                    有效期 {{ v.itsm.authExpires || '—' }}；当前授权依据 {{ authFingerprint }}
                  </div>
                </div>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 text-sm font-medium">定版前置与当前门禁</div>
                <div class="flex flex-wrap gap-2 text-xs">
                  <Badge
                    :variant="
                      v.programApproved && v.programApprovedBaseline === baseline
                        ? 'default'
                        : 'outline'
                    "
                    >程序定版
                    {{
                      v.programApproved && v.programApprovedBaseline === baseline
                        ? '有效'
                        : '未完成/失效'
                    }}</Badge
                  >
                  <Badge
                    :variant="
                      v.materialApproved && v.materialApprovedVersion === v.materialVersion
                        ? 'default'
                        : 'outline'
                    "
                    >材料定版
                    {{
                      v.materialApproved && v.materialApprovedVersion === v.materialVersion
                        ? '有效'
                        : '未完成/失效'
                    }}</Badge
                  >
                  <Badge :variant="v.testApproved ? 'default' : 'outline'"
                    >测试定版 {{ v.testApproved ? '有效' : '未完成' }}</Badge
                  >
                </div>
                <div class="mt-3 flex flex-col gap-2 sm:flex-row">
                  <Input
                    v-model="authNo"
                    class="h-9 text-sm"
                    placeholder="外部正式授权编号/凭证（模拟）"
                  />
                  <ConfirmButton
                    title="确认登记 ITSM 正式授权？"
                    :description="`将登记外部授权凭证「${authNo}」并使授权绑定当前代码基线、材料版本与测试报告；登记后若基线/材料/测试依据变化，授权将失效并需重新核验。`"
                    confirm-label="登记正式授权"
                    :disabled="!store.can('version.itsm')"
                    @confirm="report(store.authorizeItsm(v.id, authNo))"
                    >登记正式授权（模拟）</ConfirmButton
                  >
                </div>
                <p class="mt-2 text-xs text-muted-foreground">
                  不得伪造成功状态：未授权、授权基线变化或前置定版失效都会阻断执行；登记授权仅代表原型模拟。
                </p>
              </div>
            </template>

            <!-- 重定版 -->
            <template v-else-if="selectedNode === 'reversion'">
              <div class="rounded-md border p-3 text-sm">
                <div class="font-medium">重定版 / 特殊定版</div>
                <p class="mt-1 text-xs text-muted-foreground">
                  当定版后程序、材料或测试依据变化时，旧定版证据失效并提示重定版；保留旧记录，不通过普通编辑修改已批准内容。特殊定版需记录原因、原/新基线、影响、批准与重新检查。
                </p>
                <div class="mt-2 grid gap-2 text-xs md:grid-cols-2">
                  <div class="rounded-md bg-muted/50 p-2">
                    <div class="text-muted-foreground">原定版基线</div>
                    {{ v.programApprovedBaseline || '未批准' }}
                  </div>
                  <div class="rounded-md p-2 border">
                    <div class="text-muted-foreground">当前基线</div>
                    {{ baseline }}
                  </div>
                </div>
                <div v-if="v.reversion" class="mt-3 rounded-md border p-3 text-xs">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-medium">重定版申请：{{ v.reversion.reason }}</span
                    ><StatusBadge :status="v.reversion.approved ? '已批准' : '待审批'" />
                  </div>
                  <div class="mt-1 text-muted-foreground">
                    提交 {{ v.reversion.submittedAt }} · 新基线 {{ v.reversion.newBaseline }}
                    <span v-if="v.reversion.approvedAt">· 批准 {{ v.reversion.approvedAt }}</span>
                  </div>
                </div>
                <div class="mt-3">
                  <Textarea v-model="reversionReason" rows="2" class="text-sm" />
                  <div class="mt-2 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      :disabled="!store.can('version.scope')"
                      @click="report(store.launchReversionShadow(v.id))"
                      >重定版预检</Button
                    >
                    <ConfirmButton
                      title="确认提交重定版申请？"
                      description="重定版保留旧定版记录，批准后将按新基线重新核验，并使材料复核/定版、测试定版与 ITSM 授权失效需重新办理；不能跳过独立复核与正式授权。"
                      confirm-label="提交重定版申请"
                      :disabled="
                        !store.can('version.reversion') ||
                        !v.programApproved ||
                        v.programApprovedBaseline === baseline
                      "
                      @confirm="report(store.requestReversion(v.id, reversionReason))"
                      >提交重定版申请</ConfirmButton
                    >
                  </div>
                  <p class="mt-2 text-xs text-muted-foreground">
                    仅在有效定版因基线变化失效后可提交重定版申请；需研发负责人批准后重新完成材料复核、测试定版与
                    ITSM 核验。
                  </p>
                </div>
                <div class="mt-3"><ApprovalInline :object-id="v.id" prefix="reversion:" /></div>
              </div>
            </template>

            <!-- 执行 -->
            <template v-else-if="selectedNode === 'execute'">
              <div
                v-if="!ready"
                class="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
              >
                <AlertTriangle class="mt-0.5 size-4 text-destructive" />
                <div>
                  <div class="font-medium text-destructive">未授权或前置条件失效，执行被阻断</div>
                  <div class="text-xs text-muted-foreground">{{ blockers.join('；') }}</div>
                </div>
              </div>
              <div class="rounded-md border p-3 text-sm">
                <div class="font-medium">投产执行登记（模拟记录，不执行任何生产操作）</div>
                <p class="mt-1 text-xs text-muted-foreground">
                  Runbook
                  实际执行者、开始/结束、实际范围、尝试与异常由授权渠道记录；原型仅模拟登记结果。
                </p>
                <Textarea v-model="execNote" rows="2" class="mt-2 text-sm" />
                <div class="mt-2 flex flex-wrap gap-2">
                  <ConfirmButton
                    title="确认登记投产执行结果为全部成功？"
                    description="该登记为合成模拟记录，不会调用生产操作；登记后进入独立技术/业务验证，部分交付或验证未通过前不得关闭版本。"
                    confirm-label="登记全部成功"
                    variant="default"
                    :disabled="
                      !store.can('version.execute') ||
                      !ready ||
                      Boolean(
                        v.execution &&
                        !['未执行', '已回退', '回退失败'].includes(v.execution.status),
                      )
                    "
                    @confirm="report(store.recordExecution(v.id, '全部成功', execNote))"
                    ><Play class="size-4" />
                    {{
                      v.execution && ['已回退', '回退失败'].includes(v.execution.status)
                        ? '重新登记全部成功'
                        : '登记全部成功'
                    }}</ConfirmButton
                  >
                  <ConfirmButton
                    title="确认登记为部分成功？"
                    description="部分成功表示仅部分范围生效，必须走异常/回退与恢复处置，不得直接验证通过或关闭版本；不伪造全部成功。"
                    confirm-label="登记部分成功"
                    variant="outline"
                    :disabled="
                      !store.can('version.execute') ||
                      !ready ||
                      Boolean(
                        v.execution &&
                        !['未执行', '已回退', '回退失败'].includes(v.execution.status),
                      )
                    "
                    @confirm="
                      report(
                        store.recordExecution(v.id, '部分成功', execNote + '（部分成功/异常演练）'),
                      )
                    "
                    >登记部分成功</ConfirmButton
                  >
                  <ConfirmButton
                    title="确认登记为执行失败？"
                    description="执行失败将记录实际执行尝试与实际范围，必须回退/补偿并重新授权执行，不得验证通过或关闭版本。"
                    confirm-label="登记执行失败"
                    variant="outline"
                    :disabled="
                      !store.can('version.execute') ||
                      !ready ||
                      Boolean(
                        v.execution &&
                        !['未执行', '已回退', '回退失败'].includes(v.execution.status),
                      )
                    "
                    @confirm="
                      report(
                        store.recordExecution(v.id, '执行失败', execNote + '（执行失败/异常演练）'),
                      )
                    "
                    >登记执行失败</ConfirmButton
                  >
                  <span v-if="!store.can('version.execute')" class="text-xs text-muted-foreground"
                    >执行登记需运维人员（韩立）。</span
                  >
                </div>
              </div>
              <div v-if="v.execution" class="rounded-md border p-3 text-sm">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium">执行记录</span
                  ><StatusBadge :status="v.execution.status" /><Badge variant="outline">{{
                    v.execution.runbookVersion
                  }}</Badge
                  ><span class="text-xs text-muted-foreground"
                    >{{ v.execution.at }} · 尝试 {{ v.execution.attempts }} 次</span
                  >
                </div>
                <div class="mt-1 text-xs">
                  实际范围：{{
                    v.execution.actualScope.length
                      ? v.execution.actualScope.join('、')
                      : '未形成完整交付单元（部分步骤生效）'
                  }}
                  · 范围：{{ v.execution.actualScope.length }}/{{ v.formalUnitIds.length }} 单元
                </div>
                <div v-if="v.execution.failedUnitIds?.length" class="mt-1 text-xs text-destructive">
                  失败/未完成单元：{{ v.execution.failedUnitIds.join('、') }}
                </div>
                <div class="mt-1 text-xs text-muted-foreground">{{ v.execution.note }}</div>
                <div
                  v-if="v.execution.status === '部分成功' || v.execution.status === '执行失败'"
                  class="mt-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs"
                >
                  <div class="mb-1 font-medium text-destructive">
                    {{ v.execution.status }}：不得验证通过或关闭版本，须完成异常处置
                  </div>
                  <Textarea v-model="rollbackNote" rows="2" class="text-xs" />
                  <div class="mt-2 flex flex-wrap gap-2">
                    <ConfirmButton
                      title="确认登记回退成功？"
                      description="将登记回退/补偿并使 ITSM 正式授权失效；需重新登记授权、再次执行成功后，才能进行独立验证与关闭。"
                      confirm-label="登记回退成功"
                      :disabled="!store.can('version.execute')"
                      @confirm="report(store.rollbackVersion(v.id, rollbackNote, '回退成功'))"
                      >登记回退成功（模拟）</ConfirmButton
                    >
                    <ConfirmButton
                      title="确认登记回退失败？"
                      description="回退失败将保持异常阻断状态，需继续补偿/人工处置，不得验证通过或关闭版本；历史实际执行记录保留。"
                      confirm-label="登记回退失败"
                      variant="outline"
                      :disabled="!store.can('version.execute')"
                      @confirm="report(store.rollbackVersion(v.id, rollbackNote, '回退失败'))"
                      >登记回退失败（模拟）</ConfirmButton
                    >
                  </div>
                </div>
                <div
                  v-if="v.execution.status === '回退失败'"
                  class="mt-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs"
                >
                  <div class="font-medium text-destructive">
                    回退失败：需继续补偿/人工处置并重新核验，不得验证或关闭
                  </div>
                  <div class="mt-1 text-muted-foreground">
                    可继续登记回退成功，或由版本负责人在「重定版」节点记录原因并重新批准/核验；保留全部实际执行历史。
                  </div>
                </div>
                <div
                  v-if="v.execution.status === '已回退'"
                  class="mt-2 rounded-md border border-dashed p-3 text-xs"
                >
                  <div class="font-medium text-foreground">已回退/补偿，正式授权已失效</div>
                  <div class="mt-1 text-muted-foreground">
                    请先在「ITSM
                    与就绪」重新登记正式授权，再回到本节点重新执行；恢复验证完成前不可验证或关闭。
                  </div>
                  <Button size="sm" variant="outline" class="mt-2" @click="selectNode('itsm')"
                    >前往重新授权</Button
                  >
                </div>
                <Button
                  v-if="v.execution.status === '全部成功'"
                  size="sm"
                  variant="outline"
                  class="mt-2"
                  @click="selectNode('verify')"
                  >前往投产验证</Button
                >
              </div>
            </template>

            <!-- 投产验证 -->
            <template v-else-if="selectedNode === 'verify'">
              <div class="flex flex-col gap-3">
                <div
                  v-for="u in formalUnits"
                  :key="u.unit.id"
                  class="rounded-md border p-3 text-sm"
                >
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono text-xs">{{ u.unit.id }}</span><span class="font-medium"
                      >{{ u.reqId }} {{ u.reqTitle }}</span
                    ><StatusBadge
                      class="ml-auto"
                      :status="
                        v.verification?.results.find((r) => r.unitId === u.unit.id)?.tech &&
                        v.verification?.results.find((r) => r.unitId === u.unit.id)?.biz
                          ? '通过'
                          : '待检查'
                      "
                    />
                  </div>
                  <div
                    v-if="v.verification?.results.find((r) => r.unitId === u.unit.id)"
                    class="mt-1 text-xs text-muted-foreground"
                  >
                    已验证：{{
                      v.verification.results.find((r) => r.unitId === u.unit.id)?.evidence
                    }}（{{
                      store.userName(
                        v.verification.results.find((r) => r.unitId === u.unit.id)?.verifiedBy ??
                          '',
                      )
                    }}）
                  </div>
                  <div class="mt-2 grid gap-2 md:grid-cols-[150px_150px_1fr_auto] md:items-center">
                    <Select
                      :model-value="verifyDraft[u.unit.id]?.techStatus ?? '待验证'"
                      @update:model-value="
                        (val) => {
                          initDraft(u.unit.id)
                          verifyDraft[u.unit.id].techStatus = String(val) as VerifyStatus
                        }
                      "
                    >
                      <SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent
                        ><SelectItem value="待验证">技术验证：待验证</SelectItem
                        ><SelectItem value="通过">技术验证：通过</SelectItem
                        ><SelectItem value="失败">技术验证：失败</SelectItem
                        ><SelectItem value="延迟验证">技术验证：延迟验证</SelectItem></SelectContent
                      >
                    </Select>
                    <Select
                      :model-value="verifyDraft[u.unit.id]?.bizStatus ?? '待验证'"
                      @update:model-value="
                        (val) => {
                          initDraft(u.unit.id)
                          verifyDraft[u.unit.id].bizStatus = String(val) as VerifyStatus
                        }
                      "
                    >
                      <SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent
                        ><SelectItem value="待验证">业务验证：待验证</SelectItem
                        ><SelectItem value="通过">业务验证：通过</SelectItem
                        ><SelectItem value="失败">业务验证：失败</SelectItem
                        ><SelectItem value="延迟验证">业务验证：延迟验证</SelectItem></SelectContent
                      >
                    </Select>
                    <Input
                      :model-value="verifyDraft[u.unit.id]?.evidence ?? ''"
                      class="h-8 text-xs"
                      placeholder="验证证据与记录编号（必填，独立验证人：版本负责人）"
                      @update:model-value="
                        (val) => {
                          initDraft(u.unit.id)
                          verifyDraft[u.unit.id].evidence = String(val)
                        }
                      "
                    />
                    <Button
                      size="sm"
                      :disabled="!store.can('version.verify')"
                      @click="setVerify(u.unit.id)"
                      >记录独立验证</Button
                    >
                  </div>
                </div>
                <EmptyState
                  v-if="!formalUnits.length"
                  title="尚无发布单元"
                  description="需要正式范围与执行记录后才能验证。"
                />
                <div class="flex flex-wrap items-center gap-2">
                  <StatusBadge :status="v.verification?.closed ? '通过' : '待检查'" />
                  <span class="text-xs text-muted-foreground">{{
                    v.verification?.closed
                      ? '全部发布/交付单元验证通过，可关闭版本'
                      : '部分交付或必需验证未通过时不得整体显示成功或关闭'
                  }}</span>
                  <ConfirmButton
                    v-if="selectedNode === 'verify'"
                    title="确认关闭版本？"
                    description="关闭后固定程序基线、材料版本、测试报告、ITSM 授权、执行记录与独立验证证据包，不再允许普通编辑。版本关闭与需求关闭分别满足各自条件。"
                    confirm-label="确认关闭版本"
                    :disabled="
                      !store.can('version.close') ||
                      !v.verification?.closed ||
                      v.execution?.status !== '全部成功'
                    "
                    @confirm="report(store.closeVersion(v.id))"
                    ><Check class="size-4" /> 关闭版本</ConfirmButton
                  >
                </div>
                <p class="text-xs text-muted-foreground">
                  独立投产验证由版本负责人办理（非执行人）；验证结果同步到需求阶段，部分交付需求需全部必需验证通过后才可单独关闭。
                </p>
              </div>
            </template>

            <!-- 关闭 -->
            <template v-else-if="selectedNode === 'close'">
              <div class="flex flex-col gap-3 text-sm">
                <div class="rounded-md border p-3">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-medium">版本关闭条件</span
                    ><StatusBadge
                      :status="v.verification?.closed ? '通过' : '待检查'"
                    /><StatusBadge :status="v.status === '已关闭' ? '通过' : '草稿'" />
                  </div>
                  <p class="mt-1 text-xs text-muted-foreground">
                    固定证据包：程序基线、材料版本、测试报告、ITSM
                    授权、执行记录与各交付单元独立验证。部分成功且未完成补偿/恢复验证不得关闭。
                  </p>
                  <div class="mt-2 grid gap-2 text-xs md:grid-cols-3">
                    <div class="rounded-md bg-muted/50 p-2">
                      <div class="text-muted-foreground">程序基线</div>
                      {{ v.programApprovedBaseline || '—' }}
                    </div>
                    <div class="rounded-md bg-muted/50 p-2">
                      <div class="text-muted-foreground">材料版本</div>
                      {{ v.materialApprovedVersion || '—' }}
                    </div>
                    <div class="rounded-md bg-muted/50 p-2">
                      <div class="text-muted-foreground">测试报告</div>
                      {{ v.testReportVersion || '—' }}
                    </div>
                  </div>
                  <ConfirmButton
                    button-class="mt-3"
                    title="确认关闭版本？"
                    description="关闭后固定程序基线、材料版本、测试报告、ITSM 授权、执行记录与独立验证证据包。"
                    confirm-label="确认关闭版本"
                    :disabled="
                      !store.can('version.close') ||
                      !v.verification?.closed ||
                      v.execution?.status !== '全部成功' ||
                      v.status === '已关闭'
                    "
                    @confirm="report(store.closeVersion(v.id))"
                    ><Check class="size-4" /> 关闭版本</ConfirmButton
                  >
                </div>
                <div class="rounded-md border p-3 text-xs text-muted-foreground">
                  交付单元关闭状态：<span v-for="u in formalUnits" :key="u.unit.id" class="mr-2"
                    >{{ u.unit.id }}（{{
                      v.verification?.results.find((r) => r.unitId === u.unit.id)?.tech &&
                      v.verification?.results.find((r) => r.unitId === u.unit.id)?.biz
                        ? '已验证'
                        : '未验证'
                    }}）</span
                  >
                </div>
                <div class="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" @click="selectNode('verify')"
                    >前往投产验证</Button
                  >
                  <Button size="sm" variant="outline" @click="router.push('/calendar')"
                    >查看投产日历</Button
                  >
                </div>
              </div>
            </template>
          </CardContent>
        </Card>

        <aside class="flex flex-col gap-4">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">版本门禁</CardTitle
              ><CardDescription
                >门禁核验当前基线与证据，旧结果失效可追溯。</CardDescription
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2">
              <div v-for="g in versionGates" :key="g.id" class="rounded-md border p-2.5 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-medium">{{ g.rule }}</span><StatusBadge :status="g.status" />
                </div>
                <div class="mt-1 text-muted-foreground">依据 {{ g.basis }}</div>
                <div class="mt-1">{{ g.evidence }}</div>
                <div v-if="g.reason" class="mt-1 text-destructive">{{ g.reason }}</div>
                <div class="mt-2 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    class="h-6 px-2 text-[11px]"
                    :disabled="!store.can('quality.recheck')"
                    @click="report(store.recheckGate(g.id))"
                    ><RefreshCw class="size-3" /> 重新核验</Button
                  >
                  <span v-if="g.history.length" class="text-[11px] text-muted-foreground"
                    >历史 {{ g.history.length }} 次</span
                  >
                </div>
              </div>
              <EmptyState v-if="!versionGates.length" title="暂无版本门禁" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">正式范围需求</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-xs">
              <RouterLink
                v-for="u in formalUnits"
                :key="u.unit.id"
                :to="`/requirements/${u.reqId}`"
                class="rounded-md border p-2 hover:bg-accent"
                ><div class="font-medium">{{ u.reqId }} {{ u.reqTitle }}</div>
                <div class="mt-1 text-muted-foreground">
                  {{ u.unit.id }} · {{ u.reqStage }} · {{ u.reqQuality }}
                </div></RouterLink
              >
              <div v-if="!formalUnits.length" class="text-muted-foreground">
                正式范围为空，请在「计划与范围」中确认。
              </div>
              <div class="mt-2 font-medium text-foreground">
                候选单元（{{ candidateUnits.length }}）
              </div>
              <div class="flex flex-wrap gap-1">
                <Badge
                  v-for="u in candidateUnits"
                  :key="u.unit.id"
                  :variant="v.formalUnitIds.includes(u.unit.id) ? 'default' : 'outline'"
                  >{{ u.unit.id }}</Badge
                >
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"><CardTitle class="text-sm">节点时间线</CardTitle></CardHeader>
            <CardContent class="flex flex-col gap-2 text-xs">
              <button
                v-for="n in v.nodes"
                :key="n.key"
                class="flex items-center gap-2 rounded-md p-1.5 text-left hover:bg-accent"
                @click="selectNode(n.key)"
              >
                <span class="w-12 tabular-nums text-muted-foreground">{{ n.date.slice(5) }}</span>
                <span class="flex-1 font-medium">{{ n.label }}</span>
                <StatusBadge
                  :status="
                    n.status === 'approved' || n.status === 'done'
                      ? '已完成'
                      : n.status === 'blocked' || n.status === 'invalid'
                        ? '阻断'
                        : n.status === 'in_progress'
                          ? '进行中'
                          : '待检查'
                  "
                />
              </button>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>

    <Dialog
      :open="!!removingUnitId"
      @update:open="
        (val) => {
          if (!val) removingUnitId = null
        }
      "
    >
      <DialogContent class="flex max-h-[90vh] max-w-md flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>移出交付范围：{{ removingUnitId }}</DialogTitle>
          <DialogDescription
            >移除交付范围前需要核验实际程序制品、代码残留及范围差异；仅台账移出不代表实际代码已移除。</DialogDescription
          >
        </DialogHeader>
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-2">
            <label class="text-xs text-muted-foreground"
              >实际程序制品与残留代码核验说明（必填，记录到版本历史）</label
            >
            <Textarea
              v-model="residualNote"
              rows="3"
              placeholder="例如：已核验该单元相关提交 C-0x 不包含在当前程序制品中，并确认脚本/配置无残留引用"
            />
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" @click="removingUnitId = null">取消</Button>
          <Button
            :disabled="!store.can('version.scope') || !residualNote.trim()"
            @click="confirmRemove"
            >核验并移出范围</Button
          >
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
  <div v-else class="p-6">
    <EmptyState title="版本不存在" description="请返回版本列表重新选择。"
      ><Button size="sm" class="mt-2" @click="router.push('/versions')"
        >返回版本管理</Button
      ></EmptyState
    >
  </div>
</template>
