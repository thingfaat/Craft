<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  Bell,
  Check,
  ClipboardCheck,
  Inbox,
  Moon,
  Search,
  Sparkles,
  Sun,
} from '@lucide/vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Textarea } from '@/components/ui/textarea'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { useUiStore } from '@/stores/ui'
import { report } from '@/utils/feedback'
import { hasUnsaved, openGuardPrompt } from '@/composables/unsavedGuard'
import type { GlobalSearchResult } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const ui = useUiStore()

const spaceValue = computed(() => {
  if (store.space === 'system') return store.systemFocus
  return store.space
})
function onSpaceChange(v: unknown) {
  const val = String(v)
  const apply = () => {
    if (val === 'sys-a' || val === 'sys-b') store.setSpace('system', val)
    else store.setSpace(val as 'personal' | 'team' | 'all')
  }
  if (hasUnsaved()) openGuardPrompt({ action: apply })
  else apply()
}

const crumbs = computed(() => {
  const map: Record<string, string> = {
    requirements: '需求管理',
    versions: '版本管理',
    calendar: '投产日历',
    team: '团队成员',
    planning: '综合研发计划',
    resources: '资源调度',
    quality: '质量中心',
    'code-review': '代码审查',
    production: '生产治理',
    incidents: '生产事件',
    problems: '生产问题',
    maintenance: '生产维护',
    retro: '复盘与改进',
    analytics: '管理分析',
    reports: '管理报告',
    settings: '系统设置',
    collaboration: '全局协作',
    todos: '统一待办',
    approvals: '审批中心',
    notifications: '消息通知',
    ai: 'AI 工作记录',
  }
  const parts = route.path.split('/').filter(Boolean)
  const out: { label: string; to?: string }[] = []
  if (!parts.length) return [{ label: '概览', to: '/' }]
  out.push({ label: '概览', to: '/' })
  const root = parts[0]
  out.push({ label: map[root] ?? root, to: root === 'settings' ? undefined : `/${root}` })
  if (parts[1]) {
    if (root === 'requirements' || root === 'versions') {
      out.push({ label: route.params.id ? String(route.params.id) : '详情' })
    } else if (root === 'production') {
      out.push({ label: map[parts[1]] ?? parts[1] })
    } else if (root === 'settings') {
      out.push({ label: settingLabel(parts[1]) })
    } else {
      out.push({ label: map[parts[1]] ?? parts[1] })
    }
  } else if (root === 'production' || root === 'settings') {
    // no second segment
  }
  return out
})

const settingLabels: Record<string, string> = {
  org: '组织与系统',
  permission: '权限管理',
  workflow: '流程与审批',
  'quality-rules': '质量规则',
  'base-config': '基础配置',
  'ai-knowledge': 'AI 与知识配置',
  'docs-data': '文档与数据',
  'stats-notify': '统计与通知配置',
  integrations: '外部集成',
  'audit-ops': '审计与运行管理',
}
function settingLabel(key?: string) {
  return settingLabels[key ?? 'org'] ?? '组织与系统'
}

const isDetail = computed(() => Boolean(route.params.id))

// ---------- global search ----------
const keyword = ref('')
const searchResults = computed<GlobalSearchResult[]>(() => {
  const kw = keyword.value.trim().toLowerCase()
  const all: GlobalSearchResult[] = []
  for (const r of store.requirements)
    all.push({
      type: '需求',
      id: r.id,
      title: r.title,
      subtitle: `${store.systemName(r.systemId)} · ${store.stageLabel(r.currentStage)} · ${r.delivery}`,
      route: `/requirements/${r.id}`,
    })
  for (const v of store.versions)
    all.push({
      type: '版本',
      id: v.id,
      title: `${v.name} ${v.window}`,
      subtitle: `${store.systemName(v.systemId)} · ${v.method}窗口`,
      route: `/versions/${v.id}`,
    })
  for (const t of store.tasks)
    all.push({
      type: '任务',
      id: t.id,
      title: t.title,
      subtitle: `${t.requirementId} · ${store.userName(t.ownerId)} · ${t.estimateH}h`,
      route: `/planning?task=${t.id}`,
    })
  for (const u of store.users)
    all.push({
      type: '人员',
      id: u.id,
      title: `${u.name} · ${u.roleLabel}`,
      subtitle: u.skills.join(' / '),
      route: `/team?focus=${u.id}`,
    })
  for (const g of store.gates)
    all.push({
      type: '质量',
      id: g.id,
      title: g.rule,
      subtitle: `${g.objectId} · ${g.status}`,
      route: `/quality?gate=${g.id}`,
    })
  for (const i of store.incidents)
    all.push({
      type: '生产事件',
      id: i.id,
      title: i.title,
      subtitle: i.status,
      route: `/production/incidents?focus=${i.id}`,
    })
  for (const p of store.problems)
    all.push({
      type: '生产问题',
      id: p.id,
      title: p.title,
      subtitle: p.rootCauseStatus,
      route: `/production/problems?focus=${p.id}`,
    })
  for (const m of store.maintenances)
    all.push({
      type: '生产维护',
      id: m.id,
      title: m.title,
      subtitle: `${m.scriptVersion} · ${m.authStatus}`,
      route: `/production/maintenance?focus=${m.id}`,
    })
  for (const r of store.codeRepos)
    all.push({
      type: '代码资产',
      id: r.id,
      title: r.name,
      subtitle: `${store.systemName(r.systemId)} · 覆盖 ${r.coverage}`,
      route: `/code-review?section=assets&repo=${r.id}`,
    })
  for (const r of store.reports)
    all.push({
      type: '报告',
      id: r.id,
      title: r.title,
      subtitle: `${r.template} · ${r.status}`,
      route: `/reports?focus=${r.id}`,
    })
  if (!kw) return all.slice(0, 12)
  return all
    .filter((x) => `${x.id} ${x.title} ${x.subtitle} ${x.type}`.toLowerCase().includes(kw))
    .slice(0, 30)
})
function openResult(r: GlobalSearchResult) {
  ui.searchOpen = false
  keyword.value = ''
  router.push(r.route)
}
function onKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    ui.searchOpen = !ui.searchOpen
  }
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

// ---------- todos ----------
interface TodoItem {
  id: string
  title: string
  meta: string
  role?: string
  route: string
  kind: string
}
const todos = computed<TodoItem[]>(() => {
  const list: TodoItem[] = []
  for (const ap of store.approvals.filter((a) => a.status === 'pending')) {
    list.push({
      id: ap.id,
      title: `待审批：${ap.title}`,
      meta: `${ap.objectLabel} · 需要 ${ap.requiredRole} · 申请人 ${ap.requestedBy}`,
      route:
        ap.objectType === 'version'
          ? `/versions/${ap.objectId}`
          : ap.objectType === 'maintenance'
            ? `/production/maintenance?focus=${ap.objectId}`
            : ap.objectType === 'requirement'
              ? `/requirements/${ap.objectId}?stage=analysis`
              : '/planning',
      kind: '审批',
    })
  }
  for (const r of store.requirements) {
    if (r.currentStage === 'analysis' && r.analysis) {
      for (const q of r.analysis.questions.filter((x) => x.status !== 'confirmed')) {
        list.push({
          id: `${r.id}-${q.id}`,
          title: `疑问 ${q.id}：${q.text}`,
          meta: `${r.id} · ${q.status === 'pending' ? `待业务答复（${store.userName(q.answererId)}）` : '已答复待需求责任人确认'}${q.blocking ? ' · 阻断' : ''}`,
          route: `/requirements/${r.id}?stage=analysis&q=${q.id}`,
          kind: q.status === 'pending' ? '答复' : '确认',
        })
      }
    }
    for (const i of r.dev?.issues.filter((x) => x.status !== 'verified') ?? []) {
      list.push({
        id: `${r.id}-${i.id}`,
        title: `Review 问题 ${i.id}：${i.title}`,
        meta: `${r.id} · ${i.status === 'open' ? '待整改' : '待独立复核'} · ${i.severity}`,
        route: `/requirements/${r.id}?stage=dev&issue=${i.id}`,
        kind: i.status === 'open' ? '整改' : '复核',
      })
    }
  }
  for (const m of store.maintenances) {
    if (
      m.scriptVersion &&
      (!m.reviewValid || m.authStatus !== '已授权' || m.execution.status === '未执行')
    ) {
      list.push({
        id: m.id,
        title: `${m.id}：${m.title}`,
        meta: `${m.scriptVersion} · 复核${m.reviewValid ? '有效' : '失效'} · 授权${m.authStatus} · 执行${m.execution.status}`,
        route: `/production/maintenance?focus=${m.id}`,
        kind: '维护',
      })
    }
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
      })
  }
  return list
})

// ---------- approvals ----------
const commentMap = ref<Record<string, string>>({})
function approve(id: string) {
  const res = store.approveApproval(id, commentMap.value[id] || '同意（模拟审批）')
  report(res)
}
function reject(id: string) {
  const res = store.rejectApproval(id, commentMap.value[id] || '')
  report(res)
}

// ---------- notifications ----------
function openNotification(n: { objectType?: string; objectId?: string; id: string }) {
  store.toggleNotificationRead(n.id)
  if (n.objectType === 'requirement' && n.objectId) router.push(`/requirements/${n.objectId}`)
  else if (n.objectType === 'version' && n.objectId) router.push(`/versions/${n.objectId}`)
  else if (n.objectType === 'maintenance' && n.objectId)
    router.push(`/production/maintenance?focus=${n.objectId}`)
  else if (n.objectType === 'task' && n.objectId) router.push('/resources')
  ui.notificationsOpen = false
}

// ---------- global AI ----------
const aiTargetType = ref<'requirement' | 'version' | 'production'>('requirement')
const aiTargetId = ref('REQ-2026-001')
const aiType = ref<'question-detect' | 'version-readiness' | 'retro'>('question-detect')
const aiTypeOptions = [
  { value: 'question-detect', label: '识别需求疑问（需求）' },
  { value: 'version-readiness', label: '分析版本就绪风险（版本）' },
  { value: 'retro', label: '生成复盘行动候选（生产）' },
]
const aiTargets = computed(() => {
  if (aiTargetType.value === 'requirement')
    return store.requirements.map((r) => ({ value: r.id, label: `${r.id} ${r.title}` }))
  if (aiTargetType.value === 'version')
    return store.versions.map((v) => ({ value: v.id, label: `${v.id} ${v.window}` }))
  return store.problems.map((p) => ({ value: p.id, label: `${p.id} ${p.title}` }))
})
function onAiTargetType(v: unknown) {
  aiTargetType.value = String(v) as 'requirement' | 'version' | 'production'
  aiTargetId.value = aiTargets.value[0]?.value ?? ''
  aiType.value =
    v === 'version' ? 'version-readiness' : v === 'production' ? 'retro' : 'question-detect'
}
function runGlobalAi() {
  const res = store.runAi(aiType.value, aiTargetType.value, aiTargetId.value)
  report(res)
}
function openAiSource(t: { targetType: string; targetId: string }) {
  ui.aiOpen = false
  if (t.targetType === 'requirement') router.push(`/requirements/${t.targetId}?tab=ai`)
  else if (t.targetType === 'version') router.push(`/versions/${t.targetId}?tab=ai`)
  else if (t.targetType === 'code') router.push('/code-review?section=issues')
  else router.push('/production/retro')
}

const unread = computed(() => store.notifications.filter((n) => !n.read).length)
const pendingApprovals = computed(
  () => store.approvals.filter((a) => a.status === 'pending').length,
)
</script>

<template>
  <header
    class="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-14"
  >
    <div class="flex w-full min-w-0 items-center gap-2 px-3 lg:px-4">
      <SidebarTrigger class="-ml-1" />
      <Separator orientation="vertical" class="mx-1 data-[orientation=vertical]:h-4" />
      <Button
        v-if="isDetail"
        variant="ghost"
        size="icon"
        class="size-7"
        title="返回上一视图"
        @click="router.back()"
      >
        <ArrowLeft class="size-4" />
      </Button>
      <nav
        class="hidden min-w-0 items-center gap-1 text-sm text-muted-foreground sm:flex"
        aria-label="面包屑"
      >
        <template v-for="(c, i) in crumbs" :key="i">
          <span v-if="i > 0" class="text-muted-foreground/50">/</span>
          <RouterLink
            v-if="c.to && i < crumbs.length - 1"
            :to="c.to"
            class="truncate hover:text-foreground"
            >{{ c.label }}</RouterLink
          >
          <span
            v-else
            class="truncate"
            :class="i === crumbs.length - 1 ? 'font-medium text-foreground' : ''"
            >{{ c.label }}</span
          >
        </template>
      </nav>

      <div class="ml-auto flex items-center gap-1.5">
        <Select :model-value="spaceValue" @update:model-value="onSpaceChange">
          <SelectTrigger class="hidden h-8 w-[132px] text-xs lg:flex" aria-label="空间切换">
            <SelectValue placeholder="切换空间" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="personal">个人视角</SelectItem>
            <SelectItem value="team">团队 · 研发一组</SelectItem>
            <SelectItem value="sys-a">应用系统 A</SelectItem>
            <SelectItem value="sys-b">应用系统 B</SelectItem>
            <SelectItem value="all">多系统综合</SelectItem>
          </SelectContent>
        </Select>

        <Select :model-value="store.actorId" @update:model-value="(v) => store.setActor(String(v))">
          <SelectTrigger class="hidden h-8 w-[138px] text-xs xl:flex" aria-label="切换模拟角色">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem v-for="u in store.users" :key="u.id" :value="u.id"
              >{{ u.name }} · {{ u.roleLabel }}</SelectItem
            >
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          size="icon"
          class="size-8 sm:hidden"
          title="搜索"
          @click="ui.openSearch()"
          ><Search class="size-4"
        /></Button>
        <Button
          variant="ghost"
          size="icon"
          class="relative size-8"
          title="待办"
          @click="ui.todoOpen = true"
        >
          <Inbox class="size-4" />
          <span
            v-if="todos.length"
            class="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-medium text-primary-foreground"
            >{{ Math.min(todos.length, 99) }}</span
          >
        </Button>
        <Button
          variant="ghost"
          size="icon"
          class="relative size-8"
          title="审批"
          @click="ui.approvalsOpen = true"
        >
          <ClipboardCheck class="size-4" />
          <span
            v-if="pendingApprovals"
            class="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-medium text-primary-foreground"
            >{{ pendingApprovals }}</span
          >
        </Button>
        <Button
          variant="ghost"
          size="icon"
          class="relative size-8"
          title="通知"
          @click="ui.notificationsOpen = true"
        >
          <Bell class="size-4" />
          <span
            v-if="unread"
            class="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive"
          />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          class="size-8"
          :title="ui.theme === 'dark' ? '切换浅色' : '切换深色'"
          @click="ui.toggleTheme()"
        >
          <Sun v-if="ui.theme === 'dark'" class="size-4" />
          <Moon v-else class="size-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          class="h-8 gap-1.5 px-2.5"
          title="AI 助手"
          @click="ui.aiOpen = true"
        >
          <Sparkles class="size-4" />
          <span class="hidden lg:inline">AI</span>
        </Button>
      </div>
    </div>
  </header>

  <!-- 全局搜索 -->
  <Dialog v-model:open="ui.searchOpen">
    <DialogContent class="top-[12%] max-w-2xl translate-y-0 p-0">
      <DialogHeader class="border-b px-4 py-3">
        <DialogTitle class="text-base">全局搜索</DialogTitle>
        <DialogDescription
          >按编号或标题搜索有权访问的需求、版本、任务、人员、质量、生产等对象，点击定位源对象。</DialogDescription
        >
      </DialogHeader>
      <div class="flex items-center gap-2 border-b px-4 py-2">
        <Search class="size-4 text-muted-foreground" />
        <Input
          v-model="keyword"
          placeholder="输入编号或标题，例如 REQ-2026-001、V1.2.0、陈工…"
          class="h-8 border-0 px-0 shadow-none focus-visible:ring-0"
          autofocus
        />
      </div>
      <ScrollArea class="max-h-[52vh]">
        <div class="flex flex-col p-2">
          <button
            v-for="r in searchResults"
            :key="`${r.type}-${r.id}`"
            class="flex items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-accent"
            @click="openResult(r)"
          >
            <Badge variant="secondary" class="w-16 shrink-0 justify-center">{{ r.type }}</Badge>
            <div class="min-w-0 flex-1">
              <div class="truncate font-medium">{{ r.id }} · {{ r.title }}</div>
              <div class="truncate text-xs text-muted-foreground">{{ r.subtitle }}</div>
            </div>
          </button>
          <EmptyState
            v-if="!searchResults.length"
            title="未找到匹配对象"
            description="请检查编号或标题关键词；无权或缺失对象不会出现在结果中。"
          />
        </div>
      </ScrollArea>
    </DialogContent>
  </Dialog>

  <!-- 待办 -->
  <Sheet v-model:open="ui.todoOpen">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <div class="flex items-center justify-between gap-2">
          <SheetTitle>统一待办（{{ todos.length }}）</SheetTitle>
          <Button
            size="sm"
            variant="outline"
            @click="((ui.todoOpen = false), router.push('/collaboration/todos'))"
            >打开完整页</Button
          >
        </div>
        <SheetDescription
          >按个人与授权团队聚合；点击进入源对象当前阶段办理，实际结果在源对象体现。</SheetDescription
        >
      </SheetHeader>
      <ScrollArea class="mt-3 h-[calc(100vh-100px)] pr-3">
        <div class="flex flex-col gap-2">
          <button
            v-for="t in todos"
            :key="t.id"
            class="flex flex-col gap-1 rounded-md border p-3 text-left text-sm hover:bg-accent"
            @click="((ui.todoOpen = false), router.push(t.route))"
          >
            <div class="flex items-start justify-between gap-2">
              <span class="font-medium">{{ t.title }}</span>
              <Badge variant="outline" class="shrink-0">{{ t.kind }}</Badge>
            </div>
            <span class="text-xs text-muted-foreground">{{ t.meta }}</span>
          </button>
          <EmptyState
            v-if="!todos.length"
            title="当前没有待办"
            description="可在概览查看历史或切换模拟角色。"
          />
        </div>
      </ScrollArea>
    </SheetContent>
  </Sheet>

  <!-- 审批 -->
  <Sheet v-model:open="ui.approvalsOpen">
    <SheetContent class="w-full sm:max-w-lg">
      <SheetHeader>
        <div class="flex items-center justify-between gap-2">
          <SheetTitle>审批中心</SheetTitle>
          <Button
            size="sm"
            variant="outline"
            @click="((ui.approvalsOpen = false), router.push('/collaboration/approvals'))"
            >打开完整页</Button
          >
        </div>
        <SheetDescription
          >按必要角色办理；当前模拟角色：{{ store.currentUser.name }} ·
          {{ store.currentUser.roleLabel }}。管理员不自动拥有业务角色。</SheetDescription
        >
      </SheetHeader>
      <ScrollArea class="mt-3 h-[calc(100vh-110px)] pr-3">
        <div class="flex flex-col gap-3">
          <div v-for="ap in store.approvals" :key="ap.id" class="rounded-md border p-3 text-sm">
            <div class="flex items-start justify-between gap-2">
              <div class="font-medium">{{ ap.id }} · {{ ap.title }}</div>
              <StatusBadge
                :status="
                  ap.status === 'pending'
                    ? '待审批'
                    : ap.status === 'approved'
                      ? '已批准'
                      : '已拒绝'
                "
              />
            </div>
            <div class="mt-1 text-xs text-muted-foreground">
              {{ ap.objectLabel }} · 申请人 {{ ap.requestedBy }} · {{ ap.requestedAt }} · 需要角色
              {{ ap.requiredRole }}
            </div>
            <p class="mt-2 text-xs">{{ ap.detail }}</p>
            <template v-if="ap.status === 'pending'">
              <Textarea
                v-model="commentMap[ap.id]"
                rows="2"
                class="mt-2 min-h-8 text-xs"
                placeholder="审批意见（驳回必填）"
              />
              <div class="mt-2 flex items-center gap-2">
                <Button size="sm" @click="approve(ap.id)"><Check class="size-4" /> 批准</Button>
                <Button size="sm" variant="outline" @click="reject(ap.id)">驳回</Button>
                <span class="ml-auto text-xs text-muted-foreground">当前角色 {{ store.role }}</span>
              </div>
            </template>
            <div v-else class="mt-2 text-xs text-muted-foreground">
              办理人 {{ ap.decidedBy }} · {{ ap.decidedAt }} · 意见：{{ ap.comment }}
            </div>
          </div>
          <EmptyState v-if="!store.approvals.length" title="暂无审批事项" />
        </div>
      </ScrollArea>
    </SheetContent>
  </Sheet>

  <!-- 通知 -->
  <Sheet v-model:open="ui.notificationsOpen">
    <SheetContent class="w-full sm:max-w-md">
      <SheetHeader>
        <div class="flex items-center justify-between gap-2">
          <SheetTitle>消息通知（未读 {{ unread }}）</SheetTitle>
          <div class="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              @click="((ui.notificationsOpen = false), router.push('/collaboration/notifications'))"
              >完整页</Button
            ><Button variant="ghost" size="sm" @click="store.markAllNotificationsRead()"
              >全部已读</Button
            >
          </div>
        </div>
        <SheetDescription>消息已读不等于办理完成；点击可定位到源对象。</SheetDescription>
      </SheetHeader>
      <ScrollArea class="mt-3 h-[calc(100vh-110px)] pr-3">
        <div class="flex flex-col gap-2">
          <button
            v-for="n in store.notifications"
            :key="n.id"
            class="flex flex-col gap-1 rounded-md border p-3 text-left text-sm hover:bg-accent"
            :class="n.read ? 'opacity-60' : ''"
            @click="openNotification(n)"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium">{{ n.title }}</span>
              <span class="flex items-center gap-1 text-[10px] text-muted-foreground"
                ><span v-if="!n.read" class="size-1.5 rounded-full bg-destructive" />{{
                  n.at
                }}</span
              >
            </div>
            <span class="text-xs text-muted-foreground">{{ n.body }}</span>
          </button>
          <EmptyState v-if="!store.notifications.length" title="暂无通知" />
        </div>
      </ScrollArea>
    </SheetContent>
  </Sheet>

  <!-- 全局 AI -->
  <Sheet v-model:open="ui.aiOpen">
    <SheetContent class="w-full sm:max-w-xl">
      <SheetHeader>
        <div class="flex items-center justify-between gap-2">
          <SheetTitle class="flex items-center gap-2"
            ><Sparkles class="size-4" /> AI 工作记录与助手</SheetTitle
          >
          <Button
            size="sm"
            variant="outline"
            @click="((ui.aiOpen = false), router.push('/collaboration/ai'))"
            >完整页</Button
          >
        </div>
        <SheetDescription
          >全局 AI
          无当前对象上下文时先选择授权目标；任务可失败/取消/过期/被驳回，仅采纳内容进入源草稿。</SheetDescription
        >
      </SheetHeader>
      <ScrollArea class="mt-3 h-[calc(100vh-150px)] pr-3">
        <div class="flex flex-col gap-3">
          <div class="rounded-md border p-3">
            <div class="mb-2 text-sm font-medium">新建模拟任务</div>
            <div class="grid gap-2 sm:grid-cols-3">
              <Select :model-value="aiTargetType" @update:model-value="onAiTargetType">
                <SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="requirement">需求对象</SelectItem>
                  <SelectItem value="version">版本对象</SelectItem>
                  <SelectItem value="production">生产问题</SelectItem>
                </SelectContent>
              </Select>
              <Select v-model="aiTargetId">
                <SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="t in aiTargets" :key="t.value" :value="t.value">{{
                    t.label
                  }}</SelectItem>
                </SelectContent>
              </Select>
              <Select v-model="aiType">
                <SelectTrigger class="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="o in aiTypeOptions" :key="o.value" :value="o.value">{{
                    o.label
                  }}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button size="sm" class="mt-2" @click="runGlobalAi"
              ><Sparkles class="size-4" /> 运行模拟任务</Button
            >
          </div>
          <div v-for="t in store.aiTasks" :key="t.id" class="rounded-md border p-3 text-sm">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="font-medium">{{ t.id }} · {{ t.title }}</div>
                <div class="mt-0.5 text-xs text-muted-foreground">
                  对象 {{ t.targetId }} · {{ t.stageLabel }} · 输入 {{ t.inputVersion }} ·
                  {{ t.createdAt }} · {{ t.actorName }}
                </div>
              </div>
              <StatusBadge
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
            <div v-if="store.isAiExpired(t)" class="mt-1 text-xs text-destructive">
              输入版本已过期，不可直接采纳
            </div>
            <div v-if="t.note" class="mt-1 text-xs text-muted-foreground">{{ t.note }}</div>
            <Button size="sm" variant="outline" class="mt-2 h-7 text-xs" @click="openAiSource(t)"
              >打开源对象工作区</Button
            >
          </div>
        </div>
      </ScrollArea>
    </SheetContent>
  </Sheet>
</template>
