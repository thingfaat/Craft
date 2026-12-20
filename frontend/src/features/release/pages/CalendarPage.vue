<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertTriangle, CalendarDays, ChevronLeft, ChevronRight } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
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
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'

const router = useRouter()
const store = useWorkspaceData()
const view = ref<'week' | 'month'>('week')
const systemFilter = ref('all')
const methodFilter = ref('all')
const readyFilter = ref('all')
const weekStart = ref('2026-12-21')

const filteredVersions = computed(() =>
  store.versions.filter((v) => {
    if (systemFilter.value !== 'all' && v.systemId !== systemFilter.value) return false
    if (methodFilter.value !== 'all' && v.method !== methodFilter.value) return false
    if (readyFilter.value === 'ready' && !store.versionReady(v)) return false
    if (readyFilter.value === 'blocked' && !store.versionBlockers(v).length) return false
    return true
  }),
)

const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
function addDays(base: string, n: number) {
  const d = new Date(`${base}T00:00:00`)
  d.setDate(d.getDate() + n)
  const p = (x: number) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
const weekDays = computed(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart.value, i)))
function shiftWeek(delta: number) {
  weekStart.value = addDays(weekStart.value, delta * 7)
}

interface CalEvent {
  versionId: string
  versionName: string
  date: string
  title: string
  kind: 'window' | 'node'
  status: string
  ownerId: string
  method: string
  nodeKey?: string
  formal: boolean
  blocked: boolean
}
const events = computed<CalEvent[]>(() => {
  const out: CalEvent[] = []
  for (const v of filteredVersions.value) {
    const blocked = store.versionBlockers(v).length > 0
    out.push({
      versionId: v.id,
      versionName: v.name,
      date: v.window,
      title: `${v.name} 投产窗口`,
      kind: 'window',
      status: v.status,
      ownerId: v.ownerId,
      method: v.method,
      formal: v.scopeLocked,
      blocked,
    })
    for (const n of v.nodes) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(n.date)) continue
      if (n.key === 'plan') continue
      out.push({
        versionId: v.id,
        versionName: v.name,
        date: n.date,
        title: `${n.label}`,
        kind: 'node',
        status:
          n.status === 'approved' || n.status === 'done'
            ? '已完成'
            : n.status === 'blocked' || n.status === 'invalid'
              ? '阻断'
              : n.status === 'in_progress'
                ? '进行中'
                : '待检查',
        ownerId: n.ownerId,
        method: v.method,
        nodeKey: n.key,
        formal: v.scopeLocked,
        blocked: n.status === 'blocked' || n.status === 'invalid',
      })
    }
  }
  return out
})
function eventsOn(date: string) {
  return events.value.filter((e) => e.date === date)
}
function openEvent(e: CalEvent) {
  router.push({ path: `/versions/${e.versionId}`, query: { node: e.nodeKey ?? 'plan' } })
}

// 月视图 2026-12
const monthRef = ref('2026-12')
const monthCells = computed(() => {
  const [y, m] = monthRef.value.split('-').map(Number)
  const first = new Date(y, m - 1, 1)
  const startOffset = (first.getDay() + 6) % 7 // Monday first
  const daysInMonth = new Date(y, m, 0).getDate()
  const cells: { date: string; inMonth: boolean }[] = []
  const p = (x: number) => String(x).padStart(2, '0')
  for (let i = startOffset; i > 0; i--) {
    const d = new Date(y, m - 1, 1 - i)
    cells.push({
      date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
      inMonth: false,
    })
  }
  for (let d = 1; d <= daysInMonth; d++) cells.push({ date: `${y}-${p(m)}-${p(d)}`, inMonth: true })
  while (cells.length % 7 !== 0) {
    const last = new Date(cells[cells.length - 1].date + 'T00:00:00')
    last.setDate(last.getDate() + 1)
    cells.push({
      date: `${last.getFullYear()}-${p(last.getMonth() + 1)}-${p(last.getDate())}`,
      inMonth: false,
    })
  }
  return cells
})
function shiftMonth(delta: number) {
  const [y, m] = monthRef.value.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  monthRef.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

// 计划调整预览
const previewOpen = ref(false)
const previewTarget = ref<CalEvent | null>(null)
const previewDate = ref('')
const previewReason = ref('窗口调整原因（例如产能/依赖/授权窗口协调）')
function submitWindowChange() {
  if (!previewTarget.value) return
  const res = store.requestWindowChange(
    previewTarget.value.versionId,
    previewDate.value,
    previewReason.value,
  )
  if (report(res)) previewOpen.value = false
}
function openPreview(e: CalEvent) {
  previewTarget.value = e
  previewDate.value = e.date
  previewOpen.value = true
}
function confirmPreview() {
  if (!previewTarget.value) return
  store.log(
    '投产日历调整预演',
    `${previewTarget.value.versionId} ${previewTarget.value.title}：${previewTarget.value.date} → ${previewDate.value}（仅预览，不生效；正式调整须走源审批）`,
  )
  previewOpen.value = false
}
const upcoming = computed(() =>
  store.versions.slice().sort((a, b) => a.window.localeCompare(b.window)),
)
</script>

<template>
  <div>
    <PageHeader
      title="投产日历"
      description="周/月视图展示版本窗口与节点计划；点击版本进入具体节点，日期移动只构建预览。"
    >
      <template #actions>
        <Tabs v-model="view"
          ><TabsList
            ><TabsTrigger value="week">周视图</TabsTrigger
            ><TabsTrigger value="month">月视图</TabsTrigger></TabsList
          ></Tabs
        >
      </template>
    </PageHeader>

    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <Select v-model="systemFilter"
          ><SelectTrigger class="h-9 w-[150px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部系统</SelectItem
            ><SelectItem v-for="s in store.systems" :key="s.id" :value="s.id">{{
              s.name
            }}</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="methodFilter"
          ><SelectTrigger class="h-9 w-[140px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部方式</SelectItem><SelectItem value="正常">正常</SelectItem
            ><SelectItem value="特殊">特殊</SelectItem
            ><SelectItem value="紧急">紧急</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="readyFilter"
          ><SelectTrigger class="h-9 w-[140px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部就绪状态</SelectItem
            ><SelectItem value="ready">已就绪</SelectItem
            ><SelectItem value="blocked">存在阻断</SelectItem></SelectContent
          ></Select
        >
        <div v-if="view === 'week'" class="ml-auto flex items-center gap-1">
          <Button variant="outline" size="icon" class="size-8" title="上一周" @click="shiftWeek(-1)"
            ><ChevronLeft class="size-4"
          /></Button>
          <span class="px-2 text-sm tabular-nums">{{ weekDays[0] }} ~ {{ weekDays[6] }}</span>
          <Button variant="outline" size="icon" class="size-8" title="下一周" @click="shiftWeek(1)"
            ><ChevronRight class="size-4"
          /></Button>
        </div>
        <div v-else class="ml-auto flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            class="size-8"
            title="上一月"
            @click="shiftMonth(-1)"
            ><ChevronLeft class="size-4"
          /></Button>
          <span class="px-2 text-sm tabular-nums">{{ monthRef }}</span>
          <Button variant="outline" size="icon" class="size-8" title="下一月" @click="shiftMonth(1)"
            ><ChevronRight class="size-4"
          /></Button>
        </div>
      </div>

      <!-- 周视图 -->
      <div v-if="view === 'week'" class="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
        <div
          v-for="(d, i) in weekDays"
          :key="d"
          class="flex min-h-[220px] flex-col rounded-lg border"
        >
          <div class="flex items-center justify-between border-b px-2.5 py-2 text-xs">
            <span class="font-medium">{{ dayNames[i] }}</span><span
              class="tabular-nums text-muted-foreground"
              >{{ d.slice(5) }}</span
            >
          </div>
          <div class="flex flex-1 flex-col gap-1.5 p-2">
            <button
              v-for="e in eventsOn(d)"
              :key="`${e.versionId}-${e.kind}-${e.title}`"
              class="flex flex-col gap-1 rounded-md border p-2 text-left text-xs hover:bg-accent"
              :class="e.kind === 'window' ? 'border-primary/50 bg-primary/5' : ''"
              @click="openEvent(e)"
            >
              <div class="flex items-center gap-1 font-medium">
                <CalendarDays class="size-3 shrink-0" /><span class="truncate"
                  >{{ e.versionName }} {{ e.title }}</span
                >
              </div>
              <div class="flex flex-wrap items-center gap-1">
                <Badge
                  :variant="e.method === '正常' ? 'outline' : 'destructive'"
                  class="text-[10px]"
                  >{{ e.method }}</Badge
                >
                <StatusBadge :status="e.kind === 'window' ? e.status : e.status" />
                <span v-if="e.blocked" class="inline-flex items-center gap-0.5 text-destructive"
                  ><AlertTriangle class="size-3" />阻断</span
                >
              </div>
              <div class="flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{{ store.userName(e.ownerId) }}</span><span>{{
                  e.formal ? '正式范围已锁定' : '范围未锁定'
                }}</span>
              </div>
              <div class="mt-1 flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  class="h-5 px-1 text-[10px]"
                  @click.stop="openPreview(e)"
                  >调整预览</Button
                >
              </div>
            </button>
            <div
              v-if="!eventsOn(d).length"
              class="py-6 text-center text-[11px] text-muted-foreground"
            >
              无节点
            </div>
          </div>
        </div>
      </div>

      <!-- 月视图 -->
      <div v-else class="rounded-lg border">
        <div class="grid grid-cols-7 border-b bg-muted/40 text-xs">
          <div v-for="d in dayNames" :key="d" class="px-2 py-2 text-center font-medium">
            {{ d }}
          </div>
        </div>
        <div class="grid grid-cols-7">
          <div
            v-for="c in monthCells"
            :key="c.date"
            class="min-h-[110px] border-b border-r p-1.5 [&:nth-child(7n)]:border-r-0"
            :class="c.inMonth ? '' : 'bg-muted/20 text-muted-foreground'"
          >
            <div class="mb-1 text-xs tabular-nums">{{ c.date.slice(8) }}</div>
            <div class="flex flex-col gap-1">
              <button
                v-for="e in eventsOn(c.date)"
                :key="`${e.versionId}-${e.title}`"
                class="flex flex-col rounded border px-1.5 py-1 text-left text-[10px] hover:bg-accent"
                :class="e.kind === 'window' ? 'border-primary/50 bg-primary/5' : ''"
                @click="openEvent(e)"
              >
                <span class="truncate font-medium">{{ e.versionName }} · {{ e.title }}</span>
                <span class="flex items-center gap-1 text-muted-foreground"
                  ><StatusBadge :status="e.kind === 'window' ? e.status : e.status" />{{ e.method
                  }}<AlertTriangle v-if="e.blocked" class="size-2.5 text-destructive"
                /></span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">版本窗口与节点计划（点击进入源版本）</CardTitle
          ><CardDescription
            >窗口变化不能覆盖历史计划；日历中的移动日期仅构建计划调整预览。</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-2">
          <div
            v-for="v in upcoming"
            :key="v.id"
            class="flex flex-wrap items-center gap-2 rounded-md border p-2.5 text-sm"
          >
            <button
              class="font-medium underline-offset-4 hover:underline"
              @click="router.push(`/versions/${v.id}`)"
            >
              {{ v.id }}
            </button>
            <Badge :variant="v.method === '正常' ? 'outline' : 'destructive'">{{ v.method }}</Badge>
            <span class="tabular-nums text-muted-foreground">{{ v.window }}</span>
            <span class="text-xs text-muted-foreground"
              >{{ store.userName(v.ownerId) }} · 正式范围 {{ v.formalUnitIds.length }} 单元 ·
              {{ v.scopeLocked ? '已锁定' : '未锁定' }}</span
            >
            <div class="ml-auto flex flex-wrap items-center gap-1">
              <StatusBadge :status="store.versionReady(v) ? '已就绪' : '未就绪'" />
              <Badge v-if="store.versionBlockers(v).length" variant="outline"
                >阻断 {{ store.versionBlockers(v).length }}</Badge
              >
              <Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                @click="router.push({ path: `/versions/${v.id}`, query: { node: 'plan' } })"
                >进入节点</Button
              >
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="previewOpen">
      <DialogContent class="flex max-h-[90vh] max-w-lg flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>计划调整预览（不生效）</DialogTitle>
          <DialogDescription
            >移动日期仅构建计划调整预览并提示影响；正式调整须在源版本走审批，不会覆盖历史计划。</DialogDescription
          >
        </DialogHeader>
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div v-if="previewTarget" class="flex flex-col gap-3 text-sm">
            <div class="rounded-md border p-3">
              <div class="text-xs text-muted-foreground">对象</div>
              {{ previewTarget.versionId }} · {{ previewTarget.title }}（{{
                previewTarget.kind === 'window' ? '投产窗口' : '节点'
              }}）
            </div>
            <div class="grid gap-1.5">
              <Label>原日期 → 预览日期</Label>
              <div class="flex items-center gap-2">
                <Badge variant="outline">{{ previewTarget.date }}</Badge><span>→</span
                ><Input v-model="previewDate" type="date" class="h-9" />
              </div>
            </div>
            <div class="grid gap-1.5">
              <Label>调整原因（提交审批时记录）</Label><Input v-model="previewReason" class="h-9" />
            </div>
            <div class="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
              <div class="mb-1 font-medium text-foreground">影响提示（模拟）</div>
              窗口/节点日期变化将影响：定版与 ITSM
              授权期限、执行窗口、独立验证安排、相关需求计划与资源占用；实际变更必须提交源版本审批并重新核验，日历仅作预览。
            </div>
          </div>
        </ScrollArea>
        <DialogFooter class="flex flex-wrap gap-2">
          <Button variant="outline" @click="previewOpen = false">取消</Button>
          <Button variant="outline" @click="confirmPreview">记录预演（不改正式日期）</Button>
          <Button
            :disabled="
              !store.can('version.scope') ||
              previewTarget?.kind !== 'window' ||
              previewDate === previewTarget?.date
            "
            @click="submitWindowChange"
            >提交窗口调整审批（批准后生效）</Button
          >
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
