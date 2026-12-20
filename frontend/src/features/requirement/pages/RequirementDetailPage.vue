<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertTriangle,
  Check,
  CircleCheck,
  CircleDashed,
  Clock,
  ExternalLink,
  FileText,
  History,
  Plus,
  RefreshCw,
  Send,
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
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
import { useUnsaved } from '@/composables/unsavedGuard'
import { STAGES } from '@/types/workspace'
import type { AiType, StageKey } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const reqId = computed(() => String(route.params.id))
const req = computed(() => store.requirements.find((r) => r.id === reqId.value))
const analysis = computed(() => req.value?.analysis)
const project = computed(() => req.value?.project)
const plan = computed(() => req.value?.plan)
const design = computed(() => req.value?.design)
const dev = computed(() => req.value?.dev)
const sit = computed(() => req.value?.sit)
const uat = computed(() => req.value?.uat)
const prep = computed(() => req.value?.prep)
const verify = computed(() => req.value?.verify)
const close = computed(() => req.value?.close)

const selectedStage = ref<StageKey>(
  (route.query.stage as StageKey) || req.value?.currentStage || 'receive',
)
watch(
  () => route.query.stage,
  (s) => {
    if (s && STAGES.some((x) => x.key === s)) selectedStage.value = s as StageKey
  },
)
watch(
  () => req.value?.currentStage,
  (s, old) => {
    if (s && old && s !== old) {
      selectedStage.value = s
      router.replace({ query: { ...route.query, stage: s } })
    }
  },
)
const tab = computed({
  get: () => String(route.query.tab ?? 'workspace'),
  set: (v) => router.replace({ query: { ...route.query, tab: v === 'workspace' ? undefined : v } }),
})
function selectStage(key: StageKey) {
  selectedStage.value = key
  router.replace({ query: { ...route.query, stage: key } })
}

const currentIndex = computed(() => STAGES.findIndex((s) => s.key === req.value?.currentStage))
const selectedIndex = computed(() => STAGES.findIndex((s) => s.key === selectedStage.value))
const isCurrent = computed(() => selectedStage.value === req.value?.currentStage)
const isPast = computed(() => selectedIndex.value < currentIndex.value)
const stageLabel = computed(() => STAGES.find((s) => s.key === selectedStage.value)?.label ?? '')
const stageStateNote = computed(() =>
  isCurrent.value
    ? '当前阶段：可办理下列动作；模拟条件与角色权限实时校验。'
    : isPast.value
      ? '历史节点：只读查看当时产物与证据；办理历史保留。'
      : '后续计划预览：正式办理以当前阶段及模拟条件为准。',
)

const reqGates = computed(() => store.requirementGates(reqId.value))
const blockers = computed(() =>
  reqGates.value.filter((g) => ['阻断', '失效', '待复核', '未知'].includes(g.status)),
)
const reqTasks = computed(() => store.tasks.filter((t) => t.requirementId === reqId.value))
const stageTasks = computed(() => reqTasks.value.filter((t) => t.stage === req.value?.currentStage))
const relatedVersions = computed(() =>
  store.versions.filter(
    (v) => v.candidateReqIds.includes(reqId.value) || v.formalReqIds.includes(reqId.value),
  ),
)
const knowledgeList = computed(() =>
  store.settings.filter(
    (s) => s.section === 'ai-knowledge' && s.kind === 'knowledge' && s.status === '启用',
  ),
)

const aiQuickMap: Record<StageKey, { type: AiType; label: string }[]> = {
  receive: [{ type: 'minutes-analyze', label: '解析原始材料/纪要' }],
  analysis: [
    { type: 'minutes-analyze', label: '分析沟通纪要与待确认事项' },
    { type: 'question-detect', label: '识别需求疑问' },
    { type: 'spec-generate', label: '生成规格与验收标准候选' },
    { type: 'spec-diff', label: '生成规格差异候选' },
  ],
  project: [{ type: 'feasibility', label: '可行性与立项材料候选' }],
  plan: [{ type: 'task-split', label: 'AI 拆解研发任务（生成计划候选）' }],
  design: [
    { type: 'design-draft', label: '生成技术设计候选草稿' },
    { type: 'design-coverage', label: '检查规格覆盖与一致性' },
  ],
  dev: [
    { type: 'dev-context', label: '生成实施上下文与代码候选' },
    { type: 'code-review', label: '生成 Review 复核建议' },
  ],
  sit: [
    { type: 'test-cases', label: '生成测试用例候选' },
    { type: 'sit-regression', label: '测试覆盖与回归范围建议' },
  ],
  uat: [{ type: 'uat-scenarios', label: '生成业务验收场景候选' }],
  prep: [{ type: 'prep-materials', label: '分析交付范围与材料缺件' }],
  verify: [{ type: 'verify-analyze', label: '验证结果差异与缺口分析' }],
  close: [{ type: 'close-summary', label: '需求总结与知识改进候选' }],
}
const aiQuick = computed(() => aiQuickMap[req.value?.currentStage ?? 'receive'] ?? [])
function goAi() {
  tab.value = 'ai'
}
function runQuick(type: AiType) {
  if (!req.value) return
  const res = store.runAi(type, 'requirement', req.value.id)
  report(res)
  tab.value = 'ai'
}

// ---------- 本地表单状态 ----------
const answerDraft = reactive<Record<string, string>>({})
const newQuestion = ref('')
const newQuestionBlocking = ref(true)
const duplicateTarget = ref('')
const legacyDraft = ref(close.value?.legacy ?? '')
function saveLegacy() {
  if (!req.value) return
  if (report(store.saveCloseLegacy(req.value.id, legacyDraft.value)))
    legacyDraft.value = req.value.close?.legacy ?? ''
}
const externalId = ref(project.value?.externalId ?? 'EXT-DEMO-2026-001')
const externalStatus = ref<'待审批' | '已批准' | '已拒绝' | '未知'>(
  project.value?.externalStatus === '已批准'
    ? '已批准'
    : project.value?.externalStatus === '已拒绝'
      ? '已拒绝'
      : '待审批',
)
const projectForm = reactive({
  feasibility: project.value?.feasibility ?? '',
  estimates: project.value?.estimates ?? '',
  materialNote: '',
})
const designSummary = ref('')
const designSections = reactive<{ title: string; content: string }[]>([])
const designImpacts = ref('')
const designDirty = ref(false)
const commitMsg = ref('')
const fixReason = reactive<Record<string, string>>({})
const verifyComment = reactive<Record<string, string>>({})
const actualMap = reactive<Record<string, string>>({})
const evidenceMap = reactive<Record<string, string>>({})
const defectNote = reactive<Record<string, string>>({})
const uatEvidence = reactive<Record<string, string>>({})
const changeForm = reactive({ title: '', reason: '', after: '' })
const changeDirty = ref(false)
const srsOpen = ref(false)
const srsDraft = ref('')

const designSignature = computed(() =>
  JSON.stringify({
    s: design.value?.summary ?? '',
    sec: design.value?.sections ?? [],
    imp: design.value?.impacts ?? [],
  }),
)
function syncDesignDraft() {
  designSummary.value = design.value?.summary ?? ''
  designSections.splice(
    0,
    designSections.length,
    ...(design.value?.sections ?? []).map((s) => ({ ...s })),
  )
  designImpacts.value = (design.value?.impacts ?? []).join('、')
  designDirty.value = false
}
watch(
  designSignature,
  () => {
    if (!designDirty.value) syncDesignDraft()
  },
  { immediate: true },
)
function markDesignDirty() {
  designDirty.value = true
}
function addDesignSection() {
  designSections.push({ title: `新增章节 ${designSections.length + 1}`, content: '' })
  designDirty.value = true
}
function removeDesignSection(idx: number) {
  designSections.splice(idx, 1)
  designDirty.value = true
}
function saveDesignDraft(): boolean {
  if (!req.value) return false
  const ok = report(
    store.saveDesignDocument(req.value.id, {
      summary: designSummary.value,
      sections: designSections.map((s) => ({ title: s.title, content: s.content })),
      impacts: designImpacts.value
        .split(/[、,，\n]/)
        .map((s) => s.trim())
        .filter(Boolean),
    }),
  )
  if (ok) {
    designDirty.value = false
    syncDesignDraft()
  }
  return ok
}
function discardDesignDraft() {
  syncDesignDraft()
}
useUnsaved(
  `req-design-${route.params.id}`,
  '设计文档草稿',
  designDirty,
  saveDesignDraft,
  discardDesignDraft,
)

watch(
  changeForm,
  () => {
    changeDirty.value = Boolean(
      changeForm.title.trim() || changeForm.reason.trim() || changeForm.after.trim(),
    )
  },
  { deep: true },
)
function clearChangeForm() {
  changeForm.title = ''
  changeForm.reason = ''
  changeForm.after = ''
  changeDirty.value = false
}
function saveChangeForm(): boolean {
  if (!req.value) return false
  const ok = report(store.addChange(req.value.id, { ...changeForm }))
  if (ok) clearChangeForm()
  return ok
}
useUnsaved(
  `req-change-${route.params.id}`,
  '变更申请草稿',
  changeDirty,
  saveChangeForm,
  clearChangeForm,
)

const designMissing = computed(() => {
  if (!req.value?.design) return []
  const text = (design.value?.sections ?? []).map((s) => `${s.title} ${s.content}`).join('\n')
  return (analysis.value?.specs ?? [])
    .filter((s) => !text.includes(s.id) && !text.includes(s.title))
    .map((s) => s.id)
})
const planPreview = computed(() =>
  req.value ? store.planPreview(req.value.id).filter((p) => p.candidate > 0 || p.gap > 0) : [],
)
const planCandidates = computed(() => plan.value?.candidates ?? [])
const latestCommit = computed(() => {
  const list = dev.value?.commits ?? []
  return list[list.length - 1] ?? null
})
const currentReview = computed(() => {
  if (!latestCommit.value) return null
  return (
    store.reviewTasks.find(
      (t) =>
        t.layer === 'Commit' &&
        t.targetId === reqId.value &&
        t.target.startsWith(`${latestCommit.value!.id} `),
    ) ?? null
  )
})
const devGate = computed(() => reqGates.value.find((g) => g.compute === 'req-dev'))
const sitScopedDefects = computed(() => sit.value?.defects ?? [])
const uatScoped = computed(() => (req.value ? store.uatScopedApplicable(req.value) : []))

const taceRows = computed(() => {
  const r = req.value
  if (!r?.analysis) return []
  const designText = (r.design?.sections ?? []).map((x) => `${x.title} ${x.content}`).join('\n')
  return r.analysis.specs.map((s) => {
    const designHit = designText.includes(s.id) || designText.includes(s.title)
    const tasks = reqTasks.value.length > 0
    const commits = (r.dev?.commits.length ?? 0) > 0
    const cases = (r.sit?.cases ?? []).filter((c) => c.specRef === s.id)
    const acs = r.analysis!.acs.filter((a) => a.specIds.includes(s.id))
    return { spec: s, designHit, tasks, commits, cases, acs }
  })
})
const missingTrace = computed(() => {
  const out: string[] = []
  for (const row of taceRows.value) {
    if (!row.designHit) out.push(`${row.spec.id} 缺设计关联`)
    if (!row.tasks) out.push(`${row.spec.id} 缺任务关联`)
    if (!row.commits) out.push(`${row.spec.id} 缺代码提交关联`)
    if (!row.cases.length) out.push(`${row.spec.id} 缺测试用例关联`)
  }
  return out
})
const closeMissing = computed(() => {
  const r = req.value
  if (!r) return []
  const reasons: string[] = []
  const units = r.prep?.units ?? []
  if (!units.length) reasons.push('缺少交付单元')
  const unverified = units.filter((u) => u.status !== '已交付' && u.status !== '已验证')
  if (unverified.length)
    reasons.push(
      `交付单元未完成实际投产/验证：${unverified.map((u) => `${u.id}（${u.status}）`).join('、')}`,
    )
  if (!r.verify?.closed) reasons.push('需求级验证尚未全部闭环')
  if (!r.close?.archived) reasons.push('归档目录未确认')
  if (r.close?.approval !== 'approved')
    reasons.push(`关闭审批${r.close?.approval === 'submitted' ? '待研发负责人批准' : '未提交'}`)
  return reasons
})

function openSrs() {
  const a = analysis.value
  if (!a) return
  const lines: string[] = []
  lines.push(`# 需求规格说明书（模拟） ${a.srsVersion ? `当前版本 ${a.srsVersion}` : '草稿预览'}`)
  lines.push('')
  lines.push(
    `需求：${req.value?.id} ${req.value?.title}（上游 ${req.value?.upstream}，系统 ${req.value ? store.systemName(req.value.systemId) : ''}）`,
  )
  lines.push('')
  lines.push('## 1. 概述')
  lines.push(a.overview || '（待补充）')
  lines.push('')
  lines.push('## 2. 范围')
  lines.push(a.scope || '（待补充）')
  lines.push('')
  lines.push('## 3. 业务规则')
  a.rules.forEach((r) => lines.push(`- ${r}`))
  lines.push('')
  lines.push('## 4. 结构化规格与追溯')
  a.specs.forEach((sp) =>
    lines.push(`- ${sp.id} ${sp.title}（v${sp.version}，来源 ${sp.sourceRef}）：${sp.text}`),
  )
  lines.push('')
  lines.push('## 5. 验收标准（双向定位）')
  a.acs.forEach((ac) => lines.push(`- ${ac.id} ${ac.text}（对应规格：${ac.specIds.join('、')}）`))
  lines.push('')
  lines.push('## 6. 疑问与确认')
  a.questions.forEach((q) =>
    lines.push(
      `- ${q.id} [${q.status === 'confirmed' ? '已确认' : q.status === 'answered' ? '已答复待确认' : '待答复'}${q.blocking ? '·阻断' : ''}] ${q.text}${q.answer ? `；答复：${q.answer}` : ''}`,
    ),
  )
  srsDraft.value = lines.join('\n')
  srsOpen.value = true
}
function confirmSrs() {
  if (!req.value) return
  if (report(store.generateSrs(req.value.id))) srsOpen.value = false
}
function saveProjectDraft() {
  if (!req.value) return
  if (report(store.saveProject(req.value.id, { ...projectForm }))) projectForm.materialNote = ''
}
function addTestEvidence(tcId: string, result: 'passed' | 'failed') {
  if (!req.value) return
  const res = store.recordTestResult(
    req.value.id,
    tcId,
    result,
    actualMap[tcId] || '',
    evidenceMap[tcId] || '',
  )
  report(res)
}
function savePlanCandidateOwner(candidateId: string, ownerId: unknown) {
  if (!req.value) return
  report(store.updatePlanCandidate(req.value.id, candidateId, { ownerId: String(ownerId) }))
}
</script>

<template>
  <div v-if="req">
    <PageHeader
      :title="`${req.id} · ${req.title}`"
      :description="`上游 ${req.upstream} · ${store.systemName(req.systemId)} · 主责 ${store.userName(req.ownerId)} · 当前阶段 ${store.stageLabel(req.currentStage)}`"
    >
      <template #actions>
        <Button
          variant="outline"
          size="sm"
          @click="
            route.query.from ? router.push(String(route.query.from)) : router.push('/requirements')
          "
          ><FileText class="size-4" /> 返回需求列表</Button
        >
        <Button variant="outline" size="sm" @click="goAi"
          ><Sparkles class="size-4" /> AI 助手</Button
        >
        <Button
          v-if="req.candidateVersions.length"
          size="sm"
          @click="router.push(`/versions/${req.candidateVersions[0]}`)"
          ><ExternalLink class="size-4" /> 候选版本 {{ req.candidateVersions[0] }}</Button
        >
      </template>
    </PageHeader>

    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <!-- 对象摘要 -->
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">当前阶段</div>
          <div class="mt-1 flex items-center gap-2">
            <Badge variant="outline">{{ store.stageLabel(req.currentStage) }}</Badge><span
              class="text-xs text-muted-foreground"
              >rev{{ req.rev }}</span
            >
          </div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">交付状态</div>
          <div class="mt-1"><StatusBadge :status="req.delivery" /></div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">质量状态</div>
          <div class="mt-1"><StatusBadge :status="req.quality" /></div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">风险 / 优先级</div>
          <div class="mt-1 flex gap-1">
            <StatusBadge :status="req.risk" /><Badge variant="secondary"
              >优先级 {{ req.priority }}</Badge
            >
          </div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">候选版本</div>
          <div class="mt-1 flex flex-wrap gap-1">
            <Badge v-for="v in req.candidateVersions" :key="v" variant="secondary">{{
              v
            }}</Badge><span
              v-if="!req.candidateVersions.length"
              class="text-xs text-muted-foreground"
              >未指定</span
            >
          </div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">计划完成</div>
          <div class="mt-1 text-sm tabular-nums">{{ req.plannedEnd }}</div>
        </div>
      </div>

      <!-- 生命周期导航 -->
      <div class="rounded-lg border p-2">
        <ScrollArea orientation="horizontal" class="w-full pb-1">
          <div class="flex min-w-max gap-1">
            <button
              v-for="(s, idx) in STAGES"
              :key="s.key"
              class="flex min-w-[84px] flex-1 items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs transition-colors"
              :class="[
                selectedStage === s.key
                  ? 'border-primary bg-accent font-semibold'
                  : 'hover:bg-accent',
                idx < currentIndex ? 'bg-muted/60' : '',
                idx > currentIndex ? 'text-muted-foreground' : '',
              ]"
              @click="selectStage(s.key)"
            >
              <CircleCheck v-if="idx < currentIndex" class="size-3.5" />
              <CircleDashed v-else-if="idx === currentIndex" class="size-3.5" />
              <span
                class="size-3.5 text-center text-[10px] leading-3.5 text-muted-foreground"
                v-else
                >{{ idx + 1 }}</span
              >
              <span>{{ s.label }}</span>
              <span
                v-if="idx === currentIndex && blockers.length"
                class="size-1.5 rounded-full bg-destructive"
                title="当前阶段存在阻断"
              />
            </button>
          </div>
        </ScrollArea>
      </div>

      <Tabs v-model="tab">
        <TabsList class="flex h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="workspace">阶段工作区</TabsTrigger>
          <TabsTrigger value="ai">AI 助手</TabsTrigger>
          <TabsTrigger value="changes">变更申请（{{ req.changes.length }}）</TabsTrigger>
          <TabsTrigger value="trace">双向追溯</TabsTrigger>
          <TabsTrigger value="history">历史记录</TabsTrigger>
        </TabsList>
      </Tabs>

      <!-- AI 助手 -->
      <div v-if="tab === 'ai'" class="flex flex-col gap-4">
        <Card v-if="knowledgeList.length">
          <CardHeader class="pb-2"
            ><CardTitle class="text-sm">已发布工程知识提示</CardTitle
            ><CardDescription
              >来源于审核发布的工程知识（仅作建议依据，未经审核规则不产生强制约束）</CardDescription
            ></CardHeader
          >
          <CardContent class="flex flex-wrap gap-2">
            <Badge v-for="k in knowledgeList" :key="k.id" variant="secondary" :title="k.note"
              >{{ k.name }} · {{ k.version }} · {{ k.data?.scope }}</Badge
            >
          </CardContent>
        </Card>
        <div class="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
          当前对象：{{ req.id }} · 当前阶段：{{ store.stageLabel(req.currentStage) }}；AI
          仅生成候选，采纳进入源草稿，正式计划/评审/质量结论/审批/投产与验证仍在源阶段办理。快捷操作：
          <span class="mt-1 flex flex-wrap gap-1">
            <Button
              v-for="q in aiQuick"
              :key="q.type"
              size="sm"
              variant="outline"
              class="h-7 text-xs"
              :disabled="!store.can('ai.run')"
              @click="runQuick(q.type)"
              ><Sparkles class="size-3" /> {{ q.label }}</Button
            >
          </span>
        </div>
        <AiWorkbench target-type="requirement" :target-id="req.id" :quick-types="aiQuick" />
      </div>

      <!-- 变更申请 -->
      <div v-else-if="tab === 'changes'" class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div class="flex flex-col gap-3">
          <EmptyState
            v-if="!req.changes.length"
            title="暂无变更申请"
            description="跨阶段变更保留原依据、差异、影响与审批记录；批准后形成新基线。"
          />
          <Card v-for="c in req.changes" :key="c.id">
            <CardHeader class="pb-2">
              <div class="flex flex-wrap items-center gap-2">
                <CardTitle class="text-sm">{{ c.id }} · {{ c.title }}</CardTitle>
                <StatusBadge
                  :status="
                    c.status === 'draft' ? '草稿' : c.status === 'submitted' ? '待审批' : '已批准'
                  "
                />
              </div>
              <CardDescription
                >申请人 {{ c.submittedBy }} · {{ c.at }} · 原因：{{ c.reason }}</CardDescription
              >
            </CardHeader>
            <CardContent class="flex flex-col gap-2 text-sm">
              <div class="grid gap-2 md:grid-cols-2">
                <div class="rounded-md border bg-muted/40 p-2 text-xs">
                  <div class="mb-1 text-muted-foreground">变更前</div>
                  {{ c.before }}
                </div>
                <div class="rounded-md border p-2 text-xs">
                  <div class="mb-1 text-muted-foreground">变更后</div>
                  {{ c.after }}
                </div>
              </div>
              <div class="text-xs text-muted-foreground">
                影响范围：规格 / 设计 / 任务 / 测试 /
                候选版本；批准后当前受影响或未知依据标记待重验，旧历史保留。
              </div>
              <div class="flex gap-2">
                <Button
                  v-if="c.status === 'draft'"
                  size="sm"
                  variant="outline"
                  @click="report(store.submitChange(req.id, c.id))"
                  >提交审批</Button
                >
                <template v-if="c.status === 'submitted'">
                  <Button size="sm" @click="report(store.reviewChange(req.id, c.id, true))"
                    ><Check class="size-4" /> 批准变更（需研发负责人）</Button
                  >
                  <Button
                    size="sm"
                    variant="outline"
                    @click="report(store.reviewChange(req.id, c.id, false))"
                    >退回</Button
                  >
                </template>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader
            ><CardTitle class="text-sm">登记变更申请</CardTitle
            ><CardDescription>草稿仅登记，不改变当前基线。</CardDescription></CardHeader
          >
          <CardContent class="flex flex-col gap-2">
            <Input v-model="changeForm.title" placeholder="变更标题" />
            <Input v-model="changeForm.reason" placeholder="变更原因" />
            <Textarea v-model="changeForm.after" rows="3" placeholder="变更后内容" />
            <Button
              size="sm"
              @click="
                (report(store.addChange(req.id, { ...changeForm })),
                (changeForm.title = ''),
                (changeForm.reason = ''),
                (changeForm.after = ''))
              "
              ><Plus class="size-4" /> 保存变更草稿</Button
            >
          </CardContent>
        </Card>
      </div>

      <!-- 双向追溯 -->
      <div v-else-if="tab === 'trace'" class="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle class="text-sm">规格双向追溯矩阵</CardTitle>
            <CardDescription
              >同一需求实体：规格 → 验收标准 → 设计 → 任务 → 代码提交 → 测试用例 →
              交付/生产。缺失关系独立标识。</CardDescription
            >
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>规格</TableHead><TableHead>验收标准</TableHead
                  ><TableHead>设计覆盖</TableHead><TableHead>任务</TableHead
                  ><TableHead>代码提交</TableHead><TableHead>测试用例</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in taceRows" :key="row.spec.id">
                  <TableCell>
                    <div class="font-medium">{{ row.spec.id }} · {{ row.spec.title }}</div>
                    <div class="text-xs text-muted-foreground">
                      v{{ row.spec.version }} · {{ row.spec.sourceRef }}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div v-for="a in row.acs" :key="a.id" class="text-xs">
                      {{ a.id }} {{ a.text }}
                    </div>
                    <Badge v-if="!row.acs.length" variant="destructive">缺失</Badge>
                  </TableCell>
                  <TableCell><StatusBadge :status="row.designHit ? '已关联' : '缺失'" /></TableCell>
                  <TableCell><StatusBadge :status="row.tasks ? '已关联' : '缺失'" /></TableCell>
                  <TableCell><StatusBadge :status="row.commits ? '已关联' : '缺失'" /></TableCell>
                  <TableCell>
                    <div class="flex flex-col gap-1">
                      <span v-for="c in row.cases" :key="c.id" class="text-xs"
                        >{{ c.id }} {{ c.title }}
                        <StatusBadge
                          :status="
                            c.status === 'passed'
                              ? '通过'
                              : c.status === 'pending'
                                ? '待执行'
                                : c.status === 'candidate'
                                  ? '待确认'
                                  : '失败'
                          "
                      /></span>
                      <StatusBadge v-if="!row.cases.length" status="缺失" />
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div class="mt-3 flex flex-wrap gap-2">
              <Badge v-for="m in missingTrace" :key="m" variant="outline">{{ m }}</Badge>
              <span v-if="!missingTrace.length" class="text-xs text-muted-foreground"
                >当前未发现缺失关系。</span
              >
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle class="text-sm">交付与生产追溯</CardTitle></CardHeader>
          <CardContent class="grid gap-3 md:grid-cols-3 text-sm">
            <div class="rounded-md border p-3">
              <div class="text-xs text-muted-foreground">交付单元</div>
              <div
                v-for="u in prep?.units ?? []"
                :key="u.id"
                class="mt-1 flex items-center justify-between gap-2"
              >
                <span>{{ u.id }} {{ u.name }}</span
                ><StatusBadge :status="u.status" />
              </div>
              <div v-if="!(prep?.units ?? []).length" class="mt-1 text-xs text-muted-foreground">
                尚未形成交付单元
              </div>
            </div>
            <div class="rounded-md border p-3">
              <div class="text-xs text-muted-foreground">关联版本</div>
              <RouterLink
                v-for="v in relatedVersions"
                :key="v.id"
                :to="`/versions/${v.id}`"
                class="mt-1 block text-sm underline-offset-4 hover:underline"
                >{{ v.id }} · {{ v.window }}</RouterLink
              >
              <div v-if="!relatedVersions.length" class="mt-1 text-xs text-muted-foreground">
                暂无关联版本
              </div>
            </div>
            <div class="rounded-md border p-3">
              <div class="text-xs text-muted-foreground">生产反馈</div>
              <div
                v-for="p in store.problems.filter((x) => x.fixReqId === String(route.params.id))"
                :key="p.id"
                class="mt-1 text-sm"
              >
                <RouterLink
                  :to="`/production/problems?focus=${p.id}`"
                  class="underline-offset-4 hover:underline"
                  >{{ p.id }} {{ p.title }}</RouterLink
                >
              </div>
              <div
                v-if="!store.problems.some((x) => x.fixReqId === String(route.params.id))"
                class="mt-1 text-xs text-muted-foreground"
              >
                暂无直接关联生产问题
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- 历史 -->
      <div v-else-if="tab === 'history'" class="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            ><CardTitle class="flex items-center gap-2 text-sm"
              ><History class="size-4" /> 需求历史</CardTitle
            ></CardHeader
          >
          <CardContent class="flex flex-col gap-3">
            <div v-for="(h, i) in req.history" :key="i" class="border-l-2 pl-3 text-sm">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-medium">{{ h.action }}</span><span
                  class="text-xs text-muted-foreground"
                  >{{ h.actor }} · {{ h.at }}</span
                >
              </div>
              <div class="text-xs text-muted-foreground">{{ h.detail }}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle class="text-sm">门禁核验历史</CardTitle></CardHeader>
          <CardContent class="flex flex-col gap-3">
            <div v-for="g in reqGates" :key="g.id" class="rounded-md border p-3 text-sm">
              <div class="flex items-center justify-between gap-2">
                <span class="font-medium">{{ g.id }} {{ g.rule }}</span
                ><StatusBadge :status="g.status" />
              </div>
              <div class="mt-1 text-xs text-muted-foreground">
                当前依据：{{ g.basis }}；{{ g.evidence }}
              </div>
              <div v-for="(h, i) in g.history" :key="i" class="mt-1 text-xs text-muted-foreground">
                {{ h.at }} · {{ h.actor }} · {{ h.from }} → {{ h.to }} · {{ h.note }}
              </div>
              <div v-if="!g.history.length" class="mt-1 text-xs text-muted-foreground">
                暂无状态变化历史
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- 阶段工作区 + 右侧行动区 -->
      <div v-else class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div class="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader class="pb-3">
              <div class="flex flex-wrap items-center gap-2">
                <CardTitle class="text-base"
                  >{{ selectedStage === 'receive' ? '接收' : stageLabel }}阶段工作区</CardTitle
                >
                <Badge v-if="isCurrent" variant="default">当前阶段</Badge>
                <Badge v-else-if="isPast" variant="secondary">历史只读</Badge>
                <Badge v-else variant="outline">后续计划预览</Badge>
              </div>
              <CardDescription>{{ stageStateNote }}</CardDescription>
            </CardHeader>
            <CardContent
              class="flex flex-col gap-4"
              :class="!isCurrent ? 'pointer-events-none opacity-90' : ''"
            >
              <!-- 接收 -->
              <template v-if="selectedStage === 'receive'">
                <div class="grid gap-3 text-sm md:grid-cols-2">
                  <div class="rounded-md border p-3">
                    <div class="text-xs text-muted-foreground">来源</div>
                    {{ req.rawMaterial?.source || '未登记' }}
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="text-xs text-muted-foreground">上游编号 / 系统</div>
                    {{ req.upstream }} · {{ store.systemName(req.systemId) }}
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="text-xs text-muted-foreground">提出者 / 主责</div>
                    业务提出人（合成） · {{ store.userName(req.ownerId) }}
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="text-xs text-muted-foreground">接收时间</div>
                    {{ req.rawMaterial?.receivedAt || req.createdAt }}
                  </div>
                  <div class="rounded-md border p-3 md:col-span-2">
                    <div class="text-xs text-muted-foreground">原始文件</div>
                    <div class="font-medium">{{ req.rawMaterial?.name || '无' }}</div>
                    <p class="mt-1 text-xs text-muted-foreground">{{ req.rawMaterial?.excerpt }}</p>
                  </div>
                </div>
                <div class="rounded-md border p-3 text-xs text-muted-foreground">
                  查重提示：相似主题需求存在时不自动合并，由需求责任人人工关联。接收前必须确认来源与责任；转交/拒绝需留痕（模拟入口）。
                  <div v-if="req.duplicateOf" class="mt-2 flex flex-wrap items-center gap-2">
                    <Badge variant="secondary"
                      >已人工关联相似需求 {{ req.duplicateOf }}（不合并）</Badge
                    >
                  </div>
                  <div v-else class="mt-2 flex flex-wrap items-center gap-2">
                    <Select v-model="duplicateTarget"
                      ><SelectTrigger class="h-8 w-[240px] text-xs"
                        ><SelectValue
                          placeholder="选择相似需求（人工关联，不自动合并）" /></SelectTrigger
                      ><SelectContent
                        ><SelectItem
                          v-for="r in store.requirements.filter((x) => x.id !== reqId)"
                          :key="r.id"
                          :value="r.id"
                          >{{ r.id }} {{ r.title }}（{{
                            store.stageLabel(r.currentStage)
                          }}）</SelectItem
                        ></SelectContent
                      ></Select
                    >
                    <Button
                      size="sm"
                      variant="outline"
                      class="h-8 text-xs"
                      :disabled="!duplicateTarget || !store.can('req.edit')"
                      @click="
                        (report(store.linkDuplicateRequirement(req.id, duplicateTarget)),
                        (duplicateTarget = ''))
                      "
                      >人工关联相似需求</Button
                    >
                  </div>
                </div>
                <div class="flex flex-wrap gap-2">
                  <Button
                    v-if="isCurrent"
                    size="sm"
                    :disabled="!store.can('req.edit')"
                    @click="report(store.acceptRequirement(req.id))"
                    ><Check class="size-4" /> 接收并进入分析</Button
                  >
                  <Button v-else size="sm" disabled>已接收</Button>
                  <Button size="sm" variant="outline" @click="goAi"
                    ><Sparkles class="size-4" /> AI 解析材料</Button
                  >
                </div>
              </template>

              <!-- 分析 -->
              <template v-else-if="selectedStage === 'analysis'">
                <div v-if="analysis" class="flex flex-col gap-4">
                  <div class="grid gap-3 md:grid-cols-2">
                    <div class="rounded-md border p-3 text-sm">
                      <div class="mb-1 text-xs text-muted-foreground">需求概述</div>
                      {{ analysis.overview || '待填写' }}
                    </div>
                    <div class="rounded-md border p-3 text-sm">
                      <div class="mb-1 text-xs text-muted-foreground">范围</div>
                      {{ analysis.scope || '待填写' }}
                    </div>
                  </div>
                  <div>
                    <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-sm font-medium">业务规则与规格条目</span
                        ><Badge v-if="analysis.srsVersion" variant="secondary"
                          >规格说明书 {{ analysis.srsVersion }}</Badge
                        >
                      </div>
                      <div class="flex flex-wrap gap-1">
                        <Button
                          v-if="isCurrent"
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('ai.run')"
                          @click="runQuick('minutes-analyze')"
                          ><Sparkles class="size-4" /> 分析沟通纪要</Button
                        >
                        <Button
                          v-if="isCurrent"
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('ai.run')"
                          @click="runQuick('spec-generate')"
                          ><Sparkles class="size-4" /> 生成规格与验收标准候选</Button
                        >
                        <Button
                          v-if="isCurrent"
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('ai.run')"
                          @click="runQuick('spec-diff')"
                          ><Sparkles class="size-4" /> 生成规格差异候选</Button
                        >
                        <Button
                          v-if="isCurrent"
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('req.edit')"
                          @click="openSrs"
                          >生成需求规格说明书</Button
                        >
                      </div>
                    </div>
                    <div class="mb-2 flex flex-wrap gap-1">
                      <Badge v-for="r in analysis.rules" :key="r" variant="secondary">{{
                        r
                      }}</Badge><span
                        v-if="!analysis.rules.length"
                        class="text-xs text-muted-foreground"
                        >暂无规则</span
                      >
                    </div>
                    <div class="rounded-md border">
                      <Table>
                        <TableHeader
                          ><TableRow
                            ><TableHead>编号</TableHead><TableHead>规格标题</TableHead
                            ><TableHead>规格描述</TableHead><TableHead>版本</TableHead
                            ><TableHead>原文定位</TableHead></TableRow
                          ></TableHeader
                        >
                        <TableBody>
                          <TableRow v-for="s in analysis.specs" :key="s.id">
                            <TableCell class="font-mono text-xs">{{ s.id }}</TableCell>
                            <TableCell class="text-sm font-medium">{{ s.title }}</TableCell>
                            <TableCell class="text-sm">{{ s.text }}</TableCell>
                            <TableCell
                              ><Badge variant="outline">v{{ s.version }}</Badge
                              ><Badge v-if="s.history?.length" variant="secondary" class="ml-1"
                                >保留 {{ s.history.length }} 个旧版本</Badge
                              ></TableCell
                            >
                            <TableCell class="text-xs text-muted-foreground">{{
                              s.sourceRef
                            }}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </div>
                    <div
                      v-if="analysis.specs.some((s) => s.history?.length)"
                      class="mt-2 flex flex-col gap-1 rounded-md border border-dashed p-3 text-xs"
                    >
                      <div class="font-medium text-foreground">
                        规格版本历史与差异（修改规格后保留旧版本）
                      </div>
                      <template v-for="s in analysis.specs" :key="`h-${s.id}`">
                        <div
                          v-for="h in s.history ?? []"
                          :key="`${s.id}-v${h.version}`"
                          class="border-l-2 pl-2"
                        >
                          <span class="font-mono">{{ s.id }} v{{ h.version }}（旧）</span>：{{
                            h.text
                          }}
                          <span class="text-muted-foreground"
                            >→ 当前 v{{ s.version }}：{{ s.text }}（{{ h.at }} ·
                            {{ h.reason }}）</span
                          >
                        </div>
                      </template>
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <span class="text-xs text-muted-foreground">验收标准：</span>
                      <Badge v-for="a in analysis.acs" :key="a.id" variant="outline"
                        >{{ a.id }} {{ a.text }}
                        <span class="ml-1 text-muted-foreground"
                          >↔ {{ a.specIds.join('/') }}</span
                        ></Badge
                      >
                    </div>
                  </div>

                  <div>
                    <div class="mb-2 flex items-center justify-between">
                      <div class="text-sm font-medium">
                        需求疑问（{{ analysis.questions.length }}）
                      </div>
                      <Button
                        v-if="isCurrent"
                        size="sm"
                        variant="outline"
                        :disabled="!store.can('ai.run')"
                        @click="runQuick('question-detect')"
                        ><Sparkles class="size-4" /> 识别需求疑问</Button
                      >
                    </div>
                    <div class="flex flex-col gap-2">
                      <div
                        v-for="q in analysis.questions"
                        :key="q.id"
                        class="rounded-md border p-3 text-sm"
                        :class="
                          q.blocking && q.status !== 'confirmed' ? 'border-destructive/40' : ''
                        "
                      >
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ q.id }}</span>
                          <span class="font-medium">{{ q.text }}</span>
                          <Badge v-if="q.blocking" variant="destructive">阻断</Badge>
                          <StatusBadge
                            class="ml-auto"
                            :status="
                              q.status === 'pending'
                                ? '待答复'
                                : q.status === 'answered'
                                  ? '待确认'
                                  : '已确认'
                            "
                          />
                        </div>
                        <div class="mt-1 text-xs text-muted-foreground">
                          提出 {{ q.proposer }} · 责任 {{ store.userName(q.ownerId) }} · 答复人
                          {{ store.userName(q.answererId) }} · 期限 {{ q.due }} · 来源
                          {{ q.sourceRef || '—' }}
                        </div>
                        <div v-if="q.answer" class="mt-2 rounded bg-muted/50 p-2 text-xs">
                          <span class="text-muted-foreground">业务答复：</span>{{ q.answer }}
                        </div>
                        <div
                          v-if="q.status === 'pending'"
                          class="mt-2 flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            v-model="answerDraft[q.id]"
                            placeholder="以业务确认人角色填写答复"
                            class="h-8 text-xs"
                          />
                          <Button
                            size="sm"
                            :disabled="store.role !== 'BUSINESS'"
                            @click="
                              report(store.answerQuestion(req.id, q.id, answerDraft[q.id] || ''))
                            "
                            >提交答复</Button
                          >
                        </div>
                        <div
                          v-if="q.status === 'answered'"
                          class="mt-2 flex flex-wrap items-center gap-2"
                        >
                          <Button
                            size="sm"
                            :disabled="!store.can('question.confirm')"
                            @click="report(store.confirmQuestion(req.id, q.id))"
                            ><Check class="size-4" /> 确认关闭</Button
                          >
                          <span
                            v-if="!store.can('question.confirm')"
                            class="text-xs text-muted-foreground"
                            >需需求责任人/研发负责人确认</span
                          >
                        </div>
                        <div
                          v-if="q.status === 'pending' && store.role !== 'BUSINESS'"
                          class="mt-1 text-xs text-muted-foreground"
                        >
                          需切换为业务确认人（顾敏）答复。
                        </div>
                      </div>
                    </div>
                    <div
                      class="mt-2 flex flex-col gap-2 rounded-md border border-dashed p-2 sm:flex-row sm:items-center"
                    >
                      <Input
                        v-model="newQuestion"
                        placeholder="补充疑问…"
                        class="h-8 flex-1 text-xs"
                      />
                      <label class="flex items-center gap-1.5 text-xs"
                        ><Checkbox v-model="newQuestionBlocking" /> 阻断</label
                      >
                      <Button
                        size="sm"
                        variant="outline"
                        @click="
                          (report(store.addQuestion(req.id, newQuestion, newQuestionBlocking)),
                          (newQuestion = ''))
                        "
                        ><Plus class="size-4" /> 新增疑问</Button
                      >
                    </div>
                  </div>

                  <div class="rounded-md border p-3">
                    <div class="flex flex-wrap items-center gap-2 text-sm">
                      <span class="font-medium">分析评审状态</span>
                      <StatusBadge
                        :status="
                          analysis.reviewStatus === 'none'
                            ? '草稿'
                            : analysis.reviewStatus === 'submitted'
                              ? '待审批'
                              : '已批准'
                        "
                      />
                      <span v-if="analysis.reviewComment" class="text-xs text-muted-foreground">{{
                        analysis.reviewComment
                      }}</span>
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <Button
                        v-if="isCurrent && analysis.reviewStatus === 'none'"
                        size="sm"
                        :disabled="!store.can('req.submit')"
                        @click="report(store.submitAnalysisReview(req.id))"
                        ><Send class="size-4" /> 提交分析评审</Button
                      >
                      <span v-if="!store.can('req.submit')" class="text-xs text-muted-foreground"
                        >当前角色 {{ store.currentUser.roleLabel }} 不可提交（需
                        BA/需求责任人）。</span
                      >
                    </div>
                    <div class="mt-2">
                      <ApprovalInline :object-id="req.id" prefix="analysis-approve:" />
                    </div>
                    <div
                      v-if="analysis.questions.some((q) => q.blocking && q.status !== 'confirmed')"
                      class="mt-2 flex items-center gap-2 rounded bg-destructive/10 p-2 text-xs text-destructive"
                    >
                      <AlertTriangle class="size-4" /> 阻断疑问未确认关闭：不得提交评审或进入立项。
                    </div>
                  </div>
                </div>
                <EmptyState v-else title="分析数据尚未初始化" description="请先完成接收。" />
              </template>

              <!-- 立项 -->
              <template v-else-if="selectedStage === 'project'">
                <div v-if="project" class="flex flex-col gap-4">
                  <div class="grid gap-3 text-sm md:grid-cols-2">
                    <div class="rounded-md border p-3">
                      <div class="text-xs text-muted-foreground">初步方案与可行性</div>
                      {{ project.feasibility || '待填写' }}
                    </div>
                    <div class="rounded-md border p-3">
                      <div class="text-xs text-muted-foreground">估算区间</div>
                      {{ project.estimates || '待估算' }}
                    </div>
                    <div class="rounded-md border p-3">
                      <div class="text-xs text-muted-foreground">
                        立项材料（{{ project.materials.length }}）
                      </div>
                      <div class="mt-1 flex flex-wrap gap-1">
                        <Badge v-for="m in project.materials" :key="m" variant="secondary">{{
                          m
                        }}</Badge><span
                          v-if="!project.materials.length"
                          class="text-xs text-muted-foreground"
                          >暂无材料</span
                        >
                      </div>
                    </div>
                    <div class="rounded-md border p-3">
                      <div class="text-xs text-muted-foreground">提前准备许可</div>
                      {{
                        project.earlyPrepAllowed
                          ? '已许可'
                          : '未许可（待批准/已拒绝/未知状态阻断正式实施）'
                      }}
                    </div>
                  </div>
                  <div v-if="isCurrent" class="rounded-md border border-dashed p-3">
                    <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div class="text-sm font-medium">编辑立项材料草稿（可编辑并提交立项）</div>
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="!store.can('ai.run')"
                        @click="runQuick('feasibility')"
                        ><Sparkles class="size-4" /> AI 可行性与立项材料候选</Button
                      >
                    </div>
                    <div class="grid gap-2 md:grid-cols-2">
                      <Textarea
                        v-model="projectForm.feasibility"
                        rows="3"
                        class="text-sm"
                        placeholder="技术可行性、初步方案与备选方案比较"
                      />
                      <Textarea
                        v-model="projectForm.estimates"
                        rows="3"
                        class="text-sm"
                        placeholder="初步工作量估算区间与依据"
                      />
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <Input
                        v-model="projectForm.materialNote"
                        class="h-8 max-w-xs text-xs"
                        placeholder="新增立项材料名称（如 立项申请材料）"
                      /><Button
                        size="sm"
                        :disabled="!store.can('req.edit') && !store.can('req.review')"
                        @click="saveProjectDraft"
                        >保存立项材料草稿</Button
                      ><span class="self-center text-xs text-muted-foreground"
                        >保存为草稿，不自动批准立项</span
                      >
                    </div>
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="mb-2 text-sm font-medium">外部立项状态（模拟）</div>
                    <div class="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
                      <Input v-model="externalId" placeholder="外部编号" class="h-9" />
                      <Select v-model="externalStatus">
                        <SelectTrigger class="h-9"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="待审批">待审批</SelectItem>
                          <SelectItem value="已批准">已批准</SelectItem>
                          <SelectItem value="已拒绝">已拒绝</SelectItem>
                          <SelectItem value="未知">未知</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        size="sm"
                        class="h-9"
                        @click="
                          report(store.recordExternalApproval(req.id, externalId, externalStatus))
                        "
                        >登记外部状态</Button
                      >
                    </div>
                    <div class="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span class="text-muted-foreground">当前登记：</span>
                      <Badge variant="outline">{{ project.externalId || '未登记' }}</Badge>
                      <StatusBadge
                        :status="
                          project.externalStatus === '已批准'
                            ? '已批准'
                            : project.externalStatus === '已拒绝'
                              ? '已拒绝'
                              : project.externalStatus === '待审批'
                                ? '待审批'
                                : '未知'
                        "
                      />
                      <span v-if="project.externalStatus !== '已批准'" class="text-destructive"
                        >待审批 / 已拒绝 / 未知状态分别显示，且均阻断正式实施。</span
                      >
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button
                      v-if="isCurrent"
                      size="sm"
                      :disabled="!store.can('req.review')"
                      @click="report(store.approveProject(req.id))"
                      ><Check class="size-4" /> 批准立项并进入计划</Button
                    >
                    <span v-if="!store.can('req.review')" class="text-xs text-muted-foreground"
                      >立项批准需研发负责人（周宁）办理。</span
                    >
                    <Badge v-if="project.approved" variant="default">立项已批准</Badge>
                  </div>
                </div>
                <EmptyState
                  v-else
                  title="立项数据尚未初始化"
                  description="分析评审通过后进入立项阶段。"
                />
              </template>

              <!-- 计划 -->
              <template v-else-if="selectedStage === 'plan'">
                <div class="flex flex-col gap-4">
                  <div class="grid gap-3 text-sm md:grid-cols-2">
                    <div class="rounded-md border p-3">
                      <div class="text-xs text-muted-foreground">计划目标</div>
                      {{ plan?.objective || '待制定计划；候选版本不等于正式纳入' }}
                    </div>
                    <div class="rounded-md border p-3">
                      <div class="text-xs text-muted-foreground">里程碑与候选版本</div>
                      <div class="mt-1 flex flex-wrap gap-1">
                        <Badge v-for="m in plan?.milestones ?? []" :key="m" variant="secondary">{{
                          m
                        }}</Badge><Badge
                          v-for="v in req.candidateVersions"
                          :key="v"
                          variant="outline"
                          >候选 {{ v }}</Badge
                        >
                      </div>
                    </div>
                  </div>
                  <div
                    v-if="planPreview.length"
                    class="flex flex-col gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
                  >
                    <div class="flex items-center gap-2 font-medium text-destructive">
                      <AlertTriangle class="size-4" />
                      候选资源占用预演（未批准，不改变正式任务与容量）
                    </div>
                    <div v-for="p in planPreview" :key="p.userId" class="text-xs">
                      {{ p.name }}（{{ p.roleLabel }}）2026-12-21 周：正式占用 {{ p.formal }}h +
                      本需求候选 {{ p.candidate }}h = 预演 {{ p.total }}h / 可用
                      {{ p.available }}h，{{
                        p.gap > 0 ? `预演缺口 ${p.gap}h（需调整候选负责人或正式容量）` : '无缺口'
                      }}。
                    </div>
                    <div class="text-xs text-muted-foreground">
                      正式已分配：{{
                        planPreview.map((p) => `${p.name} ${p.formal}h`).join('、')
                      }}；以上正式占用在批准前保持不变。
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <div class="text-sm font-medium">
                      计划候选任务（{{ planCandidates.length }}）
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      :disabled="!store.can('ai.run')"
                      @click="runQuick('task-split')"
                      ><Sparkles class="size-4" /> AI 拆解研发任务</Button
                    >
                  </div>
                  <div class="flex flex-col gap-2">
                    <div
                      v-for="c in planCandidates"
                      :key="c.id"
                      class="rounded-md border border-dashed p-3 text-sm"
                    >
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-mono text-xs">{{ c.id }}</span><span
                          class="font-medium"
                          >{{ c.title }}</span
                        ><Badge variant="secondary">计划候选 · 未批准</Badge>
                        <div class="ml-auto flex items-center gap-2">
                          <Select
                            :model-value="c.ownerId"
                            @update:model-value="(v) => savePlanCandidateOwner(c.id, v)"
                          >
                            <SelectTrigger class="h-8 w-[130px] text-xs"
                              ><SelectValue
                            /></SelectTrigger>
                            <SelectContent
                              ><SelectItem
                                v-for="u in store.users.filter((u) => u.role === 'DEV')"
                                :key="u.id"
                                :value="u.id"
                                >{{ u.name }}（剩余
                                {{ store.capacity(u.id).remaining }}h）</SelectItem
                              ></SelectContent
                            >
                          </Select>
                          <Button
                            size="sm"
                            variant="ghost"
                            class="h-7 text-xs"
                            :disabled="!store.can('req.edit') && !store.can('plan.approve')"
                            @click="report(store.removePlanCandidate(req.id, c.id))"
                            >移除</Button
                          >
                        </div>
                      </div>
                      <div class="mt-1 text-xs text-muted-foreground">
                        {{ store.userName(c.ownerId) }} · 预计 {{ c.estimateH }}h · {{ c.start }} ~
                        {{ c.end }} · 成果：{{ c.deliverable }}；验收：{{ c.acceptance }}
                      </div>
                      <div
                        v-if="planPreview.find((p) => p.userId === c.ownerId && p.gap > 0)"
                        class="mt-1 text-xs text-destructive"
                      >
                        该候选负责人预演缺口
                        {{
                          planPreview.find((p) => p.userId === c.ownerId)?.gap
                        }}h，请调整候选负责人后再批准计划。
                      </div>
                    </div>
                    <EmptyState
                      v-if="!planCandidates.length && !reqTasks.length"
                      title="暂无计划候选/任务"
                      description="点击「AI 拆解研发任务」生成计划候选并在预演中调整；正式任务仅在批准计划后生成。"
                    />
                  </div>
                  <div v-if="reqTasks.length">
                    <div class="mb-2 text-sm font-medium">
                      已提交正式任务（{{ reqTasks.length }}）
                    </div>
                    <div
                      v-for="t in reqTasks"
                      :key="t.id"
                      class="mb-2 rounded-md border p-3 text-sm"
                    >
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-mono text-xs">{{ t.id }}</span><span
                          class="font-medium"
                          >{{ t.title }}</span
                        ><StatusBadge :status="t.status" /><span
                          class="ml-auto text-xs text-muted-foreground"
                          >{{ store.userName(t.ownerId) }} · 预计 {{ t.estimateH }}h · 实际
                          {{ t.actualH }}h</span
                        >
                      </div>
                      <div class="mt-1 text-xs text-muted-foreground">来源：{{ t.source }}</div>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button
                      v-if="isCurrent"
                      size="sm"
                      :disabled="!store.can('plan.approve')"
                      @click="report(store.approvePlan(req.id))"
                      ><Check class="size-4" /> 批准计划并进入设计</Button
                    >
                    <Badge v-if="plan?.approved" variant="default"
                      >计划已批准（基线 {{ plan.originalApprovedAt }}）</Badge
                    >
                    <span v-if="!store.can('plan.approve')" class="text-xs text-muted-foreground"
                      >计划批准需研发负责人（周宁）；批准前候选不改变正式任务与资源分配。</span
                    >
                  </div>
                </div>
              </template>

              <!-- 设计 -->
              <template v-else-if="selectedStage === 'design'">
                <div v-if="design" class="flex flex-col gap-4">
                  <div class="grid gap-2 text-sm md:grid-cols-2">
                    <div class="rounded-md border p-3">
                      <div class="mb-1 text-xs text-muted-foreground">
                        规格与设计覆盖关系（逐条）
                      </div>
                      <div
                        v-for="s in analysis?.specs ?? []"
                        :key="s.id"
                        class="flex flex-wrap items-center gap-2 py-0.5 text-xs"
                      >
                        <Badge
                          :variant="designMissing.includes(s.id) ? 'destructive' : 'default'"
                          >{{ designMissing.includes(s.id) ? '未覆盖' : '已覆盖' }}</Badge><span
                          class="font-mono"
                          >{{ s.id }}</span
                        ><span>{{ s.title }}</span>
                      </div>
                      <div v-if="designMissing.length" class="mt-1 text-xs text-destructive">
                        待整改必要规格：{{
                          designMissing.join('、')
                        }}。未覆盖必要规格前不可提交正式设计评审。
                      </div>
                    </div>
                    <div class="rounded-md border p-3">
                      <div class="flex flex-wrap items-center gap-2 text-sm">
                        <span class="font-medium">覆盖检查与评审状态</span
                        ><StatusBadge
                          :status="design.coverageChecked ? '通过' : '待检查'"
                        /><StatusBadge
                          :status="
                            design.reviewStatus === 'none'
                              ? '草稿'
                              : design.reviewStatus === 'submitted'
                                ? '待审批'
                                : '已批准'
                          "
                        />
                      </div>
                      <div class="mt-2 flex flex-wrap gap-2">
                        <Button
                          v-if="isCurrent"
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('ai.run')"
                          @click="runQuick('design-draft')"
                          ><Sparkles class="size-4" /> AI 生成设计候选</Button
                        >
                        <Button
                          v-if="isCurrent"
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('ai.run')"
                          @click="runQuick('design-coverage')"
                          ><Sparkles class="size-4" /> AI 覆盖与一致性检查</Button
                        >
                        <Button
                          v-if="isCurrent"
                          size="sm"
                          :disabled="!store.can('req.submit') && !store.can('design.edit')"
                          @click="report(store.submitDesignReview(req.id))"
                          ><Send class="size-4" /> 提交设计评审</Button
                        >
                      </div>
                      <div class="mt-2">
                        <ApprovalInline :object-id="req.id" prefix="design-approve:" />
                      </div>
                      <div class="mt-2 text-xs text-muted-foreground">
                        AI 设计草稿与人工评审独立记录；人工编辑/设计依据变化后需重新覆盖检查与评审。
                      </div>
                    </div>
                  </div>
                  <div class="rounded-md border border-dashed p-3">
                    <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div class="text-sm font-medium">设计文档（按章节编辑）</div>
                      <Badge v-if="designDirty" variant="destructive">有未保存修改</Badge
                      ><Badge v-else-if="design.reviewStatus === 'approved'" variant="default"
                        >人工评审已通过基线</Badge
                      >
                    </div>
                    <Textarea
                      v-model="designSummary"
                      rows="2"
                      class="text-sm"
                      placeholder="设计概要 / 技术方案"
                      :disabled="!isCurrent"
                      @update:model-value="markDesignDirty"
                    />
                    <div class="mt-2 grid gap-3 md:grid-cols-2">
                      <div
                        v-for="(sec, idx) in designSections"
                        :key="idx"
                        class="rounded-md border p-3 text-sm"
                      >
                        <div class="mb-1 flex items-center gap-2">
                          <Input
                            v-model="sec.title"
                            class="h-8 text-sm font-medium"
                            :disabled="!isCurrent"
                            @update:model-value="markDesignDirty"
                          /><Button
                            size="sm"
                            variant="ghost"
                            class="h-7 text-xs"
                            :disabled="!isCurrent"
                            @click="removeDesignSection(idx)"
                            >移除章节</Button
                          >
                        </div>
                        <Textarea
                          v-model="sec.content"
                          rows="3"
                          class="text-sm"
                          :disabled="!isCurrent"
                          @update:model-value="markDesignDirty"
                        />
                      </div>
                    </div>
                    <div class="mt-2 flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="!isCurrent"
                        @click="addDesignSection"
                        >新增章节</Button
                      >
                      <Input
                        v-model="designImpacts"
                        class="h-8 text-xs sm:max-w-md"
                        placeholder="影响面（顿号/逗号分隔）"
                        :disabled="!isCurrent"
                        @update:model-value="markDesignDirty"
                      />
                      <Button
                        size="sm"
                        :disabled="
                          (!store.can('design.edit') && !store.can('req.edit')) || !isCurrent
                        "
                        @click="saveDesignDraft"
                        >保存设计草稿</Button
                      >
                      <span v-if="designDirty" class="text-xs text-destructive"
                        >请先保存设计草稿或放弃修改</span
                      >
                    </div>
                    <div v-if="!designSections.length" class="mt-2 text-xs text-muted-foreground">
                      暂无设计章节；可使用 AI 生成设计候选或新增章节。
                    </div>
                  </div>
                </div>
                <EmptyState
                  v-else
                  title="设计数据尚未初始化"
                  description="计划批准后进入设计阶段。"
                />
              </template>

              <!-- 开发 -->
              <template v-else-if="selectedStage === 'dev'">
                <div v-if="dev" class="flex flex-col gap-4">
                  <div
                    v-if="devGate"
                    class="rounded-md border p-3 text-sm"
                    :class="devGate.status === '阻断' ? 'border-destructive/40' : ''"
                  >
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-medium">提测门禁</span
                      ><StatusBadge :status="devGate.status" /><span
                        class="text-xs text-muted-foreground"
                        >{{ devGate.evidence }}</span
                      >
                    </div>
                    <div v-if="devGate.reason" class="mt-1 text-xs text-destructive">
                      阻断原因：{{ devGate.reason }}
                    </div>
                  </div>
                  <div class="rounded-md border p-3 text-sm">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-medium">当前代码基线与必要审查</span>
                      <Badge variant="outline">{{
                        latestCommit ? latestCommit.id : '无提交'
                      }}</Badge>
                      <StatusBadge
                        :status="
                          currentReview
                            ? currentReview.status === '待执行'
                              ? '待执行'
                              : currentReview.status
                            : '待检查'
                        "
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        class="ml-auto"
                        :disabled="!store.can('dev.commit') && !store.can('review.verify')"
                        @click="report(store.runCodeScan(req.id))"
                        ><RefreshCw class="size-3.5" /> 执行当前基线审查（模拟）</Button
                      >
                    </div>
                    <div class="mt-1 text-xs text-muted-foreground">
                      {{
                        currentReview
                          ? `${currentReview.id} · ${currentReview.ruleVersion} · 基线 ${currentReview.baseline} · ${currentReview.at}`
                          : '当前基线尚无审查任务；新增提交后旧审查结论失效'
                      }}。任务完成不等于提测通过。
                    </div>
                  </div>
                  <div>
                    <div class="mb-2 text-sm font-medium">开发任务与实际投入</div>
                    <div class="flex flex-col gap-2">
                      <div
                        v-for="t in stageTasks"
                        :key="t.id"
                        class="rounded-md border p-3 text-sm"
                      >
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ t.id }}</span><span
                            class="font-medium"
                            >{{ t.title }}</span
                          ><StatusBadge :status="t.status" /><Badge
                            v-if="t.accepted"
                            variant="secondary"
                            >成果已验收</Badge
                          ><span class="ml-auto text-xs text-muted-foreground"
                            >{{ store.userName(t.ownerId) }} · 预计 {{ t.estimateH }}h · 实际
                            {{ t.actualH }}h</span
                          >
                        </div>
                        <Progress :model-value="t.progress" class="mt-2 h-1.5" />
                        <div class="mt-1 text-xs text-muted-foreground">
                          成果：{{ t.deliverable }}；验收：{{ t.acceptance }}
                        </div>
                        <div class="mt-2 flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            :disabled="!store.can('task.log') && !store.can('dev.work')"
                            @click="report(store.logWork(t.id, 2, '开发投入（模拟）'))"
                            >登记投入 +2h</Button
                          >
                          <Button
                            size="sm"
                            variant="outline"
                            :disabled="!store.can('task.update') && !store.can('task.log')"
                            @click="report(store.completeTask(t.id))"
                            ><Check class="size-4" /> 完成任务</Button
                          >
                          <Button
                            size="sm"
                            variant="ghost"
                            @click="router.push({ path: '/planning', query: { task: t.id } })"
                            >任务详情/验收</Button
                          >
                        </div>
                      </div>
                      <EmptyState
                        v-if="!stageTasks.length"
                        title="暂无开发任务"
                        description="可在计划阶段拆解任务并批准。"
                      />
                    </div>
                  </div>
                  <div class="grid gap-3 md:grid-cols-2">
                    <div class="rounded-md border p-3 text-sm">
                      <div class="flex items-center gap-2 font-medium">
                        <span>自测与联调</span
                        ><StatusBadge :status="dev.selfTestDone ? '通过' : '待检查'" /><StatusBadge
                          :status="dev.integrationTested ? '通过' : '待检查'"
                        />
                      </div>
                      <p class="mt-1 text-xs text-muted-foreground">
                        {{ dev.selfTestNote || '尚未登记自测记录' }}
                      </p>
                      <div class="mt-2 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('dev.work')"
                          @click="report(store.markSelfTest(req.id))"
                          >登记自测完成</Button
                        >
                        <Button
                          size="sm"
                          variant="outline"
                          :disabled="!store.can('dev.work')"
                          @click="report(store.markIntegration(req.id))"
                          >登记联调完成</Button
                        >
                      </div>
                    </div>
                    <div class="rounded-md border p-3 text-sm">
                      <div class="font-medium">代码仓库与提交</div>
                      <div class="mt-2 flex gap-2">
                        <Input
                          v-model="commitMsg"
                          class="h-8 text-xs"
                          placeholder="提交说明（模拟 Commit）"
                        /><Button
                          size="sm"
                          :disabled="!store.can('dev.commit')"
                          @click="
                            (report(store.registerCommit(req.id, commitMsg)), (commitMsg = ''))
                          "
                          >关联提交</Button
                        >
                      </div>
                      <div class="mt-2 flex flex-col gap-1 text-xs">
                        <div
                          v-for="c in dev.commits"
                          :key="c.id"
                          class="flex flex-wrap items-center gap-2"
                        >
                          <span class="font-mono">{{ c.id }}</span><span>{{ c.message }}</span
                          ><Badge variant="outline">{{ c.baseline }}</Badge
                          ><span class="text-muted-foreground">{{ c.repo }} · {{ c.at }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div v-if="dev.aiContext" class="rounded-md border border-dashed p-3 text-xs">
                    <div class="mb-1 font-medium text-foreground">
                      已采纳 AI 实施上下文（仅辅助草稿）
                    </div>
                    {{ dev.aiContext }}
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      :disabled="!store.can('ai.run')"
                      @click="runQuick('dev-context')"
                      ><Sparkles class="size-4" /> AI 实施上下文与代码候选</Button
                    >
                    <Button
                      size="sm"
                      variant="outline"
                      :disabled="!store.can('ai.run')"
                      @click="runQuick('code-review')"
                      ><Sparkles class="size-4" /> AI Review 复核建议</Button
                    >
                  </div>
                  <div>
                    <div class="mb-2 text-sm font-medium">
                      Review 问题与整改（{{ dev.issues.length }}）
                    </div>
                    <div class="flex flex-col gap-2">
                      <div
                        v-for="issue in dev.issues"
                        :key="issue.id"
                        class="rounded-md border p-3 text-sm"
                        :class="issue.status === 'open' ? 'border-destructive/40' : ''"
                      >
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ issue.id }}</span><span
                            class="font-medium"
                            >{{ issue.title }}</span
                          ><StatusBadge :status="issue.severity" /><StatusBadge
                            :status="
                              issue.status === 'open'
                                ? '阻断'
                                : issue.status === 'fixed'
                                  ? '待复核'
                                  : '通过'
                            "
                          /><span class="ml-auto text-xs text-muted-foreground"
                            >{{ issue.file }}:{{ issue.line }} · Commit {{ issue.commitId }}</span
                          >
                        </div>
                        <p class="mt-1 text-xs text-muted-foreground">{{ issue.description }}</p>
                        <div
                          v-if="issue.status === 'open'"
                          class="mt-2 flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            v-model="fixReason[issue.id]"
                            class="h-8 text-xs"
                            placeholder="整改说明（DEV 提交）"
                          /><Button
                            size="sm"
                            :disabled="!store.can('dev.fix')"
                            @click="
                              report(store.fixIssue(req.id, issue.id, fixReason[issue.id] || ''))
                            "
                            >提交整改</Button
                          >
                        </div>
                        <div
                          v-if="issue.status === 'fixed'"
                          class="mt-2 flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            v-model="verifyComment[issue.id]"
                            class="h-8 text-xs"
                            placeholder="独立复核意见（PM/QA/RM，提交整改人不可复核）"
                          /><Button
                            size="sm"
                            :disabled="!store.can('review.verify')"
                            @click="
                              report(
                                store.verifyIssue(
                                  req.id,
                                  issue.id,
                                  'verified',
                                  verifyComment[issue.id] || '整改证据有效',
                                ),
                              )
                            "
                            >复核通过</Button
                          ><Button
                            size="sm"
                            variant="outline"
                            :disabled="!store.can('review.verify')"
                            @click="
                              report(
                                store.verifyIssue(
                                  req.id,
                                  issue.id,
                                  'reopen',
                                  verifyComment[issue.id] || '整改证据不足',
                                ),
                              )
                            "
                            >退回</Button
                          >
                        </div>
                        <div v-if="issue.aiSuggestion" class="mt-2 rounded bg-muted/50 p-2 text-xs">
                          <span class="text-muted-foreground"
                            >AI 复核建议（仅候选，不代替人工裁决）：</span
                          >{{ issue.aiSuggestion }}
                        </div>
                        <div
                          v-for="(h, i) in issue.history"
                          :key="i"
                          class="mt-1 text-[11px] text-muted-foreground"
                        >
                          {{ h.at }} · {{ h.actor }} · {{ h.action }}：{{ h.detail }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button
                      v-if="isCurrent"
                      size="sm"
                      :disabled="!store.can('dev.submit')"
                      @click="report(store.submitDevToSit(req.id))"
                      ><Send class="size-4" /> 提交提测（进入 SIT）</Button
                    >
                    <Badge v-if="dev.submitStatus === 'passed'" variant="default">提测已通过</Badge>
                    <span v-if="!store.can('dev.submit')" class="text-xs text-muted-foreground"
                      >提测需开发工程师（陈工/唐工）提交；当前基线覆盖、阻断问题与自测联调必须符合。</span
                    >
                  </div>
                </div>
                <EmptyState
                  v-else
                  title="开发数据尚未初始化"
                  description="设计评审通过后进入开发阶段。"
                />
              </template>

              <!-- SIT -->
              <template v-else-if="selectedStage === 'sit'">
                <div v-if="sit" class="flex flex-col gap-4">
                  <div
                    v-if="sit.basisInvalidated"
                    class="flex flex-col gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
                  >
                    <div class="flex items-center gap-2 font-medium text-destructive">
                      <AlertTriangle class="size-4" /> 测试依据已变化，原测试结果需重新核验
                    </div>
                    <div class="text-xs">
                      失效原因：{{
                        sit.invalidatedReason || '规格/需求变更或代码提交变化'
                      }}。原通过/失败结果与测试报告已标记失效，需重新核验并重新登记实际结果后方可准出。
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      class="self-start"
                      :disabled="!store.can('test.manage')"
                      @click="report(store.revalidateSit(req.id))"
                      >重新核验测试依据（重置受影响用例为待执行）</Button
                    >
                  </div>
                  <div class="flex flex-wrap items-center gap-2 text-sm">
                    <span class="text-muted-foreground">测试环境：</span
                    ><Badge variant="outline">{{ sit.env }}</Badge>
                    <span class="text-muted-foreground">报告版本：</span
                    ><Badge variant="secondary">{{ sit.reportVersion || '未形成' }}</Badge>
                    <StatusBadge
                      :status="sit.basisInvalidated ? '失效' : sit.passed ? '通过' : '待检查'"
                    />
                    <span class="ml-auto text-xs text-muted-foreground"
                      >实际结果与证据必须显式录入，不得自动复制预期结果；候选/未执行不计入通过</span
                    >
                  </div>
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="text-sm font-medium">
                      用例与预期 / 实际结果（{{ sit.cases.length }}）
                    </div>
                    <div class="flex flex-wrap gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="!store.can('ai.run')"
                        @click="runQuick('test-cases')"
                        ><Sparkles class="size-4" /> AI 生成测试用例候选</Button
                      ><Button
                        size="sm"
                        variant="outline"
                        :disabled="!store.can('ai.run')"
                        @click="runQuick('sit-regression')"
                        ><Sparkles class="size-4" /> AI 回归范围建议</Button
                      >
                    </div>
                  </div>
                  <div class="rounded-md border">
                    <Table>
                      <TableHeader
                        ><TableRow
                          ><TableHead>编号</TableHead><TableHead>用例</TableHead
                          ><TableHead>类型/规格</TableHead><TableHead>预期</TableHead
                          ><TableHead>实际结果 / 证据（执行人显式录入）</TableHead
                          ><TableHead>状态</TableHead><TableHead>操作</TableHead></TableRow
                        ></TableHeader
                      >
                      <TableBody>
                        <TableRow v-for="tc in sit.cases" :key="tc.id">
                          <TableCell class="font-mono text-xs">{{ tc.id }}</TableCell>
                          <TableCell class="text-sm font-medium">{{ tc.title }}</TableCell>
                          <TableCell class="text-xs"
                            ><Badge variant="outline">{{ tc.type }}</Badge>
                            <div class="mt-1">{{ tc.specRef }}</div></TableCell
                          >
                          <TableCell class="text-xs">{{ tc.expected }}</TableCell>
                          <TableCell class="min-w-[200px] text-xs">
                            <template v-if="tc.status === 'candidate'"
                              ><span class="text-muted-foreground"
                                >候选未纳入，不计入通过</span
                              ></template
                            >
                            <template v-else-if="tc.status === 'pending' || tc.status === 'failed'">
                              <Input
                                v-model="actualMap[tc.id]"
                                class="mb-1 h-7 text-xs"
                                placeholder="实际结果（必填）"
                              />
                              <Input
                                v-model="evidenceMap[tc.id]"
                                class="h-7 text-xs"
                                placeholder="证据/记录编号（必填）"
                              />
                            </template>
                            <template v-else>
                              <div>实际：{{ tc.actual }}</div>
                              <div class="text-muted-foreground">
                                证据：{{ tc.evidence }} · {{ tc.executor }} · {{ tc.executedAt }}
                              </div>
                            </template>
                          </TableCell>
                          <TableCell
                            ><StatusBadge
                              :status="
                                tc.status === 'candidate'
                                  ? '待确认'
                                  : tc.status === 'pending'
                                    ? '待执行'
                                    : tc.status === 'passed'
                                      ? '通过'
                                      : '失败'
                              "
                          /></TableCell>
                          <TableCell>
                            <div v-if="tc.status === 'candidate'" class="flex flex-col gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                :disabled="!store.can('test.manage')"
                                @click="report(store.acceptCandidateCase(req.id, tc.id))"
                                >纳入用例</Button
                              ><span class="text-[11px] text-muted-foreground">候选不算通过</span>
                            </div>
                            <div v-else-if="tc.status === 'pending'" class="flex flex-wrap gap-1">
                              <Button
                                size="sm"
                                class="h-7 text-xs"
                                :disabled="!store.can('test.execute')"
                                @click="addTestEvidence(tc.id, 'passed')"
                                >登记通过</Button
                              >
                              <Button
                                size="sm"
                                variant="outline"
                                class="h-7 text-xs"
                                :disabled="!store.can('test.execute')"
                                @click="addTestEvidence(tc.id, 'failed')"
                                >登记失败</Button
                              >
                            </div>
                            <div v-else-if="tc.status === 'failed'" class="flex flex-wrap gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                class="h-7 text-xs"
                                :disabled="!store.can('test.execute')"
                                @click="addTestEvidence(tc.id, 'passed')"
                                >回归通过</Button
                              >
                              <span class="text-[11px] text-muted-foreground"
                                >需填写实际结果与证据</span
                              >
                            </div>
                            <span v-else class="text-xs text-muted-foreground">已登记实际结果</span>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  <div v-if="!sit.cases.length" class="text-xs text-muted-foreground">
                    暂无测试用例；可通过 AI 生成候选并由测试负责人纳入。
                  </div>
                  <div>
                    <div class="mb-2 text-sm font-medium">
                      缺陷及整改闭环（发现 → 确认 → 修复 → 回归 → 复核 → 关闭）
                    </div>
                    <div class="flex flex-col gap-2">
                      <div
                        v-for="d in sitScopedDefects"
                        :key="d.id"
                        class="rounded-md border p-3 text-sm"
                        :class="d.status !== 'verified' ? 'border-destructive/40' : ''"
                      >
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ d.id }}</span><span
                            class="font-medium"
                            >{{ d.title }}</span
                          ><StatusBadge :status="d.severity" /><Badge
                            v-if="d.blocking"
                            variant="destructive"
                            >阻断缺陷</Badge
                          ><StatusBadge
                            :status="
                              d.status === 'open'
                                ? '待确认'
                                : d.status === 'confirmed'
                                  ? '待修复'
                                  : d.status === 'fixed'
                                    ? '待复核'
                                    : '通过'
                            "
                          /><span v-if="d.caseId" class="ml-auto text-xs text-muted-foreground"
                            >关联用例 {{ d.caseId }}</span
                          >
                        </div>
                        <div
                          v-if="d.status === 'open'"
                          class="mt-2 flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            v-model="defectNote[`${d.id}-confirm`]"
                            class="h-8 text-xs"
                            placeholder="缺陷确认说明"
                          /><Button
                            size="sm"
                            :disabled="!store.can('test.manage') && !store.can('sit.approve')"
                            @click="
                              report(
                                store.confirmDefect(
                                  req.id,
                                  d.id,
                                  defectNote[`${d.id}-confirm`] || '已确认缺陷',
                                ),
                              )
                            "
                            >确认缺陷</Button
                          >
                        </div>
                        <div
                          v-if="d.status === 'confirmed'"
                          class="mt-2 flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            v-model="defectNote[`${d.id}-fix`]"
                            class="h-8 text-xs"
                            placeholder="修复说明与证据（在 SIT 内整改闭环）"
                          /><Button
                            size="sm"
                            :disabled="!store.can('dev.fix') && !store.can('test.manage')"
                            @click="
                              report(store.fixDefect(req.id, d.id, defectNote[`${d.id}-fix`] || ''))
                            "
                            >提交修复</Button
                          >
                        </div>
                        <div
                          v-if="d.status === 'fixed'"
                          class="mt-2 flex flex-col gap-2 sm:flex-row"
                        >
                          <Input
                            v-model="defectNote[`${d.id}-verify`]"
                            class="h-8 text-xs"
                            placeholder="复核关闭说明（关联用例需已回归通过；修复人不可复核）"
                          /><Button
                            size="sm"
                            :disabled="!store.can('sit.approve') && !store.can('review.verify')"
                            @click="
                              report(
                                store.verifyDefect(
                                  req.id,
                                  d.id,
                                  defectNote[`${d.id}-verify`] || '回归通过并复核关闭',
                                ),
                              )
                            "
                            >复核关闭</Button
                          >
                        </div>
                        <div
                          v-for="(h, i) in d.history ?? []"
                          :key="i"
                          class="mt-1 text-[11px] text-muted-foreground"
                        >
                          {{ h.at }} · {{ h.actor }} · {{ h.action }}：{{ h.detail }}
                        </div>
                      </div>
                      <div v-if="!sitScopedDefects.length" class="text-xs text-muted-foreground">
                        暂无缺陷；普通缺陷修复在 SIT 内形成整改闭环，不自动退回开发主阶段。
                      </div>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button
                      v-if="isCurrent"
                      size="sm"
                      :disabled="!store.can('sit.approve')"
                      @click="report(store.passSit(req.id))"
                      ><Check class="size-4" /> SIT 准出并进入 UAT</Button
                    >
                    <span v-if="!store.can('sit.approve')" class="text-xs text-muted-foreground"
                      >SIT 准出需测试工程师（许工）。</span
                    >
                  </div>
                </div>
                <EmptyState
                  v-else
                  title="SIT 数据尚未初始化"
                  description="提测通过后进入 SIT 阶段。"
                />
              </template>

              <!-- UAT -->
              <template v-else-if="selectedStage === 'uat'">
                <div v-if="uat" class="flex flex-col gap-4">
                  <div class="rounded-md border text-sm">
                    <div
                      v-for="s in uat.scenarios"
                      :key="s.id"
                      class="flex flex-col gap-2 border-b p-3 last:border-b-0"
                    >
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-mono text-xs">{{ s.id }}</span><span
                          class="font-medium"
                          >{{ s.title }}</span
                        ><Badge variant="outline">{{ s.standard }}</Badge
                        ><Badge variant="secondary">范围 {{ s.scope || 'DU01' }}</Badge
                        ><StatusBadge
                          class="ml-auto"
                          :status="
                            s.status === 'passed'
                              ? '通过'
                              : s.status === 'failed'
                                ? '失败'
                                : '待确认'
                          "
                        />
                      </div>
                      <div
                        v-if="uatScoped.some((x) => x.id === s.id)"
                        class="flex flex-col gap-2 sm:flex-row"
                      >
                        <Input
                          v-model="uatEvidence[s.id]"
                          class="h-8 text-xs"
                          placeholder="业务验收证据/说明（由业务确认角色填写，必填）"
                        />
                        <Button
                          size="sm"
                          :disabled="false"
                          @click="
                            report(
                              store.recordUatResult(
                                req.id,
                                s.id,
                                'passed',
                                uatEvidence[s.id] || '',
                              ),
                            )
                          "
                          >登记通过</Button
                        >
                        <Button
                          size="sm"
                          variant="outline"
                          :disabled="false"
                          @click="
                            report(
                              store.recordUatResult(
                                req.id,
                                s.id,
                                'failed',
                                uatEvidence[s.id] || '',
                              ),
                            )
                          "
                          >登记不通过</Button
                        >
                      </div>
                      <div
                        v-else
                        class="rounded-md border border-dashed p-2 text-xs text-muted-foreground"
                      >
                        该场景属于后续交付阶段（二期 DU02 /
                        外部分期），本次不可确认，保持原验收状态。
                      </div>
                      <div v-if="s.confirmedBy" class="text-xs text-muted-foreground">
                        确认人 {{ s.confirmedBy }} · {{ s.confirmedAt }} · 证据：{{ s.evidence }}
                      </div>
                    </div>
                    <div v-if="!uat.scenarios.length" class="p-3 text-xs text-muted-foreground">
                      暂无验收场景，可运行 AI 生成业务验收场景候选。
                    </div>
                  </div>
                  <div
                    v-if="req.delivery === '部分交付' || req.candidateVersions.length > 1"
                    class="rounded-md border p-3 text-xs"
                  >
                    <div class="mb-1 font-medium">分期 / 部分交付说明</div>
                    <div class="flex flex-wrap gap-2">
                      <Badge v-for="u in prep?.units ?? []" :key="u.id" variant="secondary"
                        >{{ u.id }} · {{ u.versionId || '未关联版本' }} · {{ u.status }}</Badge
                      >
                    </div>
                    <p class="mt-2 text-muted-foreground">
                      本次 UAT 仅更新当前交付范围（如 DU01 /
                      V1.2.0）；其他分期场景保持原状态，不自动改变第二期验收。
                    </p>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button
                      v-if="isCurrent"
                      size="sm"
                      :disabled="false"
                      @click="report(store.completeUatStage(req.id))"
                      ><Check class="size-4" /> 确认当前交付范围 UAT 准出</Button
                    >
                    <Button
                      size="sm"
                      variant="outline"
                      :disabled="!store.can('ai.run')"
                      @click="runQuick('uat-scenarios')"
                      ><Sparkles class="size-4" /> AI 业务验收场景候选</Button
                    >
                    <Badge v-if="uat.confirmed" variant="default"
                      >已由 {{ uat.confirmedBy }} 确认当前范围</Badge
                    >
                    <span class="text-xs text-muted-foreground"
                      >仅业务确认人（顾敏）可登记结果与准出；其他角色操作将被拒绝并记录审计。当前角色：{{
                        store.currentUser.name
                      }}
                      · {{ store.currentUser.roleLabel }}。</span
                    >
                  </div>
                </div>
                <EmptyState
                  v-else
                  title="UAT 数据尚未初始化"
                  description="SIT 准出后进入 UAT 阶段。"
                />
              </template>

              <!-- 投产准备 -->
              <template v-else-if="selectedStage === 'prep'">
                <div v-if="prep" class="flex flex-col gap-4">
                  <div>
                    <div class="mb-2 text-sm font-medium">交付单元（{{ prep.units.length }}）</div>
                    <div class="grid gap-3 md:grid-cols-2">
                      <div
                        v-for="u in prep.units"
                        :key="u.id"
                        class="rounded-md border p-3 text-sm"
                      >
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ u.id }}</span><span
                            class="font-medium"
                            >{{ u.name }}</span
                          ><StatusBadge class="ml-auto" :status="u.status" />
                        </div>
                        <div class="mt-1 text-xs text-muted-foreground">
                          {{ u.scope }} · 关联版本 {{ u.versionId || '未关联' }}
                        </div>
                        <RouterLink
                          v-if="u.versionId"
                          :to="`/versions/${u.versionId}`"
                          class="mt-2 inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline"
                          >查看版本节点 <ExternalLink class="size-3"
                        /></RouterLink>
                      </div>
                    </div>
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="mb-2 text-sm font-medium">交付材料</div>
                    <div
                      v-for="(m, i) in prep.materials"
                      :key="m.name"
                      class="flex items-center gap-2 py-1 text-sm"
                    >
                      <Checkbox
                        :model-value="m.done"
                        :disabled="!store.can('prep.complete')"
                        @update:model-value="report(store.togglePrepMaterial(req.id, i))"
                      />
                      <span :class="m.done ? '' : 'text-muted-foreground'">{{ m.name }}</span>
                      <Badge variant="outline" class="ml-auto">{{
                        m.done ? '已完成' : '缺件'
                      }}</Badge>
                    </div>
                    <div class="mt-2 flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        :disabled="!store.can('prep.complete')"
                        @click="report(store.completePrep(req.id))"
                        >交付准备完成</Button
                      >
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="!store.can('ai.run')"
                        @click="runQuick('prep-materials')"
                        ><Sparkles class="size-4" /> AI 范围/材料缺件分析</Button
                      >
                      <Badge v-if="prep.ready" variant="default">准备就绪（待投产）</Badge>
                    </div>
                    <p class="mt-2 text-xs text-muted-foreground">
                      材料准备完成后交付单元仅显示「待投产」或准备就绪，不产生实际投产与验证结果；实际投产状态从版本工作区取得。
                    </p>
                  </div>
                </div>
                <EmptyState
                  v-else
                  title="投产准备数据尚未初始化"
                  description="UAT 确认后进入投产准备阶段。"
                />
              </template>

              <!-- 投产验证 -->
              <template v-else-if="selectedStage === 'verify'">
                <div class="flex flex-col gap-4">
                  <div class="rounded-md border p-3 text-sm">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-medium">实际投产版本</span
                      ><Badge variant="outline">{{ verify?.actualVersion || '尚未投产' }}</Badge
                      ><StatusBadge
                        :status="
                          verify?.closed
                            ? '通过'
                            : req.delivery === '部分交付'
                              ? '部分交付'
                              : '待检查'
                        "
                      /><Badge v-if="req.delivery === '部分交付'" variant="outline"
                        >部分交付（仍有交付单元未验证）</Badge
                      >
                    </div>
                    <p class="mt-1 text-xs text-muted-foreground">
                      技术验证与业务验证分别记录身份、结果及证据；验证范围对应当前版本实际执行范围；投产执行与独立验证在版本工作区办理，结果同步回需求。第一期完成验证、第二期未验证时需求保持「部分交付」。
                    </p>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="!store.can('ai.run')"
                        @click="runQuick('verify-analyze')"
                        ><Sparkles class="size-4" /> AI 验证差异与缺口分析</Button
                      >
                    </div>
                  </div>
                  <div class="rounded-md border">
                    <Table>
                      <TableHeader
                        ><TableRow
                          ><TableHead>交付单元</TableHead
                          ><TableHead>技术验证（身份/结果）</TableHead
                          ><TableHead>业务验证（身份/结果）</TableHead><TableHead>证据</TableHead
                          ><TableHead>验证人 / 时间</TableHead></TableRow
                        ></TableHeader
                      >
                      <TableBody>
                        <TableRow v-for="r in verify?.results ?? []" :key="r.unitId">
                          <TableCell class="font-mono text-xs">{{ r.unitId }}</TableCell>
                          <TableCell
                            ><StatusBadge
                              :status="
                                r.techDone
                                  ? '通过'
                                  : r.techStatus === '失败'
                                    ? '失败'
                                    : r.techStatus === '延迟验证'
                                      ? '延迟验证'
                                      : '待验证'
                              "
                          /></TableCell>
                          <TableCell
                            ><StatusBadge
                              :status="
                                r.bizDone
                                  ? '通过'
                                  : r.bizStatus === '失败'
                                    ? '失败'
                                    : r.bizStatus === '延迟验证'
                                      ? '延迟验证'
                                      : '待验证'
                              "
                          /></TableCell>
                          <TableCell class="text-xs">{{ r.evidence || '—' }}</TableCell>
                          <TableCell class="text-xs"
                            >{{ r.verifiedBy || '—'
                            }}<span v-if="r.verifiedAt"> · {{ r.verifiedAt }}</span></TableCell
                          >
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <Button
                      v-for="v in relatedVersions"
                      :key="v.id"
                      size="sm"
                      variant="outline"
                      @click="router.push({ path: `/versions/${v.id}`, query: { node: 'verify' } })"
                      ><ExternalLink class="size-4" /> 前往 {{ v.id }} 执行/验证</Button
                    >
                    <span v-if="!relatedVersions.length" class="text-xs text-muted-foreground"
                      >尚未关联版本，无法形成实际投产验证。</span
                    >
                  </div>
                </div>
              </template>

              <!-- 关闭 -->
              <template v-else-if="selectedStage === 'close'">
                <div class="flex flex-col gap-4 text-sm">
                  <div class="rounded-md border p-3">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-medium">归档、关闭资格与审批</span
                      ><StatusBadge :status="close?.archived ? '通过' : '待检查'" /><StatusBadge
                        :status="
                          close?.approval === 'approved'
                            ? '已批准'
                            : close?.approval === 'submitted'
                              ? '待审批'
                              : '待检查'
                        "
                      /><StatusBadge :status="close?.closed ? '已关闭' : '待检查'" />
                    </div>
                    <p class="mt-1 text-xs text-muted-foreground">
                      关闭条件同时满足：全部必要交付单元完成实际投产与适用验证、归档目录确认、合法关闭审批。获准延后事项保留责任人及期限，独立跟踪；已关闭需求的历史与生产追溯仍可查询。
                    </p>
                    <div
                      v-if="closeMissing.length"
                      class="mt-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs"
                    >
                      <div class="mb-1 font-medium text-destructive">
                        当前关闭条件未满足（拒绝关闭并保持原阶段与正式状态）：
                      </div>
                      <ul class="list-disc pl-4">
                        <li v-for="m in closeMissing" :key="m">{{ m }}</li>
                      </ul>
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="
                          (!store.can('prep.complete') && !store.can('req.review')) ||
                          !!close?.archived
                        "
                        @click="report(store.archiveRequirement(req.id))"
                        >确认归档目录</Button
                      >
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="
                          close?.approval === 'approved' ||
                          close?.approval === 'submitted' ||
                          !req.verify?.closed
                        "
                        @click="report(store.submitCloseApproval(req.id))"
                        >提交关闭审批</Button
                      >
                      <ConfirmButton
                        title="确认关闭需求？"
                        :description="`关闭 ${req.id} 后生命周期归档，不再进入常规阶段办理；系统将再次校验全部交付单元验证、归档与关闭审批，任一条件不满足将拒绝且不改变当前状态。`"
                        confirm-label="确认关闭需求"
                        @confirm="report(store.closeRequirement(req.id))"
                        ><Check class="size-4" /> 关闭需求</ConfirmButton
                      >
                      <Button
                        size="sm"
                        variant="outline"
                        :disabled="!store.can('ai.run')"
                        @click="runQuick('close-summary')"
                        ><Sparkles class="size-4" /> AI 需求总结与知识候选</Button
                      >
                    </div>
                    <div class="mt-2">
                      <ApprovalInline :object-id="req.id" prefix="req-close:" />
                    </div>
                    <div v-if="close?.closed" class="mt-2 text-xs text-muted-foreground">
                      关闭时间 {{ close.closedAt }} · 审批人 {{ close.approvedBy }} ·
                      {{ close.summary }}
                    </div>
                  </div>
                  <div v-if="close?.summary" class="rounded-md border p-3 text-xs">
                    <span class="font-medium">关闭总结：</span>{{ close.summary }}
                  </div>
                  <div class="rounded-md border p-3 text-xs">
                    <div class="mb-2 font-medium text-sm text-foreground">
                      获准延后事项（保留责任人与期限，独立跟踪）
                    </div>
                    <div class="flex flex-col gap-2 sm:flex-row">
                      <Input
                        v-model="legacyDraft"
                        class="h-8 flex-1 text-xs"
                        placeholder="例如：历史日志字段统一优化 — 责任人 陈工，期限 2027-01-31（获准延后）"
                        :disabled="close?.closed"
                      /><Button
                        size="sm"
                        variant="outline"
                        :disabled="
                          close?.closed ||
                          (!store.can('req.review') &&
                            !store.can('version.verify') &&
                            !store.can('prep.complete'))
                        "
                        @click="saveLegacy"
                        >登记获准延后事项</Button
                      >
                    </div>
                    <div v-if="close?.legacy" class="mt-2 text-xs text-muted-foreground">
                      当前独立跟踪：{{ close.legacy }}
                    </div>
                    <div class="mt-2 text-xs text-muted-foreground">
                      实际工量与投入：见任务详情与统计。已关闭后仍可在历史记录与生产追溯查询。
                    </div>
                  </div>
                </div>
              </template>
            </CardContent>
          </Card>
        </div>

        <!-- 右侧行动与质量区 -->
        <aside class="flex flex-col gap-4">
          <Card>
            <CardHeader class="pb-3">
              <CardTitle class="text-sm">当前门禁与检查</CardTitle>
              <CardDescription>门禁状态独立于阶段与交付状态；在质量中心统一查看。</CardDescription>
            </CardHeader>
            <CardContent class="flex flex-col gap-2">
              <div v-for="g in reqGates" :key="g.id" class="rounded-md border p-2.5 text-xs">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-medium">{{ g.rule }}</span><StatusBadge :status="g.status" />
                </div>
                <div class="mt-1 text-muted-foreground">
                  依据 {{ g.basis }} · 责任 {{ store.userName(g.ownerId) }} · 期限 {{ g.due }}
                </div>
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
              <EmptyState
                v-if="!reqGates.length"
                title="当前需求暂无门禁记录"
                description="进入分析/开发等阶段后生成。"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">阻断与当前行动</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-xs">
              <div
                v-for="b in blockers"
                :key="b.id"
                class="flex items-start gap-2 rounded-md border p-2"
              >
                <AlertTriangle class="mt-0.5 size-3.5 shrink-0 text-destructive" />
                <div>
                  <div class="font-medium">{{ b.rule }}</div>
                  <div class="text-muted-foreground">{{ b.reason || b.evidence }}</div>
                </div>
              </div>
              <div
                v-for="q in analysis?.questions.filter((x) => x.status !== 'confirmed') ?? []"
                :key="q.id"
                class="flex items-start gap-2 rounded-md border p-2"
              >
                <Clock class="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                <div>
                  <div class="font-medium">
                    {{ q.id }} {{ q.blocking ? '阻断疑问' : '普通疑问' }}
                  </div>
                  <div class="text-muted-foreground">
                    {{
                      q.status === 'pending'
                        ? `待 ${store.userName(q.answererId)} 答复`
                        : '已答复待确认'
                    }}
                  </div>
                </div>
              </div>
              <div
                v-if="
                  !blockers.length && !analysis?.questions.some((x) => x.status !== 'confirmed')
                "
                class="text-muted-foreground"
              >
                当前未识别阻断行动；以最新门禁核验为准。
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm"
                >当前阶段关联任务与成果（{{ store.stageLabel(req.currentStage) }}）</CardTitle
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-xs">
              <RouterLink
                v-for="t in stageTasks"
                :key="t.id"
                :to="`/planning?task=${t.id}`"
                class="flex items-center justify-between rounded-md border p-2 hover:bg-accent"
              >
                <span class="truncate">{{ t.id }} {{ t.title }}</span
                ><StatusBadge :status="t.status" />
              </RouterLink>
              <div v-if="!stageTasks.length" class="text-muted-foreground">
                当前阶段暂无直接关联任务；可在计划阶段生成任务或查看全部关联任务。
              </div>
              <div class="mt-1 flex flex-wrap gap-1">
                <Badge v-if="analysis?.specs.length" variant="secondary"
                  >规格 {{ analysis.specs.length }}</Badge
                >
                <Badge v-if="dev?.commits.length" variant="secondary"
                  >提交 {{ dev.commits.length }}</Badge
                >
                <Badge v-if="dev?.issues.length" variant="secondary"
                  >Review 问题 {{ dev.issues.length }}</Badge
                >
                <Badge v-if="sit?.cases.length" variant="secondary"
                  >测试用例 {{ sit.cases.length }}</Badge
                >
                <Badge v-if="prep?.units.length" variant="secondary"
                  >交付单元 {{ prep.units.length }}</Badge
                >
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-3"><CardTitle class="text-sm">关联对象</CardTitle></CardHeader>
            <CardContent class="flex flex-col gap-2 text-xs">
              <div class="font-medium text-foreground">关联版本</div>
              <RouterLink
                v-for="v in relatedVersions"
                :key="v.id"
                :to="`/versions/${v.id}`"
                class="flex items-center justify-between rounded-md border p-2 hover:bg-accent"
              >
                <span>{{ v.id }} · {{ v.window }}</span
                ><Badge variant="outline">{{
                  v.formalUnitIds.length && v.formalReqIds.includes(req.id) ? '正式范围' : '候选'
                }}</Badge>
              </RouterLink>
              <div v-if="!relatedVersions.length" class="text-muted-foreground">暂无关联版本</div>
              <div class="mt-2 font-medium text-foreground">关联任务</div>
              <RouterLink
                v-for="t in reqTasks"
                :key="t.id"
                :to="`/planning?task=${t.id}`"
                class="flex items-center justify-between rounded-md border p-2 hover:bg-accent"
              >
                <span class="truncate">{{ t.id }} {{ t.title }}</span
                ><StatusBadge :status="t.status" />
              </RouterLink>
              <div v-if="!reqTasks.length" class="text-muted-foreground">暂无关联任务</div>
              <div class="mt-2 font-medium text-foreground">生产记录</div>
              <RouterLink
                v-for="p in store.problems.filter((x) => x.fixReqId === String(route.params.id))"
                :key="p.id"
                :to="`/production/problems?focus=${p.id}`"
                class="rounded-md border p-2 hover:bg-accent"
                >{{ p.id }} {{ p.title }}</RouterLink
              >
              <div
                v-if="!store.problems.some((x) => x.fixReqId === String(route.params.id))"
                class="text-muted-foreground"
              >
                暂无直接生产记录
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>

    <Dialog v-model:open="srsOpen">
      <DialogContent class="flex max-h-[88vh] max-w-3xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>需求规格说明书（模拟文档生成）</DialogTitle>
          <DialogDescription
            >基于当前结构化规格、验收标准、业务规则与疑问确认结果生成；确认后形成版本记录并保留历史版本，不替代正式评审。</DialogDescription
          >
        </DialogHeader>
        <ScrollArea
          orientation="both"
          class="max-h-[52vh] min-h-0 flex-1 rounded-md border bg-muted/30"
        >
          <pre class="w-max min-w-full whitespace-pre-wrap p-3 font-mono text-xs leading-relaxed">{{
            srsDraft
          }}</pre>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" @click="srsOpen = false">取消</Button>
          <Button :disabled="!store.can('req.edit')" @click="confirmSrs">确认生成版本</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
  <div v-else class="p-6">
    <EmptyState title="需求不存在或无权访问" description="请返回需求列表重新选择。">
      <Button size="sm" class="mt-2" @click="router.push('/requirements')">返回需求管理</Button>
    </EmptyState>
  </div>
</template>
