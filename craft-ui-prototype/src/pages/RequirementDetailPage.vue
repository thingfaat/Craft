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
  X,
} from '@lucide/vue'
import PageHeader from '@/components/craft/PageHeader.vue'
import StatusBadge from '@/components/craft/StatusBadge.vue'
import EmptyState from '@/components/craft/EmptyState.vue'
import ApprovalInline from '@/components/craft/ApprovalInline.vue'
import ConfirmButton from '@/components/craft/ConfirmButton.vue'
import AiWorkbench from '@/components/craft/AiWorkbench.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useCraftStore } from '@/stores/craft'
import { report } from '@/lib/feedback'
import { STAGES } from '@/data/types'
import type { AiType, ReviewIssue, StageKey, TestCase } from '@/data/types'

const route = useRoute()
const router = useRouter()
const store = useCraftStore()

const req = computed(() => store.requirements.find((r) => r.id === String(route.params.id)))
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

const selectedStage = ref<StageKey>((route.query.stage as StageKey) || req.value?.currentStage || 'receive')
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
const isFuture = computed(() => selectedIndex.value > currentIndex.value)
const stageLabel = computed(() => STAGES.find((s) => s.key === selectedStage.value)?.label ?? '')
const stageStateNote = computed(() =>
  isCurrent.value ? '当前阶段：可办理下列动作；模拟条件与角色权限实时校验。' : isPast.value ? '历史节点：只读查看当时产物与证据；办理历史保留。' : '后续计划预览：正式办理以当前阶段及模拟条件为准。',
)

const reqGates = computed(() => store.requirementGates(String(route.params.id)))
const blockers = computed(() => reqGates.value.filter((g) => ['阻断', '失效', '待复核', '未知'].includes(g.status)))
const reqTasks = computed(() => store.tasks.filter((t) => t.requirementId === String(route.params.id)))
const relatedVersions = computed(() => store.versions.filter((v) => v.candidateReqIds.includes(String(route.params.id)) || v.formalReqIds.includes(String(route.params.id))))

const aiQuick: { type: AiType; label: string }[] = [
  { type: 'question-detect', label: '识别需求疑问' },
  { type: 'spec-diff', label: '生成规格差异候选' },
  { type: 'task-split', label: 'AI 拆解研发任务' },
  { type: 'design-coverage', label: '分析设计覆盖' },
  { type: 'test-cases', label: '生成测试用例候选' },
]
function goAi() {
  tab.value = 'ai'
}

// ---------- 本地表单状态 ----------
const answerDraft = reactive<Record<string, string>>({})
const newQuestion = ref('')
const newQuestionBlocking = ref(true)
const externalId = ref(project.value?.externalId ?? 'EXT-DEMO-2026-001')
const externalStatus = ref<'待审批' | '已批准' | '未知'>(project.value?.externalStatus === '已批准' ? '已批准' : '待审批')
const reassignTarget = reactive<Record<string, string>>({})
const designSummary = ref(design.value?.summary ?? '')
const designExtra = ref('')
const commitMsg = ref('')
const fixReason = reactive<Record<string, string>>({})
const verifyComment = reactive<Record<string, string>>({})
const actualMap = reactive<Record<string, string>>({})
const uatEvidence = ref('')
const changeForm = reactive({ title: '', reason: '', after: '' })

const conflictOwners = computed(() =>
  store.users
    .map((u) => ({ user: u, cap: store.capacity(u.id) }))
    .filter((x) => x.cap.conflict > 0),
)
const devGate = computed(() => reqGates.value.find((g) => g.compute === 'req-dev'))

function selectNextStage() {
  const s = req.value?.currentStage
  if (!s) return
  const next = store.nextStage(s)
  if (next) selectStage(next)
}

const taceRows = computed(() => {
  const r = req.value
  if (!r?.analysis) return []
  const designText = JSON.stringify(r.design ?? {})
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
const closeReady = computed(() => {
  const r = req.value
  if (!r?.verify) return false
  return r.verify.closed && r.verify.results.every((x) => x.techDone && x.bizDone) && Boolean(r.close?.archived)
})
</script>

<template>
  <div v-if="req">
    <PageHeader :title="`${req.id} · ${req.title}`" :description="`上游 ${req.upstream} · ${store.systemName(req.systemId)} · 主责 ${store.userName(req.ownerId)} · 当前阶段 ${store.stageLabel(req.currentStage)}`">
      <template #actions>
        <Button variant="outline" size="sm" @click="route.query.from ? router.push(String(route.query.from)) : router.push('/requirements')"><FileText class="size-4" /> 返回需求列表</Button>
        <Button variant="outline" size="sm" @click="goAi"><Sparkles class="size-4" /> AI 助手</Button>
        <Button v-if="req.candidateVersions.length" size="sm" @click="router.push(`/versions/${req.candidateVersions[0]}`)"><ExternalLink class="size-4" /> 候选版本 {{ req.candidateVersions[0] }}</Button>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <!-- 对象摘要 -->
      <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">当前阶段</div>
          <div class="mt-1 flex items-center gap-2"><Badge variant="outline">{{ store.stageLabel(req.currentStage) }}</Badge><span class="text-xs text-muted-foreground">rev{{ req.rev }}</span></div>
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
          <div class="mt-1 flex gap-1"><StatusBadge :status="req.risk" /><Badge variant="secondary">优先级 {{ req.priority }}</Badge></div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">候选版本</div>
          <div class="mt-1 flex flex-wrap gap-1"><Badge v-for="v in req.candidateVersions" :key="v" variant="secondary">{{ v }}</Badge><span v-if="!req.candidateVersions.length" class="text-xs text-muted-foreground">未指定</span></div>
        </div>
        <div class="rounded-lg border p-3">
          <div class="text-xs text-muted-foreground">计划完成</div>
          <div class="mt-1 text-sm tabular-nums">{{ req.plannedEnd }}</div>
        </div>
      </div>

      <!-- 生命周期导航 -->
      <div class="rounded-lg border p-2">
        <div class="flex gap-1 overflow-x-auto pb-1">
          <button
            v-for="(s, idx) in STAGES"
            :key="s.key"
            class="flex min-w-[84px] flex-1 items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs transition-colors"
            :class="[
              selectedStage === s.key ? 'border-primary bg-accent font-semibold' : 'hover:bg-accent',
              idx < currentIndex ? 'bg-muted/60' : '',
              idx > currentIndex ? 'text-muted-foreground' : '',
            ]"
            @click="selectStage(s.key)"
          >
            <CircleCheck v-if="idx < currentIndex" class="size-3.5" />
            <CircleDashed v-else-if="idx === currentIndex" class="size-3.5" />
            <span class="size-3.5 text-center text-[10px] leading-3.5 text-muted-foreground" v-else>{{ idx + 1 }}</span>
            <span>{{ s.label }}</span>
            <span v-if="idx === currentIndex && blockers.length" class="size-1.5 rounded-full bg-destructive" title="当前阶段存在阻断" />
          </button>
        </div>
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
      <div v-if="tab === 'ai'">
        <AiWorkbench target-type="requirement" :target-id="req.id" :quick-types="aiQuick" />
      </div>

      <!-- 变更申请 -->
      <div v-else-if="tab === 'changes'" class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div class="flex flex-col gap-3">
          <EmptyState v-if="!req.changes.length" title="暂无变更申请" description="跨阶段变更保留原依据、差异、影响与审批记录；批准后形成新基线。" />
          <Card v-for="c in req.changes" :key="c.id">
            <CardHeader class="pb-2">
              <div class="flex flex-wrap items-center gap-2">
                <CardTitle class="text-sm">{{ c.id }} · {{ c.title }}</CardTitle>
                <StatusBadge :status="c.status === 'draft' ? '草稿' : c.status === 'submitted' ? '待审批' : '已批准'" />
              </div>
              <CardDescription>申请人 {{ c.submittedBy }} · {{ c.at }} · 原因：{{ c.reason }}</CardDescription>
            </CardHeader>
            <CardContent class="flex flex-col gap-2 text-sm">
              <div class="grid gap-2 md:grid-cols-2">
                <div class="rounded-md border bg-muted/40 p-2 text-xs"><div class="mb-1 text-muted-foreground">变更前</div>{{ c.before }}</div>
                <div class="rounded-md border p-2 text-xs"><div class="mb-1 text-muted-foreground">变更后</div>{{ c.after }}</div>
              </div>
              <div class="text-xs text-muted-foreground">影响范围：规格 / 设计 / 任务 / 测试 / 候选版本；批准后当前受影响或未知依据标记待重验，旧历史保留。</div>
              <div class="flex gap-2">
                <Button v-if="c.status === 'draft'" size="sm" variant="outline" @click="report(store.submitChange(req.id, c.id))">提交审批</Button>
                <template v-if="c.status === 'submitted'">
                  <Button size="sm" @click="report(store.reviewChange(req.id, c.id, true))"><Check class="size-4" /> 批准变更（需研发负责人）</Button>
                  <Button size="sm" variant="outline" @click="report(store.reviewChange(req.id, c.id, false))">退回</Button>
                </template>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader><CardTitle class="text-sm">登记变更申请</CardTitle><CardDescription>草稿仅登记，不改变当前基线。</CardDescription></CardHeader>
          <CardContent class="flex flex-col gap-2">
            <Input v-model="changeForm.title" placeholder="变更标题" />
            <Input v-model="changeForm.reason" placeholder="变更原因" />
            <Textarea v-model="changeForm.after" rows="3" placeholder="变更后内容" />
            <Button size="sm" @click="report(store.addChange(req.id, { ...changeForm })); changeForm.title = ''; changeForm.reason = ''; changeForm.after = ''"><Plus class="size-4" /> 保存变更草稿</Button>
          </CardContent>
        </Card>
      </div>

      <!-- 双向追溯 -->
      <div v-else-if="tab === 'trace'" class="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle class="text-sm">规格双向追溯矩阵</CardTitle>
            <CardDescription>同一需求实体：规格 → 验收标准 → 设计 → 任务 → 代码提交 → 测试用例 → 交付/生产。缺失关系独立标识。</CardDescription>
          </CardHeader>
          <CardContent class="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>规格</TableHead><TableHead>验收标准</TableHead><TableHead>设计覆盖</TableHead><TableHead>任务</TableHead><TableHead>代码提交</TableHead><TableHead>测试用例</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in taceRows" :key="row.spec.id">
                  <TableCell>
                    <div class="font-medium">{{ row.spec.id }} · {{ row.spec.title }}</div>
                    <div class="text-xs text-muted-foreground">v{{ row.spec.version }} · {{ row.spec.sourceRef }}</div>
                  </TableCell>
                  <TableCell>
                    <div v-for="a in row.acs" :key="a.id" class="text-xs">{{ a.id }} {{ a.text }}</div>
                    <Badge v-if="!row.acs.length" variant="destructive">缺失</Badge>
                  </TableCell>
                  <TableCell><StatusBadge :status="row.designHit ? '已关联' : '缺失'" /></TableCell>
                  <TableCell><StatusBadge :status="row.tasks ? '已关联' : '缺失'" /></TableCell>
                  <TableCell><StatusBadge :status="row.commits ? '已关联' : '缺失'" /></TableCell>
                  <TableCell>
                    <div class="flex flex-col gap-1">
                      <span v-for="c in row.cases" :key="c.id" class="text-xs">{{ c.id }} {{ c.title }} <StatusBadge :status="c.status === 'passed' ? '通过' : c.status === 'pending' ? '待执行' : c.status === 'candidate' ? '待确认' : '失败'" /></span>
                      <StatusBadge v-if="!row.cases.length" status="缺失" />
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div class="mt-3 flex flex-wrap gap-2">
              <Badge v-for="m in missingTrace" :key="m" variant="outline">{{ m }}</Badge>
              <span v-if="!missingTrace.length" class="text-xs text-muted-foreground">当前未发现缺失关系。</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle class="text-sm">交付与生产追溯</CardTitle></CardHeader>
          <CardContent class="grid gap-3 md:grid-cols-3 text-sm">
            <div class="rounded-md border p-3">
              <div class="text-xs text-muted-foreground">交付单元</div>
              <div v-for="u in prep?.units ?? []" :key="u.id" class="mt-1 flex items-center justify-between gap-2"><span>{{ u.id }} {{ u.name }}</span><StatusBadge :status="u.status" /></div>
              <div v-if="!(prep?.units ?? []).length" class="mt-1 text-xs text-muted-foreground">尚未形成交付单元</div>
            </div>
            <div class="rounded-md border p-3">
              <div class="text-xs text-muted-foreground">关联版本</div>
              <RouterLink v-for="v in relatedVersions" :key="v.id" :to="`/versions/${v.id}`" class="mt-1 block text-sm underline-offset-4 hover:underline">{{ v.id }} · {{ v.window }}</RouterLink>
              <div v-if="!relatedVersions.length" class="mt-1 text-xs text-muted-foreground">暂无关联版本</div>
            </div>
            <div class="rounded-md border p-3">
              <div class="text-xs text-muted-foreground">生产反馈</div>
              <div v-for="p in store.problems.filter((x) => x.fixReqId === String(route.params.id))" :key="p.id" class="mt-1 text-sm"><RouterLink :to="`/production/problems?focus=${p.id}`" class="underline-offset-4 hover:underline">{{ p.id }} {{ p.title }}</RouterLink></div>
              <div v-if="!store.problems.some((x) => x.fixReqId === String(route.params.id))" class="mt-1 text-xs text-muted-foreground">暂无直接关联生产问题</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- 历史 -->
      <div v-else-if="tab === 'history'" class="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle class="flex items-center gap-2 text-sm"><History class="size-4" /> 需求历史</CardTitle></CardHeader>
          <CardContent class="flex flex-col gap-3">
            <div v-for="(h, i) in req.history" :key="i" class="border-l-2 pl-3 text-sm">
              <div class="flex flex-wrap items-center gap-2"><span class="font-medium">{{ h.action }}</span><span class="text-xs text-muted-foreground">{{ h.actor }} · {{ h.at }}</span></div>
              <div class="text-xs text-muted-foreground">{{ h.detail }}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle class="text-sm">门禁核验历史</CardTitle></CardHeader>
          <CardContent class="flex flex-col gap-3">
            <div v-for="g in reqGates" :key="g.id" class="rounded-md border p-3 text-sm">
              <div class="flex items-center justify-between gap-2"><span class="font-medium">{{ g.id }} {{ g.rule }}</span><StatusBadge :status="g.status" /></div>
              <div class="mt-1 text-xs text-muted-foreground">当前依据：{{ g.basis }}；{{ g.evidence }}</div>
              <div v-for="(h, i) in g.history" :key="i" class="mt-1 text-xs text-muted-foreground">{{ h.at }} · {{ h.actor }} · {{ h.from }} → {{ h.to }} · {{ h.note }}</div>
              <div v-if="!g.history.length" class="mt-1 text-xs text-muted-foreground">暂无状态变化历史</div>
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
                <CardTitle class="text-base">{{ selectedStage === 'receive' ? '接收' : stageLabel }}阶段工作区</CardTitle>
                <Badge v-if="isCurrent" variant="default">当前阶段</Badge>
                <Badge v-else-if="isPast" variant="secondary">历史只读</Badge>
                <Badge v-else variant="outline">后续计划预览</Badge>
              </div>
              <CardDescription>{{ stageStateNote }}</CardDescription>
            </CardHeader>
            <CardContent class="flex flex-col gap-4" :class="!isCurrent ? 'pointer-events-none opacity-90' : ''">

              <!-- 接收 -->
              <template v-if="selectedStage === 'receive'">
                <div class="grid gap-3 text-sm md:grid-cols-2">
                  <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">来源</div>{{ req.rawMaterial?.source || '未登记' }}</div>
                  <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">上游编号 / 系统</div>{{ req.upstream }} · {{ store.systemName(req.systemId) }}</div>
                  <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">提出者 / 主责</div>业务提出人（合成） · {{ store.userName(req.ownerId) }}</div>
                  <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">接收时间</div>{{ req.rawMaterial?.receivedAt || req.createdAt }}</div>
                  <div class="rounded-md border p-3 md:col-span-2">
                    <div class="text-xs text-muted-foreground">原始文件</div>
                    <div class="font-medium">{{ req.rawMaterial?.name || '无' }}</div>
                    <p class="mt-1 text-xs text-muted-foreground">{{ req.rawMaterial?.excerpt }}</p>
                  </div>
                </div>
                <div class="rounded-md border p-3 text-xs text-muted-foreground">
                  查重提示：相似主题需求存在时不自动合并，由需求责任人人工关联。接收前必须确认来源与责任；转交/拒绝需留痕（模拟入口）。
                </div>
                <div class="flex flex-wrap gap-2">
                  <Button v-if="isCurrent" size="sm" @click="report(store.acceptRequirement(req.id))"><Check class="size-4" /> 接收并进入分析</Button>
                  <Button v-else size="sm" disabled>已接收</Button>
                  <Button size="sm" variant="outline" @click="goAi"><Sparkles class="size-4" /> AI 解析材料</Button>
                </div>
              </template>

              <!-- 分析 -->
              <template v-else-if="selectedStage === 'analysis'">
                <div v-if="analysis" class="flex flex-col gap-4">
                  <div class="grid gap-3 md:grid-cols-2">
                    <div class="rounded-md border p-3 text-sm"><div class="mb-1 text-xs text-muted-foreground">需求概述</div>{{ analysis.overview || '待填写' }}</div>
                    <div class="rounded-md border p-3 text-sm"><div class="mb-1 text-xs text-muted-foreground">范围</div>{{ analysis.scope || '待填写' }}</div>
                  </div>
                  <div>
                    <div class="mb-2 text-sm font-medium">业务规则与规格条目</div>
                    <div class="mb-2 flex flex-wrap gap-1"><Badge v-for="r in analysis.rules" :key="r" variant="secondary">{{ r }}</Badge><span v-if="!analysis.rules.length" class="text-xs text-muted-foreground">暂无规则</span></div>
                    <Table>
                      <TableHeader><TableRow><TableHead>编号</TableHead><TableHead>规格标题</TableHead><TableHead>规格描述</TableHead><TableHead>版本</TableHead><TableHead>原文定位</TableHead></TableRow></TableHeader>
                      <TableBody>
                        <TableRow v-for="s in analysis.specs" :key="s.id">
                          <TableCell class="font-mono text-xs">{{ s.id }}</TableCell>
                          <TableCell class="text-sm font-medium">{{ s.title }}</TableCell>
                          <TableCell class="text-sm">{{ s.text }}</TableCell>
                          <TableCell><Badge variant="outline">v{{ s.version }}</Badge></TableCell>
                          <TableCell class="text-xs text-muted-foreground">{{ s.sourceRef }}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <span class="text-xs text-muted-foreground">验收标准：</span>
                      <Badge v-for="a in analysis.acs" :key="a.id" variant="outline">{{ a.id }} {{ a.text }}</Badge>
                    </div>
                  </div>

                  <div>
                    <div class="mb-2 flex items-center justify-between">
                      <div class="text-sm font-medium">需求疑问（{{ analysis.questions.length }}）</div>
                      <Button size="sm" variant="outline" @click="goAi"><Sparkles class="size-4" /> 识别需求疑问</Button>
                    </div>
                    <div class="flex flex-col gap-2">
                      <div v-for="q in analysis.questions" :key="q.id" class="rounded-md border p-3 text-sm" :class="q.blocking && q.status !== 'confirmed' ? 'border-destructive/40' : ''">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ q.id }}</span>
                          <span class="font-medium">{{ q.text }}</span>
                          <Badge v-if="q.blocking" variant="destructive">阻断</Badge>
                          <StatusBadge class="ml-auto" :status="q.status === 'pending' ? '待答复' : q.status === 'answered' ? '待确认' : '已确认'" />
                        </div>
                        <div class="mt-1 text-xs text-muted-foreground">提出 {{ q.proposer }} · 责任 {{ store.userName(q.ownerId) }} · 答复人 {{ store.userName(q.answererId) }} · 期限 {{ q.due }} · 来源 {{ q.sourceRef || '—' }}</div>
                        <div v-if="q.answer" class="mt-2 rounded bg-muted/50 p-2 text-xs"><span class="text-muted-foreground">业务答复：</span>{{ q.answer }}</div>
                        <div v-if="q.status === 'pending'" class="mt-2 flex flex-col gap-2 sm:flex-row">
                          <Input v-model="answerDraft[q.id]" placeholder="以业务确认人角色填写答复" class="h-8 text-xs" />
                          <Button size="sm" :disabled="store.role !== 'BUSINESS'" @click="report(store.answerQuestion(req.id, q.id, answerDraft[q.id] || ''))">提交答复</Button>
                        </div>
                        <div v-if="q.status === 'answered'" class="mt-2 flex flex-wrap items-center gap-2">
                          <Button size="sm" :disabled="!store.can('question.confirm')" @click="report(store.confirmQuestion(req.id, q.id))"><Check class="size-4" /> 确认关闭</Button>
                          <span v-if="!store.can('question.confirm')" class="text-xs text-muted-foreground">需需求责任人/研发负责人确认</span>
                        </div>
                        <div v-if="q.status === 'pending' && store.role !== 'BUSINESS'" class="mt-1 text-xs text-muted-foreground">需切换为业务确认人（顾敏）答复。</div>
                      </div>
                    </div>
                    <div class="mt-2 flex flex-col gap-2 rounded-md border border-dashed p-2 sm:flex-row sm:items-center">
                      <Input v-model="newQuestion" placeholder="补充疑问…" class="h-8 flex-1 text-xs" />
                      <label class="flex items-center gap-1.5 text-xs"><Checkbox v-model="newQuestionBlocking" /> 阻断</label>
                      <Button size="sm" variant="outline" @click="report(store.addQuestion(req.id, newQuestion, newQuestionBlocking)); newQuestion = ''"><Plus class="size-4" /> 新增疑问</Button>
                    </div>
                  </div>

                  <div class="rounded-md border p-3">
                    <div class="flex flex-wrap items-center gap-2 text-sm">
                      <span class="font-medium">分析评审状态</span>
                      <StatusBadge :status="analysis.reviewStatus === 'none' ? '草稿' : analysis.reviewStatus === 'submitted' ? '待审批' : '已批准'" />
                      <span v-if="analysis.reviewComment" class="text-xs text-muted-foreground">{{ analysis.reviewComment }}</span>
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <Button v-if="isCurrent && analysis.reviewStatus === 'none'" size="sm" :disabled="!store.can('req.submit')" @click="report(store.submitAnalysisReview(req.id))"><Send class="size-4" /> 提交分析评审</Button>
                      <Button v-if="analysis.reviewStatus === 'none'" size="sm" variant="outline" @click="goAi"><Sparkles class="size-4" /> 生成规格差异候选</Button>
                      <span v-if="!store.can('req.submit')" class="text-xs text-muted-foreground">当前角色 {{ store.currentUser.roleLabel }} 不可提交（需 BA/需求责任人）。</span>
                    </div>
                    <div class="mt-2"><ApprovalInline :object-id="req.id" prefix="analysis-approve:" /></div>
                    <div v-if="analysis.questions.some((q) => q.blocking && q.status !== 'confirmed')" class="mt-2 flex items-center gap-2 rounded bg-destructive/10 p-2 text-xs text-destructive"><AlertTriangle class="size-4" /> 阻断疑问未确认关闭：不得提交评审或进入立项。</div>
                  </div>
                </div>
                <EmptyState v-else title="分析数据尚未初始化" description="请先完成接收。" />
              </template>

              <!-- 立项 -->
              <template v-else-if="selectedStage === 'project'">
                <div v-if="project" class="flex flex-col gap-4">
                  <div class="grid gap-3 md:grid-cols-2 text-sm">
                    <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">初步方案与可行性</div>{{ project.feasibility || '待填写' }}</div>
                    <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">估算区间</div>{{ project.estimates || '待估算' }}</div>
                    <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">立项材料</div><div class="mt-1 flex flex-wrap gap-1"><Badge v-for="m in project.materials" :key="m" variant="secondary">{{ m }}</Badge></div></div>
                    <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">提前准备许可</div>{{ project.earlyPrepAllowed ? '已许可' : '未许可（未知/拒绝状态阻断正式实施）' }}</div>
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
                          <SelectItem value="未知">未知</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button size="sm" class="h-9" @click="report(store.recordExternalApproval(req.id, externalId, externalStatus))">登记外部状态</Button>
                    </div>
                    <div class="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span class="text-muted-foreground">当前登记：</span>
                      <Badge variant="outline">{{ project.externalId || '未登记' }}</Badge>
                      <StatusBadge :status="project.externalStatus === '已批准' ? '已批准' : project.externalStatus === '待审批' ? '待审批' : '未知'" />
                      <span v-if="project.externalStatus !== '已批准'" class="text-destructive">未知/未批准状态阻断正式实施。</span>
                    </div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button v-if="isCurrent" size="sm" :disabled="!store.can('req.review')" @click="report(store.approveProject(req.id))"><Check class="size-4" /> 批准立项并进入计划</Button>
                    <Button size="sm" variant="outline" @click="goAi"><Sparkles class="size-4" /> AI 生成立项材料建议</Button>
                    <span v-if="!store.can('req.review')" class="text-xs text-muted-foreground">立项批准需研发负责人（周宁）办理。</span>
                    <Badge v-if="project.approved" variant="default">立项已批准</Badge>
                  </div>
                </div>
                <EmptyState v-else title="立项数据尚未初始化" description="分析评审通过后进入立项阶段。" />
              </template>

              <!-- 计划 -->
              <template v-else-if="selectedStage === 'plan'">
                <div class="flex flex-col gap-4">
                  <div class="grid gap-3 md:grid-cols-2 text-sm">
                    <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">计划目标</div>{{ plan?.objective || '待制定计划；候选版本不等于正式纳入' }}</div>
                    <div class="rounded-md border p-3"><div class="text-xs text-muted-foreground">里程碑与候选版本</div><div class="mt-1 flex flex-wrap gap-1"><Badge v-for="m in plan?.milestones ?? []" :key="m" variant="secondary">{{ m }}</Badge><Badge v-for="v in req.candidateVersions" :key="v" variant="outline">候选 {{ v }}</Badge></div></div>
                  </div>
                  <div v-if="conflictOwners.length" class="flex flex-col gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
                    <div class="flex items-center gap-2 font-medium text-destructive"><AlertTriangle class="size-4" /> 资源容量冲突</div>
                    <div v-for="c in conflictOwners" :key="c.user.id" class="text-xs">
                      {{ c.user.name }}（{{ c.user.roleLabel }}）2026-12-21 周：标准 {{ c.cap.standard }}h，不可用 {{ c.cap.unavailable }}h，运维预留 {{ c.cap.reserve }}h，已分配 {{ c.cap.allocated }}h，缺口 <span class="font-semibold text-destructive">{{ c.cap.conflict }}h</span>。可提交调整审批，批准前不改变正式分配。
                    </div>
                  </div>
                  <div class="flex items-center justify-between">
                    <div class="text-sm font-medium">WBS 任务（{{ reqTasks.length }}）</div>
                    <Button size="sm" variant="outline" @click="goAi"><Sparkles class="size-4" /> AI 拆解任务</Button>
                  </div>
                  <div class="flex flex-col gap-2">
                    <div v-for="t in reqTasks" :key="t.id" class="rounded-md border p-3 text-sm">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-mono text-xs">{{ t.id }}</span>
                        <span class="font-medium">{{ t.title }}</span>
                        <StatusBadge :status="t.status" />
                        <span class="ml-auto text-xs text-muted-foreground">{{ store.userName(t.ownerId) }} · 预计 {{ t.estimateH }}h · 实际 {{ t.actualH }}h · {{ t.start }} ~ {{ t.end }}</span>
                      </div>
                      <div class="mt-1 text-xs text-muted-foreground">成果：{{ t.deliverable }}；验收：{{ t.acceptance }}；来源：{{ t.source }}</div>
                      <div v-if="store.capacity(t.ownerId).conflict > 0" class="mt-2 flex flex-wrap items-center gap-2">
                        <Select v-model="reassignTarget[t.id]">
                          <SelectTrigger class="h-8 w-[140px] text-xs"><SelectValue placeholder="预演调整负责人" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem v-for="u in store.users.filter((u) => u.role === 'DEV' && u.id !== t.ownerId)" :key="u.id" :value="u.id">{{ u.name }}（剩余 {{ store.capacity(u.id).remaining }}h）</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button size="sm" variant="outline" :disabled="!reassignTarget[t.id]" @click="report(store.requestReassign(t.id, reassignTarget[t.id], '计划阶段容量冲突预演调整')); reassignTarget[t.id] = ''">提交调整审批</Button>
                        <span class="text-xs text-muted-foreground">审批前正式分配不变</span>
                      </div>
                      <ApprovalInline class="mt-2" :object-id="t.id" prefix="reassign:" />
                    </div>
                    <EmptyState v-if="!reqTasks.length" title="暂无计划任务" description="点击「AI 拆解任务」生成任务候选并人工采纳。" />
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button v-if="isCurrent" size="sm" :disabled="!store.can('plan.approve')" @click="report(store.approvePlan(req.id))"><Check class="size-4" /> 批准计划并进入设计</Button>
                    <Badge v-if="plan?.approved" variant="default">计划已批准（基线 {{ plan.originalApprovedAt }}）</Badge>
                    <span v-if="!store.can('plan.approve')" class="text-xs text-muted-foreground">计划批准需研发负责人（周宁）。容量冲突未处置时不能批准。</span>
                  </div>
                </div>
              </template>

              <!-- 设计 -->
              <template v-else-if="selectedStage === 'design'">
                <div v-if="design" class="flex flex-col gap-4">
                  <div class="rounded-md border p-3 text-sm"><div class="mb-1 text-xs text-muted-foreground">设计概要</div>{{ design.summary || '待填写设计文档' }}</div>
                  <div class="flex flex-col gap-2">
                    <div v-for="(s, i) in design.sections" :key="i" class="rounded-md border p-3 text-sm"><div class="font-medium">{{ s.title }}</div><p class="mt-1 text-xs text-muted-foreground">{{ s.content }}</p></div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2 text-xs">
                    <span class="text-muted-foreground">影响面：</span>
                    <Badge v-for="im in design.impacts" :key="im" variant="secondary">{{ im }}</Badge>
                    <span v-if="design.impacts.some((x) => x.includes('未知'))" class="text-destructive">存在未知影响</span>
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="flex flex-wrap items-center gap-2 text-sm">
                      <span class="font-medium">设计覆盖检查</span>
                      <StatusBadge :status="design.coverageChecked ? '通过' : '待检查'" />
                      <StatusBadge :status="design.reviewStatus === 'none' ? '草稿' : design.reviewStatus === 'submitted' ? '待审批' : '已批准'" />
                    </div>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" @click="goAi"><Sparkles class="size-4" /> AI 设计覆盖检查</Button>
                      <Button v-if="isCurrent" size="sm" :disabled="!store.can('req.submit') && !store.can('design.edit')" @click="report(store.submitDesignReview(req.id))"><Send class="size-4" /> 提交设计评审</Button>
                    </div>
                    <div class="mt-2"><ApprovalInline :object-id="req.id" prefix="design-approve:" /></div>
                  </div>
                  <div class="rounded-md border border-dashed p-3">
                    <div class="mb-2 text-sm font-medium">编辑设计草稿（修改后需重新覆盖检查与评审）</div>
                    <Textarea v-model="designSummary" rows="2" class="text-sm" placeholder="设计概要" />
                    <Textarea v-model="designExtra" rows="2" class="mt-2 text-sm" placeholder="补充设计章节（可选）" />
                    <Button size="sm" class="mt-2" :disabled="!store.can('design.edit') && !store.can('req.edit')" @click="report(store.saveDesign(req.id, designSummary, designExtra)); designExtra = ''">保存设计草稿</Button>
                  </div>
                </div>
                <EmptyState v-else title="设计数据尚未初始化" description="计划批准后进入设计阶段。" />
              </template>

              <!-- 开发 -->
              <template v-else-if="selectedStage === 'dev'">
                <div v-if="dev" class="flex flex-col gap-4">
                  <div v-if="devGate" class="rounded-md border p-3 text-sm" :class="devGate.status === '阻断' ? 'border-destructive/40' : ''">
                    <div class="flex items-center gap-2"><span class="font-medium">提测门禁</span><StatusBadge :status="devGate.status" /><span class="text-xs text-muted-foreground">{{ devGate.evidence }}</span></div>
                    <div v-if="devGate.reason" class="mt-1 text-xs text-destructive">阻断原因：{{ devGate.reason }}</div>
                  </div>

                  <div>
                    <div class="mb-2 text-sm font-medium">开发任务与实际投入</div>
                    <div class="flex flex-col gap-2">
                      <div v-for="t in reqTasks.filter((x) => x.stage === 'dev')" :key="t.id" class="rounded-md border p-3 text-sm">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ t.id }}</span><span class="font-medium">{{ t.title }}</span><StatusBadge :status="t.status" />
                          <span class="ml-auto text-xs text-muted-foreground">{{ store.userName(t.ownerId) }} · 预计 {{ t.estimateH }}h · 实际 {{ t.actualH }}h</span>
                        </div>
                        <Progress :model-value="t.progress" class="mt-2 h-1.5" />
                        <div class="mt-2 flex flex-wrap gap-2">
                          <Button size="sm" variant="outline" :disabled="!store.can('task.log') && !store.can('dev.work')" @click="report(store.logWork(t.id, 2, '开发投入（模拟）'))">登记投入 +2h</Button>
                          <Button size="sm" variant="outline" :disabled="!store.can('task.update') && !store.can('task.log')" @click="report(store.completeTask(t.id))"><Check class="size-4" /> 完成任务</Button>
                          <span class="text-xs text-muted-foreground">任务完成不等于提测通过；仅叶节点登记投入。</span>
                        </div>
                      </div>
                      <EmptyState v-if="!reqTasks.some((x) => x.stage === 'dev')" title="暂无开发任务" description="可在计划阶段拆解任务并批准。" />
                    </div>
                  </div>

                  <div class="grid gap-3 md:grid-cols-2">
                    <div class="rounded-md border p-3 text-sm">
                      <div class="flex items-center gap-2 font-medium"><span>自测与联调</span><StatusBadge :status="dev.selfTestDone ? '通过' : '待检查'" /><StatusBadge :status="dev.integrationTested ? '通过' : '待检查'" /></div>
                      <p class="mt-1 text-xs text-muted-foreground">{{ dev.selfTestNote || '尚未登记自测记录' }}</p>
                      <div class="mt-2 flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" :disabled="!store.can('dev.work')" @click="report(store.markSelfTest(req.id))">登记自测完成</Button>
                        <Button size="sm" variant="outline" :disabled="!store.can('dev.work')" @click="report(store.markIntegration(req.id))">登记联调完成</Button>
                      </div>
                    </div>
                    <div class="rounded-md border p-3 text-sm">
                      <div class="font-medium">代码仓库与提交</div>
                      <div class="mt-2 flex gap-2">
                        <Input v-model="commitMsg" class="h-8 text-xs" placeholder="提交说明（模拟 Commit）" />
                        <Button size="sm" :disabled="!store.can('dev.commit')" @click="report(store.registerCommit(req.id, commitMsg)); commitMsg = ''">关联提交</Button>
                      </div>
                      <div class="mt-2 flex flex-col gap-1 text-xs">
                        <div v-for="c in dev.commits" :key="c.id" class="flex flex-wrap items-center gap-2"><span class="font-mono">{{ c.id }}</span><span>{{ c.message }}</span><Badge variant="outline">{{ c.baseline }}</Badge><span class="text-muted-foreground">{{ c.repo }} · {{ c.at }}</span></div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div class="mb-2 text-sm font-medium">Review 问题与整改（{{ dev.issues.length }}）</div>
                    <div class="flex flex-col gap-2">
                      <div v-for="issue in dev.issues" :key="issue.id" class="rounded-md border p-3 text-sm" :class="issue.status === 'open' ? 'border-destructive/40' : ''">
                        <div class="flex flex-wrap items-center gap-2">
                          <span class="font-mono text-xs">{{ issue.id }}</span><span class="font-medium">{{ issue.title }}</span>
                          <StatusBadge :status="issue.severity" />
                          <StatusBadge :status="issue.status === 'open' ? '阻断' : issue.status === 'fixed' ? '待复核' : '通过'" />
                          <span class="ml-auto text-xs text-muted-foreground">{{ issue.file }}:{{ issue.line }} · Commit {{ issue.commitId }}</span>
                        </div>
                        <p class="mt-1 text-xs text-muted-foreground">{{ issue.description }}</p>
                        <div v-if="issue.status === 'open'" class="mt-2 flex flex-col gap-2 sm:flex-row">
                          <Input v-model="fixReason[issue.id]" class="h-8 text-xs" placeholder="整改说明（DEV 提交）" />
                          <Button size="sm" :disabled="!store.can('dev.fix')" @click="report(store.fixIssue(req.id, issue.id, fixReason[issue.id] || ''))">提交整改</Button>
                        </div>
                        <div v-if="issue.status === 'fixed'" class="mt-2 flex flex-col gap-2 sm:flex-row">
                          <Input v-model="verifyComment[issue.id]" class="h-8 text-xs" placeholder="独立复核意见（PM/QA/RM，提交整改人不可复核）" />
                          <Button size="sm" :disabled="!store.can('review.verify')" @click="report(store.verifyIssue(req.id, issue.id, 'verified', verifyComment[issue.id] || '整改证据有效'))">复核通过</Button>
                          <Button size="sm" variant="outline" :disabled="!store.can('review.verify')" @click="report(store.verifyIssue(req.id, issue.id, 'reopen', verifyComment[issue.id] || '整改证据不足'))">退回</Button>
                        </div>
                        <div v-if="issue.aiSuggestion" class="mt-2 rounded bg-muted/50 p-2 text-xs"><span class="text-muted-foreground">AI 复核建议（仅候选，不代替人工裁决）：</span>{{ issue.aiSuggestion }}</div>
                        <div v-for="(h, i) in issue.history" :key="i" class="mt-1 text-[11px] text-muted-foreground">{{ h.at }} · {{ h.actor }} · {{ h.action }}：{{ h.detail }}</div>
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-wrap items-center gap-2">
                    <Button v-if="isCurrent" size="sm" :disabled="!store.can('dev.submit')" @click="report(store.submitDevToSit(req.id))"><Send class="size-4" /> 提交提测（进入 SIT）</Button>
                    <Badge v-if="dev.submitStatus === 'passed'" variant="default">提测已通过</Badge>
                    <span v-if="!store.can('dev.submit')" class="text-xs text-muted-foreground">提测需开发工程师（陈工/唐工）提交；当前基线覆盖、阻断问题与自测联调必须符合。</span>
                  </div>
                </div>
                <EmptyState v-else title="开发数据尚未初始化" description="设计评审通过后进入开发阶段。" />
              </template>

              <!-- SIT -->
              <template v-else-if="selectedStage === 'sit'">
                <div v-if="sit" class="flex flex-col gap-4">
                  <div class="flex flex-wrap items-center gap-2 text-sm">
                    <span class="text-muted-foreground">测试环境：</span><Badge variant="outline">{{ sit.env }}</Badge>
                    <span class="text-muted-foreground">报告版本：</span><Badge variant="secondary">{{ sit.reportVersion || '未形成' }}</Badge>
                    <StatusBadge :status="sit.passed ? '通过' : '待检查'" />
                  </div>
                  <div class="flex items-center justify-between">
                    <div class="text-sm font-medium">用例与预期 / 实际结果（{{ sit.cases.length }}）</div>
                    <Button size="sm" variant="outline" @click="goAi"><Sparkles class="size-4" /> 生成测试用例候选</Button>
                  </div>
                  <div class="overflow-x-auto rounded-md border">
                    <Table>
                      <TableHeader><TableRow><TableHead>编号</TableHead><TableHead>用例</TableHead><TableHead>类型</TableHead><TableHead>规格</TableHead><TableHead>预期</TableHead><TableHead>实际结果</TableHead><TableHead>状态</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
                      <TableBody>
                        <TableRow v-for="tc in sit.cases" :key="tc.id">
                          <TableCell class="font-mono text-xs">{{ tc.id }}</TableCell>
                          <TableCell class="text-sm font-medium">{{ tc.title }}</TableCell>
                          <TableCell><Badge variant="outline">{{ tc.type }}</Badge></TableCell>
                          <TableCell class="text-xs">{{ tc.specRef }}</TableCell>
                          <TableCell class="text-xs">{{ tc.expected }}</TableCell>
                          <TableCell class="text-xs">{{ tc.actual || '—' }}<span v-if="tc.executor" class="text-muted-foreground">（{{ tc.executor }}）</span></TableCell>
                          <TableCell><StatusBadge :status="tc.status === 'candidate' ? '待确认' : tc.status === 'pending' ? '待执行' : tc.status === 'passed' ? '通过' : '失败'" /></TableCell>
                          <TableCell>
                            <div v-if="tc.status === 'candidate'" class="flex items-center gap-1">
                              <Button size="sm" variant="outline" :disabled="!store.can('test.manage')" @click="report(store.acceptCandidateCase(req.id, tc.id))">纳入用例</Button>
                              <Badge variant="secondary">候选不算通过</Badge>
                            </div>
                            <div v-else-if="tc.status === 'pending'" class="flex flex-wrap items-center gap-1">
                              <Input v-model="actualMap[tc.id]" class="h-7 w-28 text-xs" placeholder="实际结果" />
                              <Button size="sm" class="h-7 text-xs" :disabled="!store.can('test.execute')" @click="report(store.recordTestResult(req.id, tc.id, 'passed', actualMap[tc.id] || tc.expected))">通过</Button>
                              <Button size="sm" variant="outline" class="h-7 text-xs" :disabled="!store.can('test.execute')" @click="report(store.recordTestResult(req.id, tc.id, 'failed', actualMap[tc.id] || '实际结果与预期不一致（模拟）'))">失败</Button>
                            </div>
                            <Button v-else-if="tc.status === 'failed'" size="sm" variant="outline" class="h-7 text-xs" :disabled="!store.can('test.execute')" @click="report(store.recordTestResult(req.id, tc.id, 'passed', '修复回归通过（模拟）'))">回归通过</Button>
                            <span v-else class="text-xs text-muted-foreground">已执行</span>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  <div v-if="sit.cases.some((c) => c.status === 'candidate')" class="rounded-md border border-dashed p-2 text-xs text-muted-foreground">存在候选用例：候选用例或待执行不算实际通过，需测试负责人纳入并登记授权测试结果。</div>
                  <div>
                    <div class="mb-2 text-sm font-medium">缺陷与修复（{{ sit.defects.length }}）</div>
                    <div v-for="d in sit.defects" :key="d.id" class="flex items-center gap-2 rounded-md border p-2 text-sm"><span class="font-mono text-xs">{{ d.id }}</span><span>{{ d.title }}</span><Badge variant="outline">{{ d.severity }}</Badge><StatusBadge :status="d.status === 'open' ? '阻断' : d.status === 'fixed' ? '待复核' : '通过'" /></div>
                    <div v-if="!sit.defects.length" class="text-xs text-muted-foreground">暂无缺陷；普通修复不自动退回开发主阶段。</div>
                  </div>
                  <div class="flex flex-wrap items-center gap-2">
                    <Button v-if="isCurrent" size="sm" :disabled="!store.can('sit.approve')" @click="report(store.passSit(req.id))"><Check class="size-4" /> SIT 准出并进入 UAT</Button>
                    <span v-if="!store.can('sit.approve')" class="text-xs text-muted-foreground">SIT 准出需测试工程师（许工）。</span>
                  </div>
                </div>
                <EmptyState v-else title="SIT 数据尚未初始化" description="提测通过后进入 SIT 阶段。" />
              </template>

              <!-- UAT -->
              <template v-else-if="selectedStage === 'uat'">
                <div v-if="uat" class="flex flex-col gap-4">
                  <div class="rounded-md border text-sm">
                    <div v-for="s in uat.scenarios" :key="s.id" class="flex flex-wrap items-center gap-2 border-b p-3 last:border-b-0">
                      <span class="font-mono text-xs">{{ s.id }}</span><span class="font-medium">{{ s.title }}</span><Badge variant="outline">{{ s.standard }}</Badge>
                      <StatusBadge class="ml-auto" :status="s.status === 'passed' ? '通过' : s.status === 'failed' ? '失败' : '待确认'" />
                      <span v-if="s.confirmedBy" class="w-full text-xs text-muted-foreground">确认人 {{ s.confirmedBy }} · 证据：{{ s.evidence }}</span>
                    </div>
                    <div v-if="!uat.scenarios.length" class="p-3 text-xs text-muted-foreground">暂无验收场景，可在分析阶段生成验收标准。</div>
                  </div>
                  <div v-if="req.delivery === '部分交付' || req.candidateVersions.length > 1" class="rounded-md border p-3 text-xs">
                    <div class="mb-1 font-medium">分期 / 部分交付说明</div>
                    <div class="flex flex-wrap gap-2"><Badge v-for="u in prep?.units ?? []" :key="u.id" variant="secondary">{{ u.id }} · {{ u.versionId || '未关联版本' }} · {{ u.status }}</Badge></div>
                    <p class="mt-2 text-muted-foreground">本次 UAT 仅确认当前版本范围（DU01 / V1.2.0）；DU02 二期验收待后续版本，不阻塞一期验证，但整体需求不得显示为关闭。</p>
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="mb-2 text-sm font-medium">业务验收确认</div>
                    <Textarea v-model="uatEvidence" rows="2" class="text-sm" placeholder="业务验收证据/说明（合成），例如：业务确认人对账筛选结果符合预期" />
                    <div class="mt-2 flex flex-wrap items-center gap-2">
                      <Button v-if="isCurrent" size="sm" :disabled="store.role !== 'BUSINESS'" @click="report(store.confirmUat(req.id, uatEvidence)); uatEvidence = ''"><Check class="size-4" /> 以业务确认人确认 UAT 通过</Button>
                      <Badge v-if="uat.confirmed" variant="default">已由 {{ uat.confirmedBy }} 确认</Badge>
                      <span v-if="store.role !== 'BUSINESS'" class="text-xs text-muted-foreground">仅业务确认人（顾敏）可确认实际 UAT；其他角色操作会被阻止。</span>
                    </div>
                  </div>
                </div>
                <EmptyState v-else title="UAT 数据尚未初始化" description="SIT 准出后进入 UAT 阶段。" />
              </template>

              <!-- 投产准备 -->
              <template v-else-if="selectedStage === 'prep'">
                <div v-if="prep" class="flex flex-col gap-4">
                  <div>
                    <div class="mb-2 text-sm font-medium">交付单元（{{ prep.units.length }}）</div>
                    <div class="grid gap-3 md:grid-cols-2">
                      <div v-for="u in prep.units" :key="u.id" class="rounded-md border p-3 text-sm">
                        <div class="flex flex-wrap items-center gap-2"><span class="font-mono text-xs">{{ u.id }}</span><span class="font-medium">{{ u.name }}</span><StatusBadge class="ml-auto" :status="u.status" /></div>
                        <div class="mt-1 text-xs text-muted-foreground">{{ u.scope }} · 关联版本 {{ u.versionId || '未关联' }}</div>
                        <RouterLink v-if="u.versionId" :to="`/versions/${u.versionId}`" class="mt-2 inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline">查看版本节点 <ExternalLink class="size-3" /></RouterLink>
                      </div>
                    </div>
                  </div>
                  <div class="rounded-md border p-3">
                    <div class="mb-2 text-sm font-medium">交付材料</div>
                    <div v-for="(m, i) in prep.materials" :key="m.name" class="flex items-center gap-2 py-1 text-sm">
                      <Checkbox :model-value="m.done" :disabled="!store.can('prep.complete')" @update:model-value="report(store.togglePrepMaterial(req.id, i))" />
                      <span :class="m.done ? '' : 'text-muted-foreground'">{{ m.name }}</span>
                      <Badge variant="outline" class="ml-auto">{{ m.done ? '已完成' : '缺件' }}</Badge>
                    </div>
                    <div class="mt-2 flex flex-wrap items-center gap-2">
                      <Button size="sm" :disabled="!store.can('prep.complete')" @click="report(store.completePrep(req.id))">交付准备完成</Button>
                      <Badge v-if="prep.ready" variant="default">准备已就绪</Badge>
                      <span class="text-xs text-muted-foreground">正式投产仍以版本范围批准、三类定版、ITSM 授权与独立验证为准。</span>
                    </div>
                  </div>
                </div>
                <EmptyState v-else title="投产准备数据尚未初始化" description="UAT 确认后进入投产准备阶段。" />
              </template>

              <!-- 投产验证 -->
              <template v-else-if="selectedStage === 'verify'">
                <div class="flex flex-col gap-4">
                  <div class="rounded-md border p-3 text-sm">
                    <div class="flex flex-wrap items-center gap-2"><span class="font-medium">实际投产版本</span><Badge variant="outline">{{ verify?.actualVersion || '尚未投产' }}</Badge><StatusBadge :status="verify?.closed ? '通过' : '待检查'" /></div>
                    <p class="mt-1 text-xs text-muted-foreground">投产执行记录与独立技术/业务验证在版本工作区办理；验证结果同步到本需求。部分交付需求在必需验证通过前不得关闭。</p>
                  </div>
                  <div class="overflow-x-auto rounded-md border">
                    <Table>
                      <TableHeader><TableRow><TableHead>交付单元</TableHead><TableHead>技术验证</TableHead><TableHead>业务验证</TableHead><TableHead>证据</TableHead><TableHead>验证人</TableHead></TableRow></TableHeader>
                      <TableBody>
                        <TableRow v-for="r in verify?.results ?? []" :key="r.unitId">
                          <TableCell class="font-mono text-xs">{{ r.unitId }}</TableCell>
                          <TableCell><StatusBadge :status="r.techDone ? '通过' : '待检查'" /></TableCell>
                          <TableCell><StatusBadge :status="r.bizDone ? '通过' : '待检查'" /></TableCell>
                          <TableCell class="text-xs">{{ r.evidence || '—' }}</TableCell>
                          <TableCell class="text-xs">{{ r.verifiedBy || '—' }}</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <Button v-for="v in relatedVersions" :key="v.id" size="sm" variant="outline" @click="router.push({ path: `/versions/${v.id}`, query: { node: 'verify' } })"><ExternalLink class="size-4" /> 前往 {{ v.id }} 执行/验证</Button>
                    <span v-if="!relatedVersions.length" class="text-xs text-muted-foreground">尚未关联版本，无法形成实际投产验证。</span>
                  </div>
                </div>
              </template>

              <!-- 关闭 -->
              <template v-else-if="selectedStage === 'close'">
                <div class="flex flex-col gap-4 text-sm">
                  <div class="rounded-md border p-3">
                    <div class="flex flex-wrap items-center gap-2"><span class="font-medium">归档目录与关闭条件</span><StatusBadge :status="close?.archived ? '通过' : '待检查'" /><StatusBadge :status="close?.closed ? '通过' : '待检查'" /></div>
                    <p class="mt-1 text-xs text-muted-foreground">必需关闭条件：全部必要交付单元技术/业务验证通过、归档目录确认、合法审批。获准延后事项独立跟踪，不随需求关闭自动消失。</p>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" :disabled="!store.can('prep.complete') && !store.can('req.review')" @click="report(store.archiveRequirement(req.id))">确认归档目录</Button>
                      <ConfirmButton v-if="closeReady" title="确认关闭需求？" :description="`关闭 ${req.id} 后生命周期归档，不再进入常规阶段办理；确认全部必需交付单元验证已通过且归档目录已确认。`" confirm-label="确认关闭需求" :disabled="!closeReady" @confirm="report(store.closeRequirement(req.id))"><Check class="size-4" /> 关闭需求</ConfirmButton>
                    </div>
                    <div v-if="!closeReady" class="mt-2 text-xs text-destructive">关闭条件未满足：需完成归档确认且全部必需交付单元验证通过（当前 {{ verify?.closed ? '验证已通过' : '验证未通过或尚未投产' }}）。</div>
                    <div v-if="close?.closed" class="mt-2 text-xs text-muted-foreground">关闭时间 {{ close.closedAt }} · {{ close.summary }}</div>
                  </div>
                  <div class="rounded-md border p-3 text-xs text-muted-foreground">
                    遗留事项责任与期限：由关闭审批单独登记（模拟）。实际工量与投入：见任务详情与统计。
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
                <div class="flex items-center justify-between gap-2"><span class="font-medium">{{ g.rule }}</span><StatusBadge :status="g.status" /></div>
                <div class="mt-1 text-muted-foreground">依据 {{ g.basis }} · 责任 {{ store.userName(g.ownerId) }} · 期限 {{ g.due }}</div>
                <div class="mt-1">{{ g.evidence }}</div>
                <div v-if="g.reason" class="mt-1 text-destructive">{{ g.reason }}</div>
                <div class="mt-2 flex items-center gap-2">
                  <Button size="sm" variant="outline" class="h-6 px-2 text-[11px]" :disabled="!store.can('quality.recheck')" @click="report(store.recheckGate(g.id))"><RefreshCw class="size-3" /> 重新核验</Button>
                  <span v-if="g.history.length" class="text-[11px] text-muted-foreground">历史 {{ g.history.length }} 次</span>
                </div>
              </div>
              <EmptyState v-if="!reqGates.length" title="当前需求暂无门禁记录" description="进入分析/开发等阶段后生成。" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-3"><CardTitle class="text-sm">阻断与当前行动</CardTitle></CardHeader>
            <CardContent class="flex flex-col gap-2 text-xs">
              <div v-for="b in blockers" :key="b.id" class="flex items-start gap-2 rounded-md border p-2">
                <AlertTriangle class="mt-0.5 size-3.5 shrink-0 text-destructive" />
                <div><div class="font-medium">{{ b.rule }}</div><div class="text-muted-foreground">{{ b.reason || b.evidence }}</div></div>
              </div>
              <div v-for="q in analysis?.questions.filter((x) => x.status !== 'confirmed') ?? []" :key="q.id" class="flex items-start gap-2 rounded-md border p-2">
                <Clock class="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                <div><div class="font-medium">{{ q.id }} {{ q.blocking ? '阻断疑问' : '普通疑问' }}</div><div class="text-muted-foreground">{{ q.status === 'pending' ? `待 ${store.userName(q.answererId)} 答复` : '已答复待确认' }}</div></div>
              </div>
              <div v-if="!blockers.length && !(analysis?.questions.some((x) => x.status !== 'confirmed'))" class="text-muted-foreground">当前未识别阻断行动；以最新门禁核验为准。</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader class="pb-3"><CardTitle class="text-sm">关联对象</CardTitle></CardHeader>
            <CardContent class="flex flex-col gap-2 text-xs">
              <div class="font-medium text-foreground">关联版本</div>
              <RouterLink v-for="v in relatedVersions" :key="v.id" :to="`/versions/${v.id}`" class="flex items-center justify-between rounded-md border p-2 hover:bg-accent">
                <span>{{ v.id }} · {{ v.window }}</span><Badge variant="outline">{{ v.formalUnitIds.length && v.formalReqIds.includes(req.id) ? '正式范围' : '候选' }}</Badge>
              </RouterLink>
              <div v-if="!relatedVersions.length" class="text-muted-foreground">暂无关联版本</div>
              <div class="mt-2 font-medium text-foreground">关联任务</div>
              <RouterLink v-for="t in reqTasks" :key="t.id" :to="`/planning?task=${t.id}`" class="flex items-center justify-between rounded-md border p-2 hover:bg-accent">
                <span class="truncate">{{ t.id }} {{ t.title }}</span><StatusBadge :status="t.status" />
              </RouterLink>
              <div v-if="!reqTasks.length" class="text-muted-foreground">暂无关联任务</div>
              <div class="mt-2 font-medium text-foreground">生产记录</div>
              <RouterLink v-for="p in store.problems.filter((x) => x.fixReqId === String(route.params.id))" :key="p.id" :to="`/production/problems?focus=${p.id}`" class="rounded-md border p-2 hover:bg-accent">{{ p.id }} {{ p.title }}</RouterLink>
              <div v-if="!store.problems.some((x) => x.fixReqId === String(route.params.id))" class="text-muted-foreground">暂无直接生产记录</div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  </div>
  <div v-else class="p-6">
    <EmptyState title="需求不存在或无权访问" description="请返回需求列表重新选择。">
      <Button size="sm" class="mt-2" @click="router.push('/requirements')">返回需求管理</Button>
    </EmptyState>
  </div>
</template>
