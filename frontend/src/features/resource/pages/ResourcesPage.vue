<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AlertTriangle, Plus, Users } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import ApprovalInline from '@/features/collaboration/components/ApprovalInline.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'

const router = useRouter()
const store = useWorkspaceData()
const week = '2026-12-21'
const weekDays = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25']
const view = ref<'day' | 'week'>('week')
const reassignTarget = reactive<Record<string, string>>({})
const reassignReason = reactive<Record<string, string>>({})
const showAll = ref(false)

const rows = computed(() =>
  store.users
    .map((u) => ({
      user: u,
      cap: store.capacity(u.id, week),
      tasks: store.tasks.filter(
        (t) => t.ownerId === u.id && t.week === week && t.status !== '已完成',
      ),
    }))
    .filter(
      (r) =>
        showAll.value ||
        r.tasks.length > 0 ||
        r.cap.conflict > 0 ||
        ['DEV', 'QA', 'RM', 'OPS'].includes(r.user.role),
    ),
)
const totalConflict = computed(() =>
  store.users.reduce((s, u) => s + store.capacity(u.id, week).conflict, 0),
)
const devTasks = computed(() => store.tasks.filter((t) => t.week === week))
const pendingReassign = computed(() =>
  store.approvals.filter(
    (a) => a.status === 'pending' && (a.onApprove ?? '').startsWith('reassign:'),
  ),
)
const candidatePlanPreviews = computed(() =>
  store.requirements
    .filter((r) => (r.plan?.candidates?.length ?? 0) > 0 && !r.plan?.approved)
    .map((r) => ({
      req: r,
      rows: store.planPreview(r.id).filter((p) => p.candidate > 0 || p.gap > 0),
    })),
)

function addDemo8h() {
  const res = store.addTask({
    requirementId: 'REQ-2026-003',
    title: '筛选联调补充（8h 冲突演示）',
    ownerId: 'u-chen',
    estimateH: 8,
    stage: 'dev',
    deliverable: '联调记录',
    acceptance: '联调场景验证通过',
  })
  report(res)
}
function submitReassign(taskId: string) {
  const target = reassignTarget[taskId]
  if (!target) {
    report({ ok: false, message: '请选择预演调整的新负责人' })
    return
  }
  const res = store.requestReassign(
    taskId,
    target,
    reassignReason[taskId] || '资源调度容量冲突协调',
  )
  if (report(res)) {
    reassignTarget[taskId] = ''
    reassignReason[taskId] = ''
  }
}
function dailyLoad(userId: string, date: string) {
  let load = 0
  for (const t of store.tasks.filter(
    (x) => x.ownerId === userId && x.week === week && x.status !== '已完成',
  )) {
    const start = new Date(`${t.start}T00:00:00`).getTime()
    const end = new Date(`${t.end}T00:00:00`).getTime()
    const cur = new Date(`${date}T00:00:00`).getTime()
    if (cur >= start && cur <= end) {
      const span = Math.max(1, Math.round((end - start) / 86400000) + 1)
      load += t.estimateH / span
    }
  }
  return Math.round(load * 10) / 10
}
function heatStyle(hours: number, availableDay = 8) {
  if (hours <= 0) return {}
  const ratio = Math.min(1.4, hours / availableDay)
  return {
    backgroundColor:
      ratio > 1
        ? 'color-mix(in oklch, var(--destructive) 35%, transparent)'
        : `color-mix(in oklch, var(--primary) ${Math.round(ratio * 40)}%, transparent)`,
  }
}
const previewNewOwner = (taskId: string, currentOwner: string) => {
  const target = reassignTarget[taskId]
  if (!target) return null
  const task = store.tasks.find((t) => t.id === taskId)
  if (!task) return null
  const cur = store.capacity(currentOwner, week)
  const tgt = store.capacity(target, week)
  return {
    task,
    cur,
    tgt,
    curAfter: cur.allocated - task.estimateH,
    tgtAfter: tgt.allocated + task.estimateH,
    tgtAvailable: tgt.standard - tgt.unavailable - tgt.reserve,
    newConflict: Math.max(
      0,
      tgt.allocated + task.estimateH - (tgt.standard - tgt.unavailable - tgt.reserve),
    ),
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="资源调度"
      description="人员×日期容量、共享占用与冲突预演；候选调整在批准前不改变正式任务分配。"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="router.push('/planning')">综合研发计划</Button>
        <Button
          size="sm"
          :disabled="!store.can('resource.approve') && !store.can('task.update')"
          @click="addDemo8h"
          ><Plus class="size-4" /> 给陈工新增 8h 任务</Button
        >
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>容量周</CardDescription
            ><CardTitle class="text-xl tabular-nums">2026-12-21</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >标准 40h/周 · 按日折合 8h</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>陈工本周容量</CardDescription
            ><CardTitle class="text-xl tabular-nums"
              >{{ store.capacity('u-chen', week).allocated }}h /
              {{
                store.capacity('u-chen', week).standard -
                store.capacity('u-chen', week).unavailable -
                store.capacity('u-chen', week).reserve
              }}h</CardTitle
            ></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >标准 40h − 不可用 4h − 运维预留 4h；剩余
            {{ store.capacity('u-chen', week).remaining }}h</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>当前容量缺口</CardDescription
            ><CardTitle
              class="text-xl tabular-nums"
              :class="totalConflict > 0 ? 'text-destructive' : ''"
              >{{ totalConflict }}h</CardTitle
            ></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >缺口在资源调度与单需求计划同时显示</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>待审批调整</CardDescription
            ><CardTitle class="text-xl tabular-nums">{{
              pendingReassign.length
            }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >批准后源任务与资源计划同步</CardContent
          ></Card
        >
      </div>

      <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <Tabs v-model="view"
          ><TabsList
            ><TabsTrigger value="week">周容量</TabsTrigger
            ><TabsTrigger value="day">人员×日期热力</TabsTrigger></TabsList
          ></Tabs
        >
        <label class="ml-auto flex items-center gap-2 text-xs text-muted-foreground"
          ><input v-model="showAll" type="checkbox" /> 显示全部人员</label
        >
        <Badge variant="outline">共享人员跨系统去重统计</Badge>
      </div>

      <!-- 周容量表 -->
      <ScrollArea v-if="view === 'week'" orientation="horizontal" class="w-full rounded-lg border">
        <div class="min-w-[860px]">
          <div
            class="grid grid-cols-[180px_repeat(5,minmax(90px,1fr))_120px] border-b bg-muted/40 text-xs"
          >
            <div class="px-3 py-2 font-medium">人员</div>
            <div class="border-l px-2 py-2 text-center">标准容量</div>
            <div class="border-l px-2 py-2 text-center">不可用</div>
            <div class="border-l px-2 py-2 text-center">运维预留</div>
            <div class="border-l px-2 py-2 text-center">已分配</div>
            <div class="border-l px-2 py-2 text-center">剩余</div>
            <div class="border-l px-3 py-2 font-medium">状态</div>
          </div>
          <div
            v-for="r in rows"
            :key="r.user.id"
            class="grid grid-cols-[180px_repeat(5,minmax(90px,1fr))_120px] border-b text-sm last:border-b-0"
          >
            <div class="px-3 py-2.5">
              <div class="font-medium">{{ r.user.name }}</div>
              <div class="text-xs text-muted-foreground">{{ r.user.roleLabel }}</div>
            </div>
            <div class="border-l px-2 py-2.5 text-center tabular-nums">{{ r.cap.standard }}h</div>
            <div class="border-l px-2 py-2.5 text-center tabular-nums">
              {{ r.cap.unavailable }}h
            </div>
            <div class="border-l px-2 py-2.5 text-center tabular-nums">{{ r.cap.reserve }}h</div>
            <div class="border-l px-2 py-2.5 text-center tabular-nums">{{ r.cap.allocated }}h</div>
            <div
              class="border-l px-2 py-2.5 text-center tabular-nums"
              :class="r.cap.remaining < 0 ? 'font-semibold text-destructive' : ''"
            >
              {{ r.cap.remaining }}h
            </div>
            <div class="border-l px-3 py-2.5">
              <StatusBadge :status="r.cap.conflict > 0 ? '阻断' : '待检查'" />
              <div v-if="r.cap.conflict > 0" class="mt-1 text-[11px] text-destructive">
                缺口 {{ r.cap.conflict }}h
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      <!-- 热力图 -->
      <ScrollArea v-else orientation="horizontal" class="w-full rounded-lg border">
        <div class="min-w-[760px]">
          <div
            class="grid grid-cols-[180px_repeat(5,minmax(110px,1fr))] border-b bg-muted/40 text-xs"
          >
            <div class="px-3 py-2 font-medium">人员 / 日期</div>
            <div v-for="d in weekDays" :key="d" class="border-l px-2 py-2 text-center">
              {{ d.slice(5) }}<span class="block text-[10px] text-muted-foreground">可用 8h</span>
            </div>
          </div>
          <div
            v-for="r in rows"
            :key="r.user.id"
            class="grid grid-cols-[180px_repeat(5,minmax(110px,1fr))] border-b text-sm last:border-b-0"
          >
            <div class="px-3 py-2.5">
              <div class="font-medium">{{ r.user.name }}</div>
              <div class="text-xs text-muted-foreground">{{ r.user.roleLabel }}</div>
            </div>
            <div
              v-for="d in weekDays"
              :key="d"
              class="flex min-h-[52px] items-center justify-center border-l text-xs tabular-nums"
              :style="
                heatStyle(
                  dailyLoad(r.user.id, d),
                  8 - (r.user.unavailableHours + r.user.opsReserveHours) / 5,
                )
              "
            >
              {{ dailyLoad(r.user.id, d) }}h
            </div>
          </div>
          <div class="flex items-center gap-3 p-3 text-xs text-muted-foreground">
            <span>图例：</span
            ><span class="inline-block size-3 rounded-sm bg-primary/20" />正常占用<span
              class="inline-block size-3 rounded-sm bg-destructive/30"
            />超出可用容量
          </div>
        </div>
      </ScrollArea>

      <!-- 冲突与预演 -->
      <div class="flex flex-col gap-3">
        <h2 class="text-sm font-semibold">容量冲突与调整预演</h2>
        <div v-if="totalConflict === 0" class="rounded-md border p-3 text-sm text-muted-foreground">
          当前无容量缺口。可点击右上角「给陈工新增 8h 任务」触发冲突并演示预演审批。
        </div>
        <Card
          v-for="r in rows.filter((x) => x.cap.conflict > 0)"
          :key="r.user.id"
          class="border-destructive/40"
        >
          <CardHeader class="pb-2">
            <div class="flex flex-wrap items-center gap-2">
              <CardTitle class="text-sm text-destructive"
                ><AlertTriangle class="mr-1 inline size-4" />{{ r.user.name }} 容量缺口
                {{ r.cap.conflict }}h</CardTitle
              ><Badge variant="outline"
                >已分配 {{ r.cap.allocated }}h / 可用
                {{ r.cap.standard - r.cap.unavailable - r.cap.reserve }}h</Badge
              >
            </div>
            <CardDescription
              >以下任务占用同一容量池；点击任务打开同一源任务。候选调整提交后需研发负责人批准，批准前不改变正式分配。</CardDescription
            >
          </CardHeader>
          <CardContent class="flex flex-col gap-3">
            <div v-for="t in r.tasks" :key="t.id" class="rounded-md border p-3 text-sm">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-xs">{{ t.id }}</span><span class="font-medium">{{
                  t.title
                }}</span
                ><StatusBadge :status="t.status" />
                <Badge variant="outline">{{ t.estimateH }}h</Badge
                ><span class="ml-auto text-xs text-muted-foreground">{{ t.source }}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  class="h-7 text-xs"
                  @click="router.push({ path: '/planning', query: { task: t.id } })"
                  >打开任务</Button
                >
              </div>
              <div class="mt-2 grid gap-2 md:grid-cols-[160px_1fr_auto]">
                <Select v-model="reassignTarget[t.id]">
                  <SelectTrigger class="h-8 text-xs"
                    ><SelectValue placeholder="预演调整到…"
                  /></SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="u in store.users.filter(
                        (u) => (u.role === 'DEV' || u.role === 'QA') && u.id !== t.ownerId,
                      )"
                      :key="u.id"
                      :value="u.id"
                      >{{ u.name }}（剩余 {{ store.capacity(u.id, week).remaining }}h）</SelectItem
                    >
                  </SelectContent>
                </Select>
                <Input
                  v-model="reassignReason[t.id]"
                  class="h-8 text-xs"
                  placeholder="调整原因（例如容量冲突协调）"
                />
                <Button size="sm" variant="outline" @click="submitReassign(t.id)"
                  >提交调整审批</Button
                >
              </div>
              <div
                v-if="previewNewOwner(t.id, r.user.id)"
                class="mt-2 rounded-md border border-dashed p-2 text-xs"
              >
                <div class="mb-1 font-medium">方案对比（预演，不生效）</div>
                <div class="grid gap-2 md:grid-cols-3">
                  <div class="rounded bg-muted/50 p-2">
                    <div class="text-muted-foreground">调整前 · {{ r.user.name }}</div>
                    占用 {{ previewNewOwner(t.id, r.user.id)!.cur.allocated }}h，剩余
                    {{ previewNewOwner(t.id, r.user.id)!.cur.remaining }}h（缺口
                    {{ previewNewOwner(t.id, r.user.id)!.cur.conflict }}h）
                  </div>
                  <div class="rounded bg-muted/50 p-2">
                    <div class="text-muted-foreground">调整后 · {{ r.user.name }}</div>
                    占用 {{ previewNewOwner(t.id, r.user.id)!.curAfter }}h，剩余
                    {{
                      store.capacity(r.user.id, week).standard -
                      store.capacity(r.user.id, week).unavailable -
                      store.capacity(r.user.id, week).reserve -
                      previewNewOwner(t.id, r.user.id)!.curAfter
                    }}h
                  </div>
                  <div
                    class="rounded p-2"
                    :class="
                      previewNewOwner(t.id, r.user.id)!.newConflict > 0
                        ? 'border border-destructive/40 text-destructive'
                        : 'bg-muted/50'
                    "
                  >
                    <div class="text-muted-foreground">
                      调整后 · {{ store.userName(reassignTarget[t.id]) }}
                    </div>
                    占用 {{ previewNewOwner(t.id, r.user.id)!.tgtAfter }}h / 可用
                    {{ previewNewOwner(t.id, r.user.id)!.tgtAvailable }}h，{{
                      previewNewOwner(t.id, r.user.id)!.newConflict > 0
                        ? `仍缺口 ${previewNewOwner(t.id, r.user.id)!.newConflict}h`
                        : '无冲突'
                    }}
                  </div>
                </div>
                <div class="mt-1 text-muted-foreground">
                  受影响需求 / 版本：{{ t.requirementId }} /
                  {{ t.versionId || '未关联版本' }}；批准后源任务及计划同步，当前正式分配不变。
                </div>
              </div>
              <ApprovalInline class="mt-2" :object-id="t.id" prefix="reassign:" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card v-if="candidatePlanPreviews.length">
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><AlertTriangle class="size-4 text-destructive" />
            计划候选资源预演（未批准，不改变正式容量）</CardTitle
          ><CardDescription
            >AI
            拆分的任务候选在计划批准前仅参与预演计算；正式已分配与任务保持不变。</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="cp in candidatePlanPreviews" :key="cp.req.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs">{{ cp.req.id }}</span><span class="font-medium">{{
                cp.req.title
              }}</span
              ><Badge variant="outline">计划候选未批准</Badge
              ><Button
                size="sm"
                variant="outline"
                class="ml-auto h-7 text-xs"
                @click="router.push(`/requirements/${cp.req.id}?stage=plan`)"
                >前往计划预演调整</Button
              >
            </div>
            <div v-for="p in cp.rows" :key="p.userId" class="mt-1 text-xs">
              正式 {{ p.name }} 占用 {{ p.formal }}h ＋ 候选 {{ p.candidate }}h ＝ 预演
              {{ p.total }}h / 可用 {{ p.available }}h，<span
                :class="p.gap > 0 ? 'font-semibold text-destructive' : ''"
                >{{ p.gap > 0 ? `预演缺口 ${p.gap}h` : '无缺口' }}</span
              >
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><Users class="size-4" /> 本周全部任务占用（2026-12-21 周）</CardTitle
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-2 text-sm">
          <div
            v-for="t in devTasks"
            :key="t.id"
            class="flex flex-wrap items-center gap-2 rounded-md border p-2.5"
          >
            <span class="font-mono text-xs">{{ t.id }}</span><span class="font-medium">{{
              t.title
            }}</span
            ><StatusBadge :status="t.status" />
            <span class="text-xs text-muted-foreground"
              >{{ store.userName(t.ownerId) }} · {{ t.estimateH }}h · {{ t.requirementId }}</span
            >
            <Button
              size="sm"
              variant="ghost"
              class="ml-auto h-7 text-xs"
              @click="router.push({ path: '/planning', query: { task: t.id } })"
              >查看源任务</Button
            >
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
