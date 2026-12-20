<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarRange, ExternalLink, Kanban, List, Plus, Search, Users } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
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
import { report } from '@/utils/feedback'
import { STAGES } from '@/types/workspace'
import type { Task } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()

const view = ref<'list' | 'board' | 'gantt'>('gantt')
const q = ref('')
const fReq = ref('all')
const fVer = ref('all')
const fStage = ref('all')
const fOwner = ref('all')
const statusCols: Task['status'][] = ['待办', '进行中', '阻塞', '已完成']

const filtered = computed(() =>
  store.tasks.filter((t) => {
    if (
      q.value &&
      !`${t.id} ${t.title} ${t.requirementId}`.toLowerCase().includes(q.value.toLowerCase())
    )
      return false
    if (fReq.value !== 'all' && t.requirementId !== fReq.value) return false
    if (fVer.value !== 'all' && t.versionId !== fVer.value) return false
    if (fStage.value !== 'all' && t.stage !== fStage.value) return false
    if (fOwner.value !== 'all' && t.ownerId !== fOwner.value) return false
    return true
  }),
)

const selectedTask = computed(() => store.tasks.find((t) => t.id === route.query.task) ?? null)
function openTask(id: string) {
  router.replace({ query: { ...route.query, task: id } })
}
function closeTask() {
  const query = { ...route.query }
  delete query.task
  router.replace({ query })
}
const selectedReq = computed(() =>
  store.requirements.find((r) => r.id === selectedTask.value?.requirementId),
)

// 甘特时间轴
const days = [
  '2026-12-18',
  '2026-12-19',
  '2026-12-20',
  '2026-12-21',
  '2026-12-22',
  '2026-12-23',
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
]
function dayIdx(d: string) {
  return Math.max(0, days.indexOf(d))
}
function barStyle(t: Task) {
  const start = dayIdx(t.start)
  const end = dayIdx(t.end)
  return { gridColumn: `${start + 1} / span ${Math.max(1, end - start + 1)}` }
}
function depNames(t: Task) {
  return t.deps.length
    ? t.deps.map((d) => store.tasks.find((x) => x.id === d)?.title ?? d).join('、')
    : '无'
}

// 新增任务
const addOpen = ref(false)
const form = reactive({
  requirementId: 'REQ-2026-003',
  title: '',
  ownerId: 'u-chen',
  estimateH: 4,
  stage: 'dev' as Task['stage'],
  deliverable: '任务成果',
  acceptance: '按交付标准验收',
})
function addTask() {
  if (!form.title.trim()) {
    report({ ok: false, message: '请填写任务标题' })
    return
  }
  if (form.estimateH <= 0) {
    report({ ok: false, message: '预计工量必须大于 0' })
    return
  }
  const res = store.addTask({
    requirementId: form.requirementId,
    title: form.title,
    ownerId: form.ownerId,
    estimateH: form.estimateH,
    stage: form.stage,
    deliverable: form.deliverable,
    acceptance: form.acceptance,
  })
  if (report(res)) {
    addOpen.value = false
    form.title = ''
  }
}

// 任务详情操作
const logHours = ref(2)
const depTarget = ref('')
const acceptNote = ref('')
function addDependency() {
  if (!selectedTask.value) return
  if (!depTarget.value) {
    report({ ok: false, message: '请选择前置依赖任务' })
    return
  }
  const res = store.setTaskDependency(selectedTask.value.id, depTarget.value)
  if (report(res)) depTarget.value = ''
}
function acceptDeliverable() {
  if (!selectedTask.value) return
  if (report(store.acceptTask(selectedTask.value.id, acceptNote.value))) acceptNote.value = ''
}
const depOptions = computed(() =>
  selectedTask.value
    ? store.tasks.filter(
        (t) => t.id !== selectedTask.value!.id && !selectedTask.value!.deps.includes(t.id),
      )
    : [],
)
const logNote = ref('')
function doLog() {
  if (!selectedTask.value) return
  report(store.logWork(selectedTask.value.id, Number(logHours.value), logNote.value))
  logNote.value = ''
}
const taskAudit = computed(() =>
  selectedTask.value
    ? store.auditLog.filter((a) => a.detail.includes(selectedTask.value!.id)).slice(0, 8)
    : [],
)
</script>

<template>
  <div>
    <PageHeader
      title="综合研发计划"
      description="任务列表、看板与甘特共享同一 WBS 与任务实体；任务可从需求、版本、生产事项打开并回到源对象。"
    >
      <template #actions>
        <Tabs v-model="view"
          ><TabsList
            ><TabsTrigger value="gantt" class="gap-1"
              ><CalendarRange class="size-4" />甘特</TabsTrigger
            ><TabsTrigger value="list" class="gap-1"><List class="size-4" />列表</TabsTrigger
            ><TabsTrigger value="board" class="gap-1"
              ><Kanban class="size-4" />看板</TabsTrigger
            ></TabsList
          ></Tabs
        >
        <Button
          size="sm"
          :disabled="!store.can('task.update') && !store.can('resource.approve')"
          @click="addOpen = true"
          ><Plus class="size-4" /> 新增任务</Button
        >
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <div class="relative w-full sm:w-56">
          <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input
            v-model="q"
            placeholder="搜索任务编号、标题、需求"
            class="h-9 pl-8"
          />
        </div>
        <Select v-model="fReq"
          ><SelectTrigger class="h-9 w-[150px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部需求</SelectItem
            ><SelectItem v-for="r in store.requirements" :key="r.id" :value="r.id">{{
              r.id
            }}</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="fVer"
          ><SelectTrigger class="h-9 w-[130px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部版本</SelectItem
            ><SelectItem v-for="v in store.versions" :key="v.id" :value="v.id">{{
              v.id
            }}</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="fStage"
          ><SelectTrigger class="h-9 w-[120px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部阶段</SelectItem
            ><SelectItem v-for="s in STAGES" :key="s.key" :value="s.key">{{
              s.label
            }}</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="fOwner"
          ><SelectTrigger class="h-9 w-[130px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部责任人</SelectItem
            ><SelectItem v-for="u in store.users" :key="u.id" :value="u.id">{{
              u.name
            }}</SelectItem></SelectContent
          ></Select
        >
        <span class="ml-auto text-xs text-muted-foreground"
          >共 {{ filtered.length }} 个任务 · 周 2026-12-21</span
        >
      </div>

      <!-- 甘特 -->
      <ScrollArea v-if="view === 'gantt'" orientation="horizontal" class="w-full rounded-lg border">
        <div class="min-w-[980px]">
          <div class="grid grid-cols-[320px_1fr] border-b bg-muted/40 text-xs">
            <div class="px-3 py-2 font-medium">WBS 任务（唯一主责 / 工量 / 状态）</div>
            <div class="grid grid-cols-9 border-l">
              <div
                v-for="d in days"
                :key="d"
                class="border-r px-1 py-2 text-center last:border-r-0"
                :class="d === '2026-12-21' ? 'bg-accent font-semibold' : ''"
              >
                {{ d.slice(5) }}
              </div>
            </div>
          </div>
          <div
            v-for="t in filtered"
            :key="t.id"
            class="grid cursor-pointer grid-cols-[320px_1fr] border-b text-sm last:border-b-0 hover:bg-accent/50"
            @click="openTask(t.id)"
          >
            <div class="px-3 py-2.5">
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs text-muted-foreground">{{ t.id }}</span><span
                  class="truncate font-medium"
                  >{{ t.title }}</span
                ><StatusBadge class="ml-auto" :status="t.status" />
              </div>
              <div class="mt-1 text-xs text-muted-foreground">
                {{ t.requirementId }} · {{ store.userName(t.ownerId) }} · 预计 {{ t.estimateH }}h /
                实际 {{ t.actualH }}h · 依赖：{{ depNames(t) }}
              </div>
            </div>
            <div class="relative grid grid-cols-9 border-l" :style="{ minHeight: '58px' }">
              <div
                v-for="d in days"
                :key="d"
                class="border-r last:border-r-0"
                :class="d === '2026-12-21' ? 'bg-accent/30' : ''"
              />
              <div
                class="absolute inset-y-0 left-0 right-0 grid grid-cols-9 items-center px-0"
                style="pointer-events: none"
              >
                <div
                  class="my-2 flex h-6 items-center rounded-md px-2 text-[11px] font-medium"
                  :class="
                    t.status === '阻塞'
                      ? 'bg-destructive text-white'
                      : t.status === '已完成'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-primary/80 text-primary-foreground'
                  "
                  :style="barStyle(t)"
                >
                  <span class="truncate"
                    >{{ t.start.slice(5) }} ~ {{ t.end.slice(5) }} · {{ t.progress }}%</span
                  >
                </div>
              </div>
            </div>
          </div>
          <EmptyState v-if="!filtered.length" class="m-4" title="没有符合条件的任务" />
        </div>
      </ScrollArea>

      <!-- 列表 -->
      <div v-else-if="view === 'list'" class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>编号</TableHead><TableHead>任务</TableHead
              ><TableHead>需求 / 版本</TableHead><TableHead>阶段</TableHead
              ><TableHead>主责</TableHead><TableHead>预计 / 实际</TableHead
              ><TableHead>开始 ~ 结束</TableHead><TableHead>依赖</TableHead
              ><TableHead>状态</TableHead><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow
              v-for="t in filtered"
              :key="t.id"
              class="cursor-pointer"
              @click="openTask(t.id)"
            >
              <TableCell class="font-mono text-xs">{{ t.id }}</TableCell>
              <TableCell
                ><div class="font-medium">{{ t.title }}</div>
                <div class="text-xs text-muted-foreground">
                  {{ t.deliverable }}；验收：{{ t.acceptance }}
                </div></TableCell
              >
              <TableCell class="text-xs"
                >{{ t.requirementId }}<br />{{ t.versionId || '未关联版本' }}</TableCell
              >
              <TableCell
                ><Badge variant="outline">{{ store.stageLabel(t.stage) }}</Badge></TableCell
              >
              <TableCell>{{ store.userName(t.ownerId) }}</TableCell>
              <TableCell class="text-xs tabular-nums"
                >{{ t.estimateH }}h / {{ t.actualH }}h</TableCell
              >
              <TableCell class="text-xs tabular-nums">{{ t.start }} ~ {{ t.end }}</TableCell>
              <TableCell class="max-w-[160px] truncate text-xs">{{ depNames(t) }}</TableCell>
              <TableCell><StatusBadge :status="t.status" /></TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="ghost" @click.stop="openTask(t.id)"
                  ><ExternalLink class="size-4" /> 详情</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState v-if="!filtered.length" class="m-4" title="没有符合条件的任务" />
      </div>

      <!-- 看板 -->
      <div v-else class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div v-for="col in statusCols" :key="col" class="rounded-lg border bg-muted/30">
          <div class="flex items-center justify-between border-b px-3 py-2 text-sm font-medium">
            <span>{{ col }}</span><Badge variant="secondary">{{
              filtered.filter((t) => t.status === col).length
            }}</Badge>
          </div>
          <div class="flex flex-col gap-2 p-2">
            <button
              v-for="t in filtered.filter((x) => x.status === col)"
              :key="t.id"
              class="flex flex-col gap-1.5 rounded-md border bg-card p-3 text-left text-sm shadow-xs hover:bg-accent"
              @click="openTask(t.id)"
            >
              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] text-muted-foreground">{{ t.id }}</span><span
                  class="truncate font-medium"
                  >{{ t.title }}</span
                >
              </div>
              <div class="text-xs text-muted-foreground">
                {{ t.requirementId }} · {{ store.userName(t.ownerId) }}
              </div>
              <div class="flex items-center justify-between text-xs text-muted-foreground">
                <span>{{ t.estimateH }}h · {{ t.progress }}%</span><span>{{ t.end.slice(5) }}</span>
              </div>
              <div
                v-if="store.capacity(t.ownerId).conflict > 0"
                class="text-[11px] text-destructive"
              >
                负责人容量缺口 {{ store.capacity(t.ownerId).conflict }}h
              </div>
            </button>
            <div
              v-if="!filtered.some((t) => t.status === col)"
              class="py-6 text-center text-xs text-muted-foreground"
            >
              暂无任务
            </div>
          </div>
        </div>
      </div>
      <p class="text-xs text-muted-foreground">
        计划基线保留原始审批；预测及实际以任务详情为准。叶节点投入只汇总一次，跨需求视图引用同一任务。
      </p>
    </div>

    <!-- 新增任务 -->
    <Dialog v-model:open="addOpen">
      <DialogContent class="flex max-h-[90vh] max-w-lg flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>新增任务</DialogTitle
          ><DialogDescription
            >新增任务会立即反映到需求、计划与资源调度；若责任人容量不足将触发冲突提示。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>任务标题</Label
              ><Input v-model="form.title" placeholder="例如 校验结果回归验证" />
            </div>
            <div class="grid gap-1.5">
              <Label>关联需求</Label
              ><Select v-model="form.requirementId"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem v-for="r in store.requirements" :key="r.id" :value="r.id"
                    >{{ r.id }} {{ r.title }}</SelectItem
                  ></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5">
              <Label>负责人</Label
              ><Select v-model="form.ownerId"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem v-for="u in store.users" :key="u.id" :value="u.id"
                    >{{ u.name }}（剩余 {{ store.capacity(u.id).remaining }}h）</SelectItem
                  ></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5">
              <Label>预计工量（h）</Label
              ><Input v-model.number="form.estimateH" type="number" min="1" />
            </div>
            <div class="grid gap-1.5">
              <Label>阶段</Label
              ><Select v-model="form.stage"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem v-for="s in STAGES" :key="s.key" :value="s.key">{{
                    s.label
                  }}</SelectItem></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>完成标准</Label><Input v-model="form.acceptance" />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="addOpen = false">取消</Button
          ><Button @click="addTask">创建任务</Button></DialogFooter
        >
      </DialogContent>
    </Dialog>

    <!-- 任务详情 -->
    <Sheet
      :open="!!selectedTask"
      @update:open="
        (val) => {
          if (!val) closeTask()
        }
      "
    >
      <SheetContent class="flex h-full w-full flex-col overflow-hidden sm:max-w-lg">
        <template v-if="selectedTask">
          <SheetHeader>
            <SheetTitle>{{ selectedTask.id }} · {{ selectedTask.title }}</SheetTitle>
            <SheetDescription
              >{{ selectedTask.source }} · 唯一主责
              {{ store.userName(selectedTask.ownerId) }}</SheetDescription
            >
          </SheetHeader>
          <ScrollArea class="min-h-0 flex-1 pr-2">
            <div class="mt-4 flex flex-col gap-4 text-sm">
              <div class="flex flex-wrap items-center gap-2">
                <StatusBadge :status="selectedTask.status" /><Badge variant="outline">{{
                  store.stageLabel(selectedTask.stage)
                }}</Badge
                ><Badge v-if="selectedTask.versionId" variant="secondary">{{
                  selectedTask.versionId
                }}</Badge
                ><span class="text-xs text-muted-foreground"
                  >{{ selectedTask.start }} ~ {{ selectedTask.end }}</span
                >
              </div>
              <div class="grid grid-cols-4 gap-2 text-center text-xs">
                <div class="rounded-md border p-2">
                  <div class="text-muted-foreground">预计工量</div>
                  <div class="mt-1 text-base font-semibold tabular-nums">
                    {{ selectedTask.estimateH }}h
                  </div>
                </div>
                <div class="rounded-md border p-2">
                  <div class="text-muted-foreground">实际投入</div>
                  <div class="mt-1 text-base font-semibold tabular-nums">
                    {{ selectedTask.actualH }}h
                  </div>
                </div>
                <div class="rounded-md border p-2">
                  <div class="text-muted-foreground">剩余估算</div>
                  <div class="mt-1 text-base font-semibold tabular-nums">
                    {{ Math.max(0, selectedTask.estimateH - selectedTask.actualH).toFixed(1) }}h
                  </div>
                </div>
                <div class="rounded-md border p-2">
                  <div class="text-muted-foreground">完成度</div>
                  <div class="mt-1 text-base font-semibold tabular-nums">
                    {{ selectedTask.progress }}%
                  </div>
                </div>
              </div>
              <div class="rounded-md border p-3 text-xs">
                <div class="mb-1 font-medium text-foreground">任务详情</div>
                <div>
                  关联需求：<RouterLink
                    :to="`/requirements/${selectedTask.requirementId}?stage=${selectedTask.stage}`"
                    class="underline-offset-4 hover:underline"
                    @click="closeTask()"
                    >{{ selectedTask.requirementId }} {{ selectedReq?.title }}</RouterLink
                  >
                </div>
                <div>
                  协作者：{{
                    selectedTask.collaborators.length
                      ? selectedTask.collaborators.map((c) => store.userName(c)).join('、')
                      : '无'
                  }}
                </div>
                <div>
                  关联规格：{{
                    selectedReq?.analysis?.specs.map((s) => s.id).join('、') || '未形成'
                  }}
                </div>
                <div>前置依赖：{{ depNames(selectedTask) }}</div>
                <div>交付成果：{{ selectedTask.deliverable }}</div>
                <div>验收标准：{{ selectedTask.acceptance }}</div>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 text-sm font-medium">成果验收（与任务执行完成分别记录）</div>
                <div v-if="selectedTask.accepted" class="text-xs">
                  <Badge variant="default">成果已验收</Badge> {{ selectedTask.acceptanceNote }}
                </div>
                <div v-else class="flex flex-wrap gap-2">
                  <Input
                    v-model="acceptNote"
                    class="h-8 min-w-[160px] flex-1 text-sm"
                    placeholder="验收说明（任务完成后方可由负责人验收）"
                  />
                  <Button
                    size="sm"
                    :disabled="
                      selectedTask.status !== '已完成' ||
                      (!store.can('task.update') && !store.can('req.review'))
                    "
                    @click="acceptDeliverable"
                    >验收任务成果</Button
                  >
                </div>
                <p class="mt-1 text-xs text-muted-foreground">
                  任务执行完成不自动等于成果验收通过；验收同步记录到关联需求历史。
                </p>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 text-sm font-medium">前置依赖（自动检测并阻止循环依赖）</div>
                <div class="flex flex-wrap gap-2">
                  <Select v-model="depTarget">
                    <SelectTrigger class="h-8 w-[220px] text-xs"
                      ><SelectValue placeholder="选择前置依赖任务"
                    /></SelectTrigger>
                    <SelectContent
                      ><SelectItem v-for="d in depOptions" :key="d.id" :value="d.id"
                        >{{ d.id }} {{ d.title }}（{{ d.requirementId }}）</SelectItem
                      ></SelectContent
                    >
                  </Select>
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('task.update') && !store.can('plan.approve')"
                    @click="addDependency"
                    >添加依赖</Button
                  >
                </div>
                <div class="mt-1 text-xs text-muted-foreground">
                  当前依赖：{{ depNames(selectedTask) }}
                </div>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 text-sm font-medium">登记实际投入（仅叶节点）</div>
                <div class="flex flex-wrap gap-2">
                  <Input
                    v-model.number="logHours"
                    type="number"
                    min="0.5"
                    step="0.5"
                    class="h-8 w-24 text-sm"
                  />
                  <Input
                    v-model="logNote"
                    class="h-8 min-w-[160px] flex-1 text-sm"
                    placeholder="投入说明（可选）"
                  />
                  <Button
                    size="sm"
                    :disabled="!store.can('task.log') && !store.can('dev.work')"
                    @click="doLog"
                    >登记投入</Button
                  >
                </div>
                <p class="mt-1 text-xs text-muted-foreground">
                  个人工作台与资源调度引用同一实际投入，不重复统计。
                </p>
              </div>
              <div class="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  :disabled="!store.can('task.update') && !store.can('task.log')"
                  @click="report(store.completeTask(selectedTask.id))"
                  >标记任务完成</Button
                >
                <Button
                  size="sm"
                  variant="outline"
                  @click="
                    (closeTask(),
                    router.push(
                      `/requirements/${selectedTask.requirementId}?stage=${selectedTask.stage}`,
                    ))
                  "
                  >回到需求源阶段</Button
                >
                <Button
                  size="sm"
                  variant="outline"
                  @click="(closeTask(), router.push('/resources'))"
                  >在资源调度查看</Button
                >
              </div>
              <div
                v-if="store.capacity(selectedTask.ownerId).conflict > 0"
                class="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-xs"
              >
                <div class="flex items-center gap-2 font-medium text-destructive">
                  <Users class="size-3.5" /> 容量冲突：{{
                    store.userName(selectedTask.ownerId)
                  }}
                  本周缺口 {{ store.capacity(selectedTask.ownerId).conflict }}h
                </div>
                <div class="mt-1 text-muted-foreground">
                  可在资源调度对比调整方案并提交审批；批准前不改变正式分配。
                </div>
              </div>
              <div>
                <div class="mb-2 text-sm font-medium">相关记录</div>
                <div v-for="(h, i) in taskAudit" :key="i" class="border-l-2 pl-2 text-xs">
                  <span class="font-medium">{{ h.action }}</span> · {{ h.actor }} · {{ h.at }}
                  <div class="text-muted-foreground">{{ h.detail }}</div>
                </div>
                <div v-if="!taskAudit.length" class="text-xs text-muted-foreground">
                  暂无操作记录
                </div>
              </div>
            </div>
          </ScrollArea>
        </template>
      </SheetContent>
    </Sheet>
  </div>
</template>
