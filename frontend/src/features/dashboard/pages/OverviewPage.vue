<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Activity, AlertTriangle, Bug, Check, Rocket, Sparkles, Users } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import { STAGES } from '@/types/workspace'

const router = useRouter()
const store = useWorkspaceData()

const template = computed({
  get: () => (store.space === 'system' ? 'system' : store.space),
  set: (val) =>
    store.setSpace(
      val === 'system' ? 'system' : (val as 'personal' | 'team' | 'all'),
      val === 'system' ? store.systemFocus || 'sys-a' : undefined,
    ),
})

const blockingGates = computed(() =>
  store.gates.filter((g) => g.status === '阻断' || g.status === '失效'),
)
const conflicts = computed(() =>
  store.users
    .map((u) => ({ user: u, cap: store.capacity(u.id) }))
    .filter((x) => x.cap.conflict > 0),
)
const myTasks = computed(() =>
  store.tasks.filter((t) => t.ownerId === store.actorId || t.collaborators.includes(store.actorId)),
)
const pendingApprovals = computed(() => store.approvals.filter((a) => a.status === 'pending'))
const unconfirmedQuestions = computed(() =>
  store.requirements.flatMap((r) =>
    (r.analysis?.questions ?? [])
      .filter((q) => q.status !== 'confirmed')
      .map((q) => ({ req: r, q })),
  ),
)
const openIssues = computed(() =>
  store.requirements.flatMap((r) =>
    (r.dev?.issues ?? []).filter((i) => i.status !== 'verified').map((i) => ({ req: r, issue: i })),
  ),
)
const nextVersion = computed(
  () => store.versions.slice().sort((a, b) => a.window.localeCompare(b.window))[0],
)
const systemReqs = computed(() =>
  store.requirements.filter((r) => r.systemId === store.systemFocus),
)
const systemVersions = computed(() =>
  store.versions.filter((v) => v.systemId === store.systemFocus),
)
const systemStageDist = computed(() =>
  STAGES.map((s) => ({
    key: s.key,
    label: s.label,
    count: systemReqs.value.filter((r) => r.currentStage === s.key).length,
  })).filter((x) => x.count > 0),
)
const systemBlockingGates = computed(() =>
  store.gates.filter(
    (g) =>
      (g.status === '阻断' || g.status === '失效' || g.status === '待复核') &&
      ((g.objectType === 'requirement' && systemReqs.value.some((r) => r.id === g.objectId)) ||
        (g.objectType === 'version' && systemVersions.value.some((v) => v.id === g.objectId))),
  ),
)
const systemProblems = computed(() =>
  store.problems.filter((p) =>
    p.incidentIds.some((iid) =>
      store.incidents.some((i) => i.id === iid && i.systemId === store.systemFocus),
    ),
  ),
)

const todaySummary = ref('')
function genSummary() {
  todaySummary.value = `截至 2026-12-20：${store.requirements.length} 项需求在途，其中 ${blockingGates.value.length} 项门禁阻断/失效；V1.2.0 距窗口 2026-12-25 仍未就绪（${store.versionBlockers(nextVersion.value).length} 项阻断）；陈工本周容量已满，新增 8h 任务将产生冲突；INC-001 已恢复但根因 PRB-001 待确认。建议优先处理阻断疑问、Review 整改与版本定版。AI 摘要仅基于当前展示事实，不替代源门禁。`
  store.log('生成今日摘要（模拟 AI）', '基于概览展示事实生成，未改变业务状态')
}
function adoptSummary() {
  if (!todaySummary.value) {
    report({ ok: false, message: '请先生成今日摘要' })
    return
  }
  store.managementFocus.unshift({
    id: `MF-${Date.now().toString().slice(-4)}`,
    title: 'AI 今日摘要：优先处理阻断疑问、Review 整改与 V1.2.0 定版',
    source: '概览 AI 摘要',
    ownerId: store.actorId,
    status: '跟踪中',
  })
  store.log('采纳 AI 摘要到管理关注', '仅生成关注项，源操作需在需求/版本/资源中办理')
  report({ ok: true, message: '已加入管理关注；需在源对象办理实际操作' })
}
function focusRoute(source: string) {
  if (source.includes('版本')) return `/versions/${nextVersion.value?.id ?? ''}`
  if (source.includes('需求')) return '/requirements'
  return '/quality'
}
function loadPct(u: (typeof store.users)[number]) {
  const cap = store.capacity(u.id)
  const avail = cap.standard - cap.unavailable - cap.reserve
  return Math.min(100, Math.round((cap.allocated / Math.max(1, avail)) * 100))
}
const systemsCompare = computed(() =>
  store.systems.map((s) => ({
    system: s,
    reqs: store.requirements.filter((r) => r.systemId === s.id),
    versions: store.versions.filter((v) => v.systemId === s.id),
    blockers: store.gates.filter(
      (g) =>
        g.objectType === 'version' &&
        store.versions.some((v) => v.id === g.objectId && v.systemId === s.id) &&
        g.status === '阻断',
    ).length,
  })),
)
const sharedPeople = computed(() => store.users.filter((u) => u.systems.length > 1))
const allTasks = computed(() => store.tasks)
</script>

<template>
  <div>
    <PageHeader
      title="概览 · 工作台"
      description="按当前空间与模拟职责匹配工作台模板；所有数字附授权范围、来源与更新时间，点击下钻真实对象。"
    >
      <template #actions>
        <Tabs v-model="template">
          <TabsList class="flex h-auto flex-wrap"
            ><TabsTrigger value="personal">个人</TabsTrigger
            ><TabsTrigger value="team">团队</TabsTrigger
            ><TabsTrigger value="system">系统负责人</TabsTrigger
            ><TabsTrigger value="all">多系统综合</TabsTrigger></TabsList
          >
        </Tabs>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card class="cursor-pointer" @click="router.push('/requirements')"
          ><CardHeader class="pb-2"
            ><CardDescription>在途需求</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{
              store.requirements.length
            }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >来源：需求管理 · 研发一组 · 更新
            {{ store.requirements[0]?.rev ? '2026-12-20' : '—' }}</CardContent
          ></Card
        >
        <Card class="cursor-pointer" @click="router.push('/quality')"
          ><CardHeader class="pb-2"
            ><CardDescription>门禁阻断 / 失效</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{
              blockingGates.length
            }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >来源：质量中心 · 必要项不可豁免</CardContent
          ></Card
        >
        <Card class="cursor-pointer" @click="router.push('/resources')"
          ><CardHeader class="pb-2"
            ><CardDescription>资源容量缺口</CardDescription
            ><CardTitle
              class="text-2xl tabular-nums"
              :class="conflicts.length ? 'text-destructive' : ''"
              >{{ conflicts.reduce((s, c) => s + c.cap.conflict, 0) }}h</CardTitle
            ></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >来源：资源调度 · 2026-12-21 周</CardContent
          ></Card
        >
        <Card
          class="cursor-pointer"
          @click="router.push(nextVersion ? `/versions/${nextVersion.id}` : '/versions')"
          ><CardHeader class="pb-2"
            ><CardDescription>最近投产窗口</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{
              nextVersion?.window.slice(5) ?? '—'
            }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >{{ nextVersion?.id }} ·
            {{
              store.versionReady(nextVersion!)
                ? '已就绪'
                : `未就绪（${store.versionBlockers(nextVersion!).length} 项阻断）`
            }}</CardContent
          ></Card
        >
      </div>

      <!-- AI 今日摘要 -->
      <Card>
        <CardHeader class="pb-2">
          <div class="flex flex-wrap items-center gap-2">
            <CardTitle class="flex items-center gap-2 text-sm"
              ><Sparkles class="size-4" /> AI 今日摘要（模拟）</CardTitle
            ><Badge variant="outline">授权范围：当前展示事实</Badge
            ><Badge variant="secondary">缺证提示：未包含未授权对象</Badge>
          </div>
          <CardDescription
            >基于当前展示事实生成今日摘要、影响、责任与候选行动；采纳只进入管理关注，实际源操作另办理。</CardDescription
          >
        </CardHeader>
        <CardContent class="flex flex-col gap-2 text-sm">
          <div class="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" @click="genSummary"
              ><Sparkles class="size-4" /> 生成今日摘要</Button
            ><Button size="sm" :disabled="!todaySummary" @click="adoptSummary"
              ><Check class="size-4" /> 采纳到管理关注</Button
            >
          </div>
          <div
            v-if="todaySummary"
            class="rounded-md border bg-muted/30 p-3 text-xs leading-relaxed"
          >
            {{ todaySummary }}
          </div>
          <div v-else class="text-xs text-muted-foreground">
            尚未生成摘要。AI 结论不代表正式门禁或绩效结论。
          </div>
        </CardContent>
      </Card>

      <!-- 个人工作台 -->
      <template v-if="template === 'personal'">
        <div class="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">今日行动</CardTitle
              ><CardDescription
                >{{ store.currentUser.name }} · {{ store.currentUser.roleLabel }} ·
                点击进入当前业务状态办理</CardDescription
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="item in unconfirmedQuestions"
                :key="`${item.req.id}-${item.q.id}`"
                class="flex flex-col gap-1 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push(`/requirements/${item.req.id}?stage=analysis`)"
              >
                <div class="flex items-center gap-2">
                  <Badge :variant="item.q.blocking ? 'destructive' : 'outline'">{{
                    item.q.blocking ? '阻断疑问' : '疑问'
                  }}</Badge><span class="font-medium">{{ item.req.id }} · {{ item.q.id }}</span
                  ><StatusBadge
                    class="ml-auto"
                    :status="item.q.status === 'pending' ? '待答复' : '待确认'"
                  />
                </div>
                <div class="text-xs text-muted-foreground">{{ item.q.text }}</div>
              </button>
              <button
                v-for="item in openIssues"
                :key="`${item.req.id}-${item.issue.id}`"
                class="flex flex-col gap-1 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push(`/requirements/${item.req.id}?stage=dev`)"
              >
                <div class="flex items-center gap-2">
                  <Badge variant="destructive"
                    >Review {{ item.issue.status === 'open' ? '待整改' : '待复核' }}</Badge
                  ><span class="font-medium">{{ item.req.id }} · {{ item.issue.id }}</span>
                </div>
                <div class="text-xs text-muted-foreground">{{ item.issue.title }}</div>
              </button>
              <div
                v-if="!unconfirmedQuestions.length && !openIssues.length"
                class="text-xs text-muted-foreground"
              >
                当前没有待办；可在概览查看历史或切换模拟角色。
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">我的任务（{{ myTasks.length }}）</CardTitle
              ><CardDescription
                >来源：综合研发计划，登记投入同步资源调度</CardDescription
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="t in myTasks"
                :key="t.id"
                class="flex flex-col gap-1 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/planning', query: { task: t.id } })"
              >
                <div class="flex items-center gap-2">
                  <span class="font-mono text-xs">{{ t.id }}</span><span class="font-medium">{{
                    t.title
                  }}</span
                  ><StatusBadge class="ml-auto" :status="t.status" />
                </div>
                <div class="text-xs text-muted-foreground">
                  {{ t.requirementId }} · 预计 {{ t.estimateH }}h / 实际 {{ t.actualH }}h ·
                  {{ t.start }} ~ {{ t.end }}
                </div>
                <Progress :model-value="t.progress" class="h-1.5" />
              </button>
              <div v-if="!myTasks.length" class="text-xs text-muted-foreground">
                当前没有直接分配给我的任务
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">待评审 / 待审批</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <div v-for="ap in pendingApprovals" :key="ap.id" class="rounded-md border p-2.5">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium">{{ ap.title }}</span><Badge variant="outline"
                    >需 {{ ap.requiredRole }}</Badge
                  >
                </div>
                <div class="mt-1 text-xs text-muted-foreground">{{ ap.detail }}</div>
                <Button
                  size="sm"
                  variant="outline"
                  class="mt-2 h-7 text-xs"
                  @click="
                    router.push(
                      ap.objectType === 'version'
                        ? `/versions/${ap.objectId}`
                        : ap.objectType === 'maintenance'
                          ? `/production/maintenance?focus=${ap.objectId}`
                          : `/requirements/${ap.objectId}`,
                    )
                  "
                  >前往源对象办理</Button
                >
              </div>
              <div v-if="!pendingApprovals.length" class="text-xs text-muted-foreground">
                暂无待审批事项
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm"
                >AI 工作记录（{{ store.aiTasks.length }}）</CardTitle
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <div
                v-for="t in store.aiTasks.slice(0, 5)"
                :key="t.id"
                class="flex flex-col gap-1 rounded-md border p-2.5"
              >
                <div class="flex items-center gap-2">
                  <span class="font-mono text-xs">{{ t.id }}</span><span class="font-medium">{{
                    t.title
                  }}</span
                  ><StatusBadge
                    class="ml-auto"
                    :status="
                      t.status === 'completed'
                        ? t.decision === 'pending'
                          ? '待确认'
                          : t.decision === 'adopted'
                            ? '已采纳'
                            : t.decision === 'partial'
                              ? '部分采纳'
                              : t.decision === 'rejected'
                                ? '已驳回'
                                : '已过期'
                        : t.status === 'failed'
                          ? '失败'
                          : '已取消'
                    "
                  />
                </div>
                <div class="text-xs text-muted-foreground">
                  对象 {{ t.targetId }} · 输入 {{ t.inputVersion }} · {{ t.actorName }} ·
                  {{ t.createdAt }}
                </div>
              </div>
              <Button
                size="sm"
                variant="outline"
                class="self-start"
                @click="router.push('/requirements/REQ-2026-001?tab=ai')"
                >打开 AI 工作区</Button
              >
            </CardContent>
          </Card>
        </div>
      </template>

      <!-- 团队工作台 -->
      <template v-else-if="template === 'team'">
        <div class="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">团队容量热力（2026-12-21 周）</CardTitle
              ><CardDescription
                >点击人员进入资源调度；共享人员容量去重统计</CardDescription
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-3 text-sm">
              <div
                v-for="u in store.users.filter((u) => ['DEV', 'QA', 'RM', 'OPS'].includes(u.role))"
                :key="u.id"
                class="cursor-pointer"
                @click="router.push('/resources')"
              >
                <div class="mb-1 flex items-center justify-between text-xs">
                  <span class="font-medium"
                    >{{ u.name }}
                    <span class="text-muted-foreground">· {{ u.roleLabel }}</span></span
                  ><span
                    :class="
                      store.capacity(u.id).remaining < 0
                        ? 'text-destructive font-semibold'
                        : 'text-muted-foreground'
                    "
                    >已分配 {{ store.capacity(u.id).allocated }}h / 可用
                    {{
                      store.capacity(u.id).standard -
                      store.capacity(u.id).unavailable -
                      store.capacity(u.id).reserve
                    }}h · 剩余 {{ store.capacity(u.id).remaining }}h</span
                  >
                </div>
                <Progress :model-value="loadPct(u)" class="h-2" />
              </div>
              <Button
                size="sm"
                variant="outline"
                class="self-start"
                @click="router.push('/resources')"
                ><Users class="size-4" /> 打开资源调度</Button
              >
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">资源调整待办与任务依赖</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <div
                v-for="a in pendingApprovals.filter((x) =>
                  (x.onApprove ?? '').startsWith('reassign:'),
                )"
                :key="a.id"
                class="rounded-md border p-2.5"
              >
                <div class="font-medium">{{ a.title }}</div>
                <div class="text-xs text-muted-foreground">{{ a.detail }}</div>
              </div>
              <div
                v-for="t in allTasks.filter((t) => t.deps.length)"
                :key="t.id"
                class="rounded-md border p-2.5 text-xs"
              >
                <span class="font-mono">{{ t.id }}</span> {{ t.title }} 依赖
                {{ t.deps.map((d) => store.tasks.find((x) => x.id === d)?.title ?? d).join('、') }}
                <StatusBadge :status="t.status" />
              </div>
              <div
                v-if="
                  !pendingApprovals.some((x) => (x.onApprove ?? '').startsWith('reassign:')) &&
                  !allTasks.some((t) => t.deps.length)
                "
                class="text-xs text-muted-foreground"
              >
                暂无资源调整待办
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">人员安排与能力地图</CardTitle
              ><CardDescription>同一成员集合，档案与能力矩阵不重复记录</CardDescription></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="u in store.users"
                :key="u.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/team', query: { focus: u.id } })"
              >
                <span class="font-medium">{{ u.name }}</span><span
                  class="text-xs text-muted-foreground"
                  >{{ u.roleLabel }}</span
                ><Badge variant="secondary">{{
                  u.growth ? `培养：${u.growth}` : '稳定在岗'
                }}</Badge>
                <div class="ml-auto flex flex-wrap gap-1">
                  <Badge v-for="s in u.skills.slice(0, 2)" :key="s" variant="outline">{{
                    s
                  }}</Badge>
                </div>
              </button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">主备与培养待办</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <div
                v-for="u in store.users.filter((u) => u.growth || u.backupOf)"
                :key="u.id"
                class="rounded-md border p-2.5 text-xs"
              >
                <span class="font-medium text-foreground">{{ u.name }}</span> · 主备
                {{ u.backupOf ? store.userName(u.backupOf) : '未指定' }} · 培养目标
                {{ u.growth || '无' }} · 阶段总结待更新
              </div>
              <div class="text-xs text-muted-foreground">
                角色与授权与能力等级独立，培训不自动授权。
              </div>
            </CardContent>
          </Card>
        </div>
      </template>

      <!-- 系统负责人工作台 -->
      <template v-else-if="template === 'system'">
        <div class="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm"
                >{{ store.systemName(store.systemFocus) }} · 需求阶段分布</CardTitle
              ><CardDescription>来源：需求管理；仅统计当前授权系统</CardDescription></CardHeader
            >
            <CardContent class="flex flex-wrap gap-2 text-sm">
              <button
                v-for="s in systemStageDist"
                :key="s.key"
                class="rounded-md border px-3 py-2 hover:bg-accent"
                @click="
                  router.push({
                    path: '/requirements',
                    query: { stage: s.key, system: store.systemFocus },
                  })
                "
              >
                <div class="text-xs text-muted-foreground">{{ s.label }}</div>
                <div class="text-lg font-semibold tabular-nums">{{ s.count }}</div>
              </button>
              <div v-if="!systemStageDist.length" class="text-xs text-muted-foreground">
                当前系统暂无需求
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">版本临期与就绪</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="v in systemVersions"
                :key="v.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push(`/versions/${v.id}`)"
              >
                <Rocket class="size-4" /><span class="font-medium">{{ v.id }}</span
                ><span class="text-xs tabular-nums text-muted-foreground">{{ v.window }}</span>
                <StatusBadge
                  class="ml-auto"
                  :status="store.versionReady(v) ? '已就绪' : '未就绪'"
                />
                <div class="w-full text-xs text-destructive">
                  {{ store.versionBlockers(v).join('；') }}
                </div>
              </button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">实际阻塞、质量与容量</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="g in systemBlockingGates"
                :key="g.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/quality', query: { gate: g.id } })"
              >
                <AlertTriangle class="size-4 text-destructive" /><span class="font-medium">{{
                  g.objectId
                }}</span
                ><span class="text-xs">{{ g.rule }}</span
                ><StatusBadge class="ml-auto" :status="g.status" />
              </button>
              <button
                v-for="c in conflicts"
                :key="c.user.id"
                class="rounded-md border p-2.5 text-left text-xs text-destructive hover:bg-accent"
                @click="router.push('/resources')"
              >
                {{ c.user.name }} 容量缺口 {{ c.cap.conflict }}h（来源：资源调度）
              </button>
              <div
                v-if="!systemBlockingGates.length && !conflicts.length"
                class="text-xs text-muted-foreground"
              >
                当前系统范围无阻断
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">生产事件与管理关注</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="i in store.incidents.filter((x) => x.systemId === store.systemFocus)"
                :key="i.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/production/incidents', query: { focus: i.id } })"
              >
                <Activity class="size-4" /><span class="font-medium">{{ i.id }}</span
                ><span class="text-xs text-muted-foreground">{{ i.title }}</span
                ><StatusBadge class="ml-auto" :status="i.status" />
              </button>
              <button
                v-for="p in systemProblems"
                :key="p.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/production/problems', query: { focus: p.id } })"
              >
                <Bug class="size-4" /><span class="font-medium">{{ p.id }}</span
                ><span class="text-xs text-muted-foreground">{{ p.title }}</span
                ><StatusBadge
                  class="ml-auto"
                  :status="p.rootCauseStatus === '根因已确认' ? '根因已确认' : '假设待确认'"
                />
              </button>
              <div
                v-for="f in store.managementFocus"
                :key="f.id"
                class="rounded-md border p-2.5 text-xs"
              >
                <div class="flex items-center gap-2">
                  <span class="font-medium text-foreground">{{ f.title }}</span><StatusBadge
                    class="ml-auto"
                    :status="f.status === '跟踪中' ? '进行中' : '待答复'"
                  />
                </div>
                <div class="mt-1 text-muted-foreground">
                  来源 {{ f.source }} · 责任 {{ store.userName(f.ownerId) }}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  class="mt-1 h-7 text-xs"
                  @click="router.push(focusRoute(f.source))"
                  >下钻源对象</Button
                >
              </div>
            </CardContent>
          </Card>
        </div>
      </template>

      <!-- 多系统综合 -->
      <template v-else>
        <div class="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">授权系统对比</CardTitle
              ><CardDescription>按授权范围聚合，汇总不扩展明细权限</CardDescription></CardHeader
            >
            <CardContent class="grid gap-3 sm:grid-cols-2 text-sm">
              <div v-for="s in systemsCompare" :key="s.system.id" class="rounded-md border p-3">
                <div class="font-medium">{{ s.system.name }}</div>
                <div class="text-xs text-muted-foreground">
                  {{ s.system.code }} · 负责人 {{ store.userName(s.system.ownerId) }}
                </div>
                <div class="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
                  <div class="rounded bg-muted/50 p-1.5">
                    <div class="tabular-nums font-semibold text-sm">{{ s.reqs.length }}</div>
                    需求
                  </div>
                  <div class="rounded bg-muted/50 p-1.5">
                    <div class="tabular-nums font-semibold text-sm">{{ s.versions.length }}</div>
                    版本
                  </div>
                  <div class="rounded bg-muted/50 p-1.5">
                    <div class="tabular-nums font-semibold text-sm">{{ s.blockers }}</div>
                    版本阻断
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">共享人员容量去重</CardTitle
              ><CardDescription>共享人员跨系统只计一次容量</CardDescription></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <div
                v-for="u in sharedPeople"
                :key="u.id"
                class="flex flex-wrap items-center gap-2 rounded-md border p-2.5"
              >
                <span class="font-medium">{{ u.name }}</span><Badge variant="secondary">{{
                  u.roleLabel
                }}</Badge
                ><span class="text-xs text-muted-foreground">{{
                  u.systems.map((s) => store.systemName(s)).join(' / ')
                }}</span
                ><span class="ml-auto text-xs"
                  >占用 {{ store.capacity(u.id).allocated }}h · 剩余
                  {{ store.capacity(u.id).remaining }}h</span
                >
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">版本窗口冲突与风险协调</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <div class="rounded-md border p-2.5 text-xs">
                <div class="font-medium text-foreground">
                  V1.2.0（12-25）与 V1.3.0（01-08）窗口不重叠，但陈工需同时支撑 REQ-2026-003 联调与
                  REQ-2026-002 整改
                </div>
                <div class="text-muted-foreground">
                  共享人员容量已在资源调度去重并触发 8h 冲突演示入口。
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  class="mt-2 h-7 text-xs"
                  @click="router.push('/resources')"
                  >发起协调（资源调度）</Button
                >
              </div>
              <div class="rounded-md border p-2.5 text-xs">
                <div class="font-medium text-foreground">
                  跨系统依赖：REQ-2026-003 的校验结果接口由应用系统 A 提供，应用系统 B 消费（合成）
                </div>
                <div class="text-muted-foreground">责任方：研发一组；阻断级别：计划阶段确认。</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">多系统管理关注</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <div
                v-for="f in store.managementFocus"
                :key="f.id"
                class="rounded-md border p-2.5 text-xs"
              >
                <div class="flex items-center gap-2">
                  <span class="font-medium text-foreground">{{ f.title }}</span><Badge
                    variant="outline"
                    class="ml-auto"
                    >{{ f.status }}</Badge
                  >
                </div>
                <div class="mt-1 text-muted-foreground">
                  {{ f.source }} · {{ store.userName(f.ownerId) }}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </template>
      <p class="text-xs text-muted-foreground">
        工作台展示授权范围内当前事实与模拟 AI 摘要；统计口径、时点与完整来源以管理分析为准。
      </p>
    </div>
  </div>
</template>
