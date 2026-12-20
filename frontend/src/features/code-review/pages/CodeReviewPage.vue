<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AlertTriangle,
  Check,
  Code,
  ExternalLink,
  GitBranch,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()

const section = computed({
  get: () => String(route.query.section ?? 'overview'),
  set: (val) => router.replace({ query: { ...route.query, section: val } }),
})

function commitReviewStatus(
  reqId: string,
  commitId: string,
  issues: { commitId: string; status: string }[],
) {
  if (issues.some((i) => i.commitId === commitId && i.status === 'open')) return '已阻断'
  if (issues.some((i) => i.commitId === commitId && i.status === 'fixed')) return '待复核'
  const rv = store.reviewTasks.find(
    (t) => t.layer === 'Commit' && t.targetId === reqId && t.target.startsWith(`${commitId} `),
  )
  if (rv)
    return rv.status === '待执行'
      ? '待执行'
      : rv.status === '已阻断'
        ? '已阻断'
        : rv.status === '部分覆盖'
          ? '部分覆盖'
          : '已覆盖'
  return '已覆盖'
}
const allCommits = computed(() =>
  store.requirements.flatMap((r) =>
    (r.dev?.commits ?? []).map((c) => ({
      ...c,
      reqId: r.id,
      reqTitle: r.title,
      status: commitReviewStatus(r.id, c.id, r.dev?.issues ?? []),
    })),
  ),
)
const allIssues = computed(() =>
  store.requirements.flatMap((r) =>
    (r.dev?.issues ?? []).map((issue) => ({ ...issue, reqId: r.id, reqTitle: r.title })),
  ),
)
const openIssues = computed(() =>
  allIssues.value.filter((i) => i.status === 'open' || i.status === 'fixed'),
)
const closedIssues = computed(() => allIssues.value.filter((i) => i.status === 'verified'))
const coverageStats = computed(() => {
  const layers = ['Commit', 'Task', 'Requirement', 'Version'] as const
  return layers.map((layer) => {
    const list = store.reviewTasks.filter((t) => t.layer === layer)
    const done = list.filter((t) => t.status === '已完成').length
    const blocked = list.filter((t) => t.status === '已阻断' || t.status === '部分覆盖').length
    const pending = list.filter((t) => t.status === '待执行').length
    return {
      layer,
      total: list.length,
      done,
      blocked,
      pending,
      pct: list.length ? Math.round(((done + blocked * 0.4) / list.length) * 100) : 0,
    }
  })
})
const severityCounts = computed(() => ({
  severe: allIssues.value.filter((i) => i.severity === '严重').length,
  normal: allIssues.value.filter((i) => i.severity === '一般').length,
  info: allIssues.value.filter((i) => i.severity === '提示').length,
  open: openIssues.value.length,
  verified: closedIssues.value.length,
}))

// 问题详情
const selectedIssue = computed(
  () =>
    allIssues.value.find(
      (i) =>
        i.id === route.query.issue &&
        (String(route.query.req ?? '') === '' || i.reqId === route.query.req),
    ) ?? null,
)
function openIssue(reqId: string, issueId: string) {
  router.replace({ query: { ...route.query, section: 'issues', issue: issueId, req: reqId } })
}
function closeIssue() {
  const q = { ...route.query }
  delete q.issue
  delete q.req
  router.replace({ query: q })
}
const fixReason = ref('')
const reviewComment = ref('')
function submitFix() {
  if (!selectedIssue.value) return
  if (report(store.fixIssue(selectedIssue.value.reqId, selectedIssue.value.id, fixReason.value)))
    fixReason.value = ''
}
function doVerify(decision: 'verified' | 'reopen') {
  if (!selectedIssue.value) return
  if (
    report(
      store.verifyIssue(
        selectedIssue.value.reqId,
        selectedIssue.value.id,
        decision,
        reviewComment.value ||
          (decision === 'verified' ? '整改证据有效，复核通过' : '整改证据不足，退回'),
      ),
    )
  )
    reviewComment.value = ''
}
function runAiReview(reqId: string) {
  const res = store.runAi('code-review', 'code', reqId)
  report(res)
}
const latestAiForIssue = computed(() => {
  if (!selectedIssue.value) return null
  return (
    store.aiTasks.find(
      (t) =>
        t.type === 'code-review' &&
        t.targetId === selectedIssue.value!.reqId &&
        t.status === 'completed',
    ) ?? null
  )
})

// 筛选
const issueFilter = ref('all')
const issueSearch = ref('')
const filteredIssues = computed(() =>
  allIssues.value.filter((i) => {
    if (issueFilter.value === 'open' && i.status === 'verified') return false
    if (issueFilter.value === 'verified' && i.status !== 'verified') return false
    if (
      issueSearch.value &&
      !`${i.id} ${i.title} ${i.reqId}`.toLowerCase().includes(issueSearch.value.toLowerCase())
    )
      return false
    return true
  }),
)

const fileTree = [
  'src/main/java/demo/validate',
  '├─ FieldValidator.java',
  '├─ AmountValidator.java',
  '└─ ValidationChain.java  ← 问题文件',
  'src/test/java/demo/validate',
  '└─ ValidationChainTest.java',
]
const diffLines = [
  { no: 138, type: 'ctx', text: '    public ValidationResult validate(Record record) {' },
  { no: 139, type: 'add', text: '+       for (Validator v : chain) {' },
  { no: 140, type: 'add', text: '+           try { v.check(record); }' },
  { no: 141, type: 'ctx', text: '            catch (ValidationException e) {' },
  {
    no: 142,
    type: 'del',
    text: '-               log.warn("validation failed", e); // 仅记录日志，未中断流程',
  },
  { no: 142, type: 'add', text: '+               log.warn("validation failed", e);' },
  { no: 143, type: 'ctx', text: '            }' },
  { no: 144, type: 'ctx', text: '        }' },
  { no: 145, type: 'ctx', text: '        return ValidationResult.ok();' },
]
</script>

<template>
  <div>
    <PageHeader
      title="代码审查"
      description="统一专业空间：覆盖概览、代码资产、提交追溯、审查任务、问题与复核、专业规则、趋势报告。全部为合成证据，不调用真实仓库或执行代码。"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="router.push('/quality')">质量中心</Button>
        <Button variant="outline" size="sm" @click="router.push('/settings/quality-rules')"
          >公共质量规则</Button
        >
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <Tabs v-model="section">
        <TabsList class="flex h-auto w-full flex-wrap justify-start">
          <TabsTrigger value="overview">覆盖概览</TabsTrigger
          ><TabsTrigger value="assets">代码资产</TabsTrigger
          ><TabsTrigger value="commits">提交追溯</TabsTrigger
          ><TabsTrigger value="tasks">审查任务</TabsTrigger
          ><TabsTrigger value="issues">问题与复核（{{ openIssues.length }}）</TabsTrigger
          ><TabsTrigger value="rules">专业规则</TabsTrigger
          ><TabsTrigger value="reports">趋势报告</TabsTrigger>
        </TabsList>
      </Tabs>

      <!-- 覆盖概览 -->
      <div v-if="section === 'overview'" class="flex flex-col gap-4">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>未关闭问题</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                severityCounts.open
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >严重 {{ severityCounts.severe }} · 一般 {{ severityCounts.normal }} · 提示
              {{ severityCounts.info }}</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>已独立复核关闭</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                severityCounts.verified
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >AI 仅给建议，不代替人工裁决</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>代码资产</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                store.codeRepos.length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >扫描覆盖与审查覆盖分开</CardContent
            ></Card
          >
          <Card
            ><CardHeader class="pb-2"
              ><CardDescription>已发布专业规则</CardDescription
              ><CardTitle class="text-2xl tabular-nums">{{
                store.codeRules.filter((r) => r.status === '已发布').length
              }}</CardTitle></CardHeader
            ><CardContent class="text-xs text-muted-foreground"
              >候选中
              {{ store.codeRules.filter((r) => r.status === '候选验证').length }} 条</CardContent
            ></Card
          >
        </div>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm"
              >四层审查覆盖（Commit / Task / Requirement / Version 独立）</CardTitle
            ><CardDescription
              >扫描覆盖不等于审查覆盖；部分覆盖、失败与未审明确标识，不合并为已覆盖。</CardDescription
            ></CardHeader
          >
          <CardContent class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div v-for="c in coverageStats" :key="c.layer" class="rounded-md border p-3">
              <div class="flex items-center justify-between text-sm">
                <span class="font-medium">{{ c.layer }}</span><Badge variant="outline"
                  >{{ c.total }} 个目标</Badge
                >
              </div>
              <div class="mt-2 flex h-2 overflow-hidden rounded bg-muted">
                <div
                  class="bg-primary"
                  :style="{ width: `${c.total ? (c.done / c.total) * 100 : 0}%` }"
                />
                <div
                  class="bg-destructive/60"
                  :style="{ width: `${c.total ? (c.blocked / c.total) * 100 : 0}%` }"
                />
              </div>
              <div class="mt-2 flex flex-wrap gap-1 text-xs">
                <Badge variant="secondary">已完成 {{ c.done }}</Badge
                ><Badge variant="outline">阻断/部分 {{ c.blocked }}</Badge
                ><Badge variant="outline">待执行 {{ c.pending }}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm">当前阻断与积压</CardTitle></CardHeader
          >
          <CardContent class="flex flex-col gap-2">
            <div
              v-for="i in openIssues"
              :key="`${i.reqId}-${i.id}`"
              class="flex flex-wrap items-center gap-2 rounded-md border p-3 text-sm"
            >
              <AlertTriangle class="size-4 text-destructive" /><span class="font-mono text-xs"
                >{{ i.reqId }} / {{ i.id }}</span
              ><span class="font-medium">{{ i.title }}</span
              ><StatusBadge :status="i.severity" /><StatusBadge
                :status="i.status === 'open' ? '阻断' : '待复核'"
              />
              <Button
                size="sm"
                variant="outline"
                class="ml-auto h-7 text-xs"
                @click="openIssue(i.reqId, i.id)"
                >打开问题三栏</Button
              >
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- 代码资产 -->
      <div v-else-if="section === 'assets'" class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>仓库</TableHead><TableHead>所属系统</TableHead><TableHead>分支</TableHead
              ><TableHead>审查覆盖</TableHead><TableHead>最近扫描</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow v-for="r in store.codeRepos" :key="r.id">
              <TableCell
                ><div class="flex items-center gap-2 font-medium">
                  <GitBranch class="size-4" />{{ r.name }}
                </div></TableCell
              >
              <TableCell>{{ store.systemName(r.systemId) }}</TableCell>
              <TableCell class="font-mono text-xs">{{ r.branch }}</TableCell>
              <TableCell
                ><StatusBadge
                  :status="
                    r.coverage === '完整'
                      ? '通过'
                      : r.coverage === '部分'
                        ? '待复核'
                        : r.coverage === '失败'
                          ? '失败'
                          : '待检查'
                  "
              /></TableCell>
              <TableCell class="text-xs tabular-nums">{{ r.lastScan }}</TableCell>
              <TableCell class="text-right"
                ><Button
                  size="sm"
                  variant="outline"
                  @click="
                    report({
                      ok: true,
                      message: `已登记 ${r.name} 模拟扫描请求；原型不连接真实仓库`,
                    })
                  "
                  >模拟重新扫描</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <p class="p-4 text-xs text-muted-foreground">
          仓库、分支与授权配置为合成示例；连接测试与同步均为模拟，不访问真实 Git 服务。
        </p>
      </div>

      <!-- 提交追溯 -->
      <div v-else-if="section === 'commits'" class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>Commit</TableHead><TableHead>提交说明</TableHead
              ><TableHead>仓库</TableHead><TableHead>归属任务 / 需求</TableHead
              ><TableHead>基线</TableHead><TableHead>时间</TableHead><TableHead>审查状态</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow v-for="c in allCommits" :key="`${c.reqId}-${c.id}`">
              <TableCell class="font-mono text-xs">{{ c.id }}</TableCell>
              <TableCell class="text-sm">{{ c.message }}</TableCell>
              <TableCell class="text-xs">{{ c.repo }}</TableCell>
              <TableCell class="text-xs"
                >{{ c.taskId }} /
                <RouterLink
                  :to="`/requirements/${c.reqId}?stage=dev`"
                  class="underline-offset-4 hover:underline"
                  >{{ c.reqId }}</RouterLink
                ></TableCell
              >
              <TableCell
                ><Badge variant="outline">{{ c.baseline }}</Badge></TableCell
              >
              <TableCell class="text-xs tabular-nums">{{ c.at }}</TableCell>
              <TableCell><StatusBadge :status="c.status" /></TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="outline" @click="report(store.runCodeScan(c.reqId))"
                  ><RefreshCw class="size-3" /> 重新审查当前基线</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState v-if="!allCommits.length" class="m-4" title="暂无提交记录" />
      </div>

      <!-- 审查任务 -->
      <div v-else-if="section === 'tasks'" class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>任务</TableHead><TableHead>层级</TableHead><TableHead>目标</TableHead
              ><TableHead>策略/规则版本</TableHead><TableHead>基线</TableHead
              ><TableHead>尝试</TableHead><TableHead>覆盖/状态</TableHead
              ><TableHead>问题数</TableHead><TableHead>时间</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow v-for="t in store.reviewTasks" :key="t.id">
              <TableCell class="font-mono text-xs">{{ t.id }}</TableCell>
              <TableCell
                ><Badge variant="outline">{{ t.layer }}</Badge></TableCell
              >
              <TableCell class="text-sm">{{ t.target }}</TableCell>
              <TableCell class="text-xs">{{ t.ruleVersion }}</TableCell>
              <TableCell class="font-mono text-xs">{{ t.baseline }}</TableCell>
              <TableCell class="text-center text-xs">第 {{ t.attempt }} 次</TableCell>
              <TableCell
                ><StatusBadge :status="t.status === '待执行' ? '待执行' : t.status"
              /></TableCell>
              <TableCell class="text-center text-xs">{{ t.issues }}</TableCell>
              <TableCell class="text-xs tabular-nums">{{ t.at }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <p class="p-4 text-xs text-muted-foreground">
          审查任务按 Commit、Task、Requirement、Version
          四层独立记录；失败或部分覆盖不视为已完成，补审会生成新尝试。
        </p>
      </div>

      <!-- 问题与复核 -->
      <div v-else-if="section === 'issues'" class="flex flex-col gap-4">
        <template v-if="selectedIssue">
          <div class="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" @click="closeIssue()">← 返回问题列表</Button>
            <span class="font-mono text-xs"
              >{{ selectedIssue.reqId }} / {{ selectedIssue.id }}</span
            >
            <span class="font-medium">{{ selectedIssue.title }}</span>
            <StatusBadge :status="selectedIssue.severity" /><StatusBadge
              :status="
                selectedIssue.status === 'open'
                  ? '阻断'
                  : selectedIssue.status === 'fixed'
                    ? '待复核'
                    : '通过'
              "
            />
          </div>
          <div class="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)_320px]">
            <!-- 左：文件结构 -->
            <Card>
              <CardHeader class="pb-2"
                ><CardTitle class="flex items-center gap-2 text-sm"
                  ><Code class="size-4" /> 文件结构</CardTitle
                ><CardDescription>仓库 demo-app-a · 分支 release/1.2</CardDescription></CardHeader
              >
              <CardContent class="flex flex-col gap-1 font-mono text-xs">
                <div
                  v-for="line in fileTree"
                  :key="line"
                  class="rounded px-1.5 py-1"
                  :class="line.includes('←') ? 'bg-accent font-semibold' : 'text-muted-foreground'"
                >
                  {{ line }}
                </div>
                <div class="mt-3 border-t pt-2 text-muted-foreground">
                  目标任务：{{ selectedIssue.taskId }}
                </div>
                <RouterLink
                  :to="`/planning?task=${selectedIssue.taskId}`"
                  class="underline-offset-4 hover:underline"
                  >打开任务源对象</RouterLink
                >
              </CardContent>
            </Card>
            <!-- 中：代码差异与证据 -->
            <Card>
              <CardHeader class="pb-2"
                ><CardTitle class="text-sm">代码差异与证据</CardTitle
                ><CardDescription
                  >{{ selectedIssue.file }}:{{ selectedIssue.line }} · Commit
                  {{ selectedIssue.commitId }}（合成代码，不执行）</CardDescription
                ></CardHeader
              >
              <CardContent class="flex flex-col gap-3">
                <ScrollArea
                  orientation="horizontal"
                  class="w-full rounded-md border font-mono text-xs"
                >
                  <div class="min-w-max">
                    <div
                      v-for="line in diffLines"
                      :key="`${line.no}-${line.text}`"
                      class="flex"
                      :class="
                        line.type === 'add'
                          ? 'bg-primary/10'
                          : line.type === 'del'
                            ? 'bg-destructive/10'
                            : ''
                      "
                    >
                      <span
                        class="w-10 shrink-0 select-none border-r px-2 text-right text-muted-foreground"
                        >{{ line.no }}</span
                      >
                      <span class="whitespace-pre px-2 py-0.5">{{ line.text }}</span>
                    </div>
                  </div>
                </ScrollArea>
                <div class="rounded-md border p-3 text-sm">
                  <div class="text-xs text-muted-foreground">问题描述</div>
                  {{ selectedIssue.description }}
                </div>
                <div class="rounded-md border border-dashed p-3 text-xs">
                  <div class="mb-1 flex items-center gap-2 font-medium text-foreground">
                    <Sparkles class="size-3.5" /> AI 复核候选（仅建议）
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    class="mb-2 h-7 text-xs"
                    @click="runAiReview(selectedIssue!.reqId)"
                    >生成 AI 复核候选</Button
                  >
                  <div v-if="latestAiForIssue">{{ latestAiForIssue.outputs[0]?.detail }}</div>
                  <div v-else class="text-muted-foreground">
                    尚未生成 AI 建议；AI 不代替人工复核与裁决。
                  </div>
                </div>
              </CardContent>
            </Card>
            <!-- 右：办理及裁决 -->
            <Card>
              <CardHeader class="pb-2"
                ><CardTitle class="text-sm">办理及裁决</CardTitle
                ><CardDescription
                  >当前模拟角色：{{ store.currentUser.name }} ·
                  {{ store.currentUser.roleLabel }}</CardDescription
                ></CardHeader
              >
              <CardContent class="flex flex-col gap-3 text-sm">
                <div class="rounded-md border p-2.5 text-xs">
                  <div class="font-medium">关联整改任务</div>
                  <div class="mt-1 text-muted-foreground">
                    {{ selectedIssue.taskId }} · 状态
                    {{
                      selectedIssue.status === 'open'
                        ? '待整改'
                        : selectedIssue.status === 'fixed'
                          ? '待独立复核'
                          : '已关闭'
                    }}
                  </div>
                </div>
                <div v-if="selectedIssue.status === 'open'">
                  <div class="mb-1 text-xs font-medium">提交整改与修复证据（开发工程师）</div>
                  <Textarea
                    v-model="fixReason"
                    rows="2"
                    class="text-xs"
                    placeholder="整改说明 + 修复证据（合成，例如：已改为抛出 ValidationException 并补单测）"
                  />
                  <Button
                    size="sm"
                    class="mt-2"
                    :disabled="!store.can('dev.fix')"
                    @click="submitFix"
                    >提交整改</Button
                  >
                  <div v-if="!store.can('dev.fix')" class="mt-1 text-xs text-muted-foreground">
                    切换为开发工程师（陈工）提交整改。
                  </div>
                </div>
                <div v-if="selectedIssue.status === 'fixed'">
                  <div class="mb-1 text-xs font-medium">
                    独立人工裁决（PM/QA/RM；提交整改人不可复核同一问题）
                  </div>
                  <Textarea
                    v-model="reviewComment"
                    rows="2"
                    class="text-xs"
                    placeholder="复核意见与理由"
                  />
                  <div class="mt-2 flex gap-2">
                    <Button
                      size="sm"
                      :disabled="!store.can('review.verify')"
                      @click="doVerify('verified')"
                      ><Check class="size-4" /> 独立复核通过</Button
                    >
                    <Button
                      size="sm"
                      variant="outline"
                      :disabled="!store.can('review.verify')"
                      @click="doVerify('reopen')"
                      ><X class="size-4" /> 退回整改</Button
                    >
                  </div>
                  <div
                    v-if="!store.can('review.verify')"
                    class="mt-1 text-xs text-muted-foreground"
                  >
                    当前角色不可裁决；需研发负责人/测试/版本负责人。
                  </div>
                </div>
                <div
                  v-if="selectedIssue.status === 'verified'"
                  class="rounded-md border p-2.5 text-xs"
                >
                  <div class="font-medium">已独立复核关闭</div>
                  <div class="text-muted-foreground">
                    同一问题不同目标存在性、历史及复发可追溯；新提交不会自动让旧问题关闭。
                  </div>
                </div>
                <div>
                  <div class="mb-1 text-xs font-medium">问题历史</div>
                  <div
                    v-for="(h, i) in selectedIssue.history"
                    :key="i"
                    class="border-l-2 pl-2 py-1 text-xs"
                  >
                    <span class="font-medium">{{ h.action }}</span> · {{ h.actor }} · {{ h.at }}
                    <div class="text-muted-foreground">{{ h.detail }}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </template>
        <template v-else>
          <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
            <div class="relative w-full sm:w-64">
              <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input
                v-model="issueSearch"
                placeholder="搜索问题编号、标题、需求"
                class="h-9 pl-8"
              />
            </div>
            <Select v-model="issueFilter"
              ><SelectTrigger class="h-9 w-[150px]"><SelectValue /></SelectTrigger
              ><SelectContent
                ><SelectItem value="all">全部问题</SelectItem
                ><SelectItem value="open">未关闭/待复核</SelectItem
                ><SelectItem value="verified">已关闭</SelectItem></SelectContent
              ></Select
            >
            <span class="ml-auto text-xs text-muted-foreground"
              >问题列表为实际发现结果，重复/复发需归并识别</span
            >
          </div>
          <div class="rounded-lg border">
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>需求 / 问题</TableHead><TableHead>问题</TableHead
                  ><TableHead>严重度</TableHead><TableHead>文件</TableHead
                  ><TableHead>任务 / Commit</TableHead><TableHead>状态</TableHead
                  ><TableHead class="text-right">操作</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="i in filteredIssues" :key="`${i.reqId}-${i.id}`">
                  <TableCell class="text-xs"
                    ><RouterLink
                      :to="`/requirements/${i.reqId}?stage=dev`"
                      class="font-medium underline-offset-4 hover:underline"
                      >{{ i.reqId }}</RouterLink
                    >
                    <div class="text-muted-foreground">{{ i.id }}</div></TableCell
                  >
                  <TableCell class="text-sm font-medium">{{ i.title }}</TableCell>
                  <TableCell><StatusBadge :status="i.severity" /></TableCell>
                  <TableCell class="font-mono text-xs">{{ i.file }}:{{ i.line }}</TableCell>
                  <TableCell class="text-xs">{{ i.taskId }} / {{ i.commitId }}</TableCell>
                  <TableCell
                    ><StatusBadge
                      :status="
                        i.status === 'open' ? '阻断' : i.status === 'fixed' ? '待复核' : '通过'
                      "
                  /></TableCell>
                  <TableCell class="text-right"
                    ><Button size="sm" variant="outline" @click="openIssue(i.reqId, i.id)"
                      >专业三栏</Button
                    ></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
            <EmptyState
              v-if="!filteredIssues.length"
              class="m-4"
              title="暂无 Review 问题"
              description="可在开发阶段关联提交后由审查任务发现问题。"
            />
          </div>
        </template>
      </div>

      <!-- 专业规则 -->
      <div v-else-if="section === 'rules'" class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>规则编号</TableHead><TableHead>名称</TableHead
              ><TableHead>适用范围</TableHead><TableHead>版本</TableHead
              ><TableHead>严重度</TableHead><TableHead>状态</TableHead><TableHead>说明</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow v-for="r in store.codeRules" :key="r.id">
              <TableCell class="font-mono text-xs">{{ r.id }}</TableCell>
              <TableCell class="font-medium">{{ r.name }}</TableCell>
              <TableCell class="text-xs">{{ r.scope }}</TableCell>
              <TableCell
                ><Badge variant="outline">{{ r.version }}</Badge></TableCell
              >
              <TableCell><StatusBadge :status="r.severity" /></TableCell>
              <TableCell><StatusBadge :status="r.status" /></TableCell>
              <TableCell class="max-w-[240px] text-xs text-muted-foreground">{{
                r.description
              }}</TableCell>
              <TableCell class="text-right">
                <div class="flex justify-end gap-1">
                  <Button
                    v-if="r.status !== '已发布'"
                    size="sm"
                    variant="outline"
                    :disabled="
                      !store.can('review.verify') &&
                      !store.can('retro.review') &&
                      !store.can('quality.rule.publish')
                    "
                    @click="report(store.publishCodeRule(r.id))"
                    >审核发布</Button
                  >
                  <Button
                    v-if="r.status === '已发布'"
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('quality.rule.publish')"
                    @click="report(store.disableCodeRule(r.id))"
                    >停用</Button
                  >
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <p class="p-4 text-xs text-muted-foreground">
          专业规则支持候选验证、独立批准、版本与停用；复盘产生的候选规则在批准发布前不产生强制约束。发布需研发负责人/质量或管理员。
        </p>
      </div>

      <!-- 趋势报告 -->
      <div v-else class="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            ><CardTitle class="text-sm">质量趋势（模拟统计）</CardTitle
            ><CardDescription
              >真实覆盖与治理趋势，管理分析复用同一数据；不足以正式绩效结论。</CardDescription
            ></CardHeader
          >
          <CardContent class="flex flex-col gap-3 text-sm">
            <div
              v-for="item in [
                { label: 'Commit 审查覆盖', value: 82 },
                { label: 'Task 审查覆盖', value: 64 },
                { label: 'Requirement 审查覆盖', value: 58 },
                { label: 'Version 审查覆盖', value: 0 },
                { label: '问题按期关闭率', value: 50 },
              ]"
              :key="item.label"
            >
              <div class="mb-1 flex justify-between text-xs">
                <span>{{ item.label }}</span><span class="tabular-nums text-muted-foreground"
                  >{{ item.value }}%</span
                >
              </div>
              <div class="h-2 rounded bg-muted">
                <div class="h-2 rounded bg-primary" :style="{ width: `${item.value}%` }" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader
            ><CardTitle class="text-sm">质量报告摘要</CardTitle
            ><CardDescription>来源时点：2026-12-20 09:00 快照（合成）</CardDescription></CardHeader
          >
          <CardContent class="flex flex-col gap-2 text-sm">
            <div class="rounded-md border p-3">
              <div class="font-medium">V1.2.0 版本级 Review 尚未执行</div>
              <div class="text-xs text-muted-foreground">
                当前基线未形成；范围锁定前不能视为已覆盖。
              </div>
            </div>
            <div class="rounded-md border p-3">
              <div class="font-medium">REQ-2026-003 存在 1 条严重问题</div>
              <div class="text-xs text-muted-foreground">
                Q-01 校验链异常被吞，阻断提测；整改需独立复核。
              </div>
            </div>
            <div class="rounded-md border p-3">
              <div class="font-medium">AI 建议采纳情况</div>
              <div class="text-xs text-muted-foreground">
                AI 复核候选仅建议，采纳不代替独立人工裁决。
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              class="self-start"
              @click="router.push('/analytics')"
              >前往管理分析 <ExternalLink class="size-3"
            /></Button>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>
