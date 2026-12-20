<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { AlertTriangle, Check, CircleSlash, History, RefreshCw, Sparkles, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { AiTask, AiType } from '@/types/workspace'

const props = defineProps<{
  targetType: AiTask['targetType']
  targetId: string
  quickTypes: { type: AiType; label: string }[]
}>()

const store = useWorkspaceData()

const tasks = computed(() =>
  store.aiTasks.filter((t) => t.targetType === props.targetType && t.targetId === props.targetId),
)
const activeId = ref<string>('')
let prevTopId = ''
watch(
  tasks,
  (list) => {
    const top = list[0]?.id ?? ''
    if (top && top !== prevTopId) activeId.value = top
    else if (!list.some((t) => t.id === activeId.value)) activeId.value = top
    prevTopId = top
  },
  { immediate: true },
)
const active = computed(() => tasks.value.find((t) => t.id === activeId.value) ?? null)

const selected = ref<string[]>([])
watch(
  active,
  (t) => {
    selected.value = t ? t.outputs.filter((o) => !o.adopted).map((o) => o.id) : []
  },
  { immediate: true },
)

const expired = computed(() => (active.value ? store.isAiExpired(active.value) : false))
const existing = computed(() => new Set(tasks.value.map((t) => t.type)))

function run(type: AiType, mode?: 'failed' | 'cancelled') {
  const res = mode
    ? store.simulateTerminalAi(type, props.targetType, props.targetId, mode)
    : store.runAi(type, props.targetType, props.targetId)
  report(res)
  if (res.ok) activeId.value = store.aiTasks[0]?.id ?? ''
  if (mode) activeId.value = store.aiTasks[0]?.id ?? ''
}

function adopt(ids?: string[]) {
  if (!active.value) return
  const list = ids ?? selected.value
  if (!list.length) {
    report({ ok: false, message: '请选择要采纳的候选' })
    return
  }
  report(store.adoptAi(active.value.id, list))
}

const editingId = ref<string | null>(null)
const editTitle = ref('')
const editDetail = ref('')
const editAfter = ref('')
function startEdit(o: { id: string; title: string; detail: string; after?: string }) {
  editingId.value = o.id
  editTitle.value = o.title
  editDetail.value = o.detail
  editAfter.value = o.after ?? ''
}
function saveEdit(o: { id: string }) {
  if (!active.value) return
  const patch: { title?: string; detail?: string; after?: string } = {
    title: editTitle.value,
    detail: editDetail.value,
  }
  if (editAfter.value) patch.after = editAfter.value
  const res = store.editAiOutput(active.value.id, o.id, patch)
  if (report(res)) editingId.value = null
}

const rejectReason = ref('')
function reject() {
  if (!active.value) return
  const res = store.rejectAi(active.value.id, rejectReason.value)
  report(res)
  if (res.ok) rejectReason.value = ''
}

function toggle(id: string) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((x) => x !== id)
    : [...selected.value, id]
}

function expiredLabel(t: AiTask) {
  return store.isAiExpired(t)
}
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">
    <div class="flex flex-col gap-3">
      <Card>
        <CardHeader class="pb-3">
          <CardTitle class="flex items-center gap-2 text-sm"
            ><Sparkles class="size-4" /> AI 快捷操作</CardTitle
          >
          <CardDescription>模拟响应；仅生成候选，不代替审批、门禁或业务验证。</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-2">
          <Button
            v-for="q in quickTypes"
            :key="q.type"
            variant="outline"
            size="sm"
            class="justify-start"
            @click="run(q.type)"
          >
            <Sparkles class="size-4" />
            {{ q.label }}
            <Badge v-if="existing.has(q.type)" variant="secondary" class="ml-auto text-[10px]"
              >已有记录</Badge
            >
          </Button>
          <div class="flex items-center gap-1 pt-1">
            <Button
              variant="ghost"
              size="sm"
              class="h-7 px-2 text-xs text-muted-foreground"
              @click="run(quickTypes[0].type, 'failed')"
              >模拟失败</Button
            >
            <Button
              variant="ghost"
              size="sm"
              class="h-7 px-2 text-xs text-muted-foreground"
              @click="run(quickTypes[0].type, 'cancelled')"
              >模拟取消</Button
            >
          </div>
        </CardContent>
      </Card>
      <div class="flex flex-col gap-1">
        <div class="px-1 text-xs font-medium text-muted-foreground">
          AI 工作记录（{{ tasks.length }}）
        </div>
        <button
          v-for="t in tasks"
          :key="t.id"
          class="flex flex-col gap-1 rounded-md border px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
          :class="activeId === t.id ? 'bg-accent' : 'bg-card'"
          @click="activeId = t.id"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="truncate font-medium">{{ t.title }}</span>
            <StatusBadge
              :status="
                t.decision === 'pending'
                  ? t.status === 'completed'
                    ? '待确认'
                    : t.status === 'failed'
                      ? '失败'
                      : '已取消'
                  : t.decision === 'adopted'
                    ? '已采纳'
                    : t.decision === 'partial'
                      ? '部分采纳'
                      : t.decision === 'rejected'
                        ? '已驳回'
                        : '已过期'
              "
            />
          </div>
          <div class="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{{ t.id }}</span>
            <span>输入 {{ t.inputVersion }}</span>
            <span v-if="expiredLabel(t)" class="text-destructive">已过期</span>
          </div>
        </button>
        <EmptyState
          v-if="!tasks.length"
          title="当前对象暂无 AI 记录"
          description="选择上方快捷操作运行模拟任务。"
        />
      </div>
    </div>

    <div v-if="active" class="flex min-w-0 flex-col gap-3">
      <Card>
        <CardHeader>
          <div class="flex flex-wrap items-center gap-2">
            <CardTitle class="text-base">{{ active.title }}</CardTitle>
            <Badge variant="outline">{{ active.id }}</Badge>
            <StatusBadge
              :status="
                active.status === 'completed'
                  ? '已完成'
                  : active.status === 'failed'
                    ? '失败'
                    : active.status === 'cancelled'
                      ? '已取消'
                      : '进行中'
              "
            />
            <StatusBadge
              v-if="active.decision !== 'pending'"
              :status="
                active.decision === 'adopted'
                  ? '已采纳'
                  : active.decision === 'partial'
                    ? '部分采纳'
                    : active.decision === 'rejected'
                      ? '已驳回'
                      : '已过期'
              "
            />
          </div>
          <CardDescription>
            对象 {{ active.targetId }} · 阶段 {{ active.stageLabel }} · 输入版本
            {{ active.inputVersion }} · 执行人 {{ active.actorName }} · {{ active.createdAt }}
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-3">
          <div
            v-if="expired"
            class="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
          >
            <AlertTriangle class="mt-0.5 size-4 text-destructive" />
            <div>
              <div class="font-medium">输入版本已变化，候选已过期</div>
              <div class="text-muted-foreground">
                当前版本 {{ store.contextVersion(active) }}，原输入
                {{ active.inputVersion }}。禁止直接采纳，请依据新版本重新执行。
              </div>
            </div>
          </div>
          <div
            v-if="active.status === 'failed' || active.status === 'cancelled'"
            class="rounded-md border p-3 text-sm text-muted-foreground"
          >
            {{ active.note }}
            <div class="mt-2">
              <Button size="sm" variant="outline" @click="run(active.type)"
                ><RefreshCw class="size-4" /> 重试</Button
              >
            </div>
          </div>
          <div v-if="active.decision === 'rejected'" class="rounded-md border p-3 text-sm">
            <span class="font-medium">人工驳回原因：</span>{{ active.rejectReason }}
          </div>
          <div class="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span class="font-medium text-foreground">合法输入材料：</span>
            <Badge v-for="m in active.materials" :key="m" variant="secondary">{{ m }}</Badge>
            <Badge variant="outline" class="ml-auto">用途/策略：原型模拟 · 仅候选</Badge>
          </div>
          <div class="flex flex-wrap gap-2">
            <span class="text-xs text-muted-foreground">缺证提示：</span>
            <span
              v-if="active.outputs.every((o) => !o.gaps.length)"
              class="text-xs text-muted-foreground"
              >未识别额外缺证，仍以源依据为准</span
            >
            <Badge
              v-for="g in [...new Set(active.outputs.flatMap((o) => o.gaps))]"
              :key="g"
              variant="outline"
              class="text-xs"
              >{{ g }}</Badge
            >
          </div>
        </CardContent>
      </Card>

      <Card v-for="o in active.outputs" :key="o.id">
        <CardHeader class="pb-2">
          <div class="flex items-start gap-2">
            <Checkbox
              v-if="active.status === 'completed' && active.decision !== 'rejected' && !expired"
              :model-value="selected.includes(o.id)"
              :disabled="o.adopted"
              @update:model-value="toggle(o.id)"
            />
            <div class="min-w-0 flex-1">
              <CardTitle class="text-sm">{{ o.title }}</CardTitle>
              <CardDescription class="mt-1">{{ o.detail }}</CardDescription>
            </div>
            <Badge v-if="o.adopted" variant="default">已采纳</Badge>
            <Badge v-if="o.edited" variant="secondary">已人工编辑</Badge>
            <Button
              v-if="
                editingId !== o.id &&
                active.status === 'completed' &&
                !o.adopted &&
                active.decision !== 'rejected' &&
                !expired
              "
              size="sm"
              variant="outline"
              class="h-7 text-xs"
              @click="startEdit(o)"
              >编辑候选</Button
            >
          </div>
        </CardHeader>
        <CardContent class="flex flex-col gap-2 text-xs">
          <template v-if="editingId === o.id">
            <div class="flex flex-col gap-2 rounded-md border border-dashed p-3">
              <label class="text-muted-foreground">候选标题</label>
              <Input v-model="editTitle" class="h-8 text-sm" />
              <label class="text-muted-foreground"
                >候选内容（人工修改将保留编辑标记并随采纳进入源草稿）</label
              >
              <Textarea v-model="editDetail" rows="3" class="text-sm" />
              <template v-if="o.after !== undefined">
                <label class="text-muted-foreground">差异后文本（规格/差异候选）</label>
                <Textarea v-model="editAfter" rows="2" class="text-sm" />
              </template>
              <div class="flex gap-2">
                <Button size="sm" class="h-7 text-xs" @click="saveEdit(o)">保存修改</Button>
                <Button size="sm" variant="outline" class="h-7 text-xs" @click="editingId = null"
                  >取消编辑</Button
                >
              </div>
            </div>
          </template>
          <template v-else>
            <div class="text-sm">{{ o.detail }}</div>
          </template>
          <div v-if="o.before || o.after" class="grid gap-2 md:grid-cols-2">
            <div class="rounded-md border bg-muted/40 p-2">
              <div class="mb-1 font-medium text-muted-foreground">变更前</div>
              <div class="-mx-1 rounded bg-destructive/10 px-1 py-0.5 text-destructive">
                {{ o.before }}
              </div>
            </div>
            <div class="rounded-md border p-2">
              <div class="mb-1 font-medium text-muted-foreground">候选（变更后）</div>
              <div class="-mx-1 rounded bg-primary/10 px-1 py-0.5">
                {{ editingId === o.id ? editAfter : o.after }}
              </div>
            </div>
          </div>
          <div class="flex flex-wrap gap-1">
            <span class="text-muted-foreground">引用来源：</span>
            <Badge v-for="s in o.sources" :key="s" variant="secondary">{{ s }}</Badge>
          </div>
          <div v-if="o.facts.length">
            <span class="text-muted-foreground">事实：</span>{{ o.facts.join('；') }}
          </div>
          <div v-if="o.assumptions.length">
            <span class="text-muted-foreground">假设：</span>{{ o.assumptions.join('；') }}
          </div>
          <div v-if="o.gaps.length" class="text-destructive">
            <span class="text-muted-foreground">缺证：</span>{{ o.gaps.join('；') }}
          </div>
        </CardContent>
      </Card>
      <EmptyState
        v-if="active.status === 'completed' && !active.outputs.length"
        title="未生成候选"
        description="本次模拟任务没有可采纳内容。"
      />

      <Card v-if="active.status === 'completed'">
        <CardContent class="flex flex-col gap-3 pt-4">
          <div
            v-if="active.decision === 'pending' && !expired"
            class="flex flex-wrap items-center gap-2"
          >
            <Button size="sm" :disabled="!selected.length" @click="adopt()"
              ><Check class="size-4" /> 采纳所选（{{ selected.length }}）</Button
            >
            <Button
              size="sm"
              variant="outline"
              @click="adopt(active.outputs.filter((o) => !o.adopted).map((o) => o.id))"
              >采纳全部</Button
            >
            <span class="text-xs text-muted-foreground"
              >采纳只进入源草稿，正式生效另走源流程。</span
            >
          </div>
          <div
            v-if="active.decision !== 'adopted' && active.decision !== 'partial'"
            class="flex flex-col gap-2 sm:flex-row"
          >
            <Textarea
              v-model="rejectReason"
              rows="2"
              placeholder="驳回原因（人工拒绝需记录原因）"
              class="min-h-8 flex-1"
            />
            <Button size="sm" variant="outline" @click="reject"><X class="size-4" /> 驳回</Button>
          </div>
          <div
            v-if="active.decision === 'adopted' || active.decision === 'partial'"
            class="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <History class="size-4" /> 人工确认：{{ active.note }}；源对象草稿已更新，历史保留。
          </div>
          <div v-if="expired" class="flex items-center gap-2 text-xs text-muted-foreground">
            <CircleSlash class="size-4" /> 过期候选不可采纳；请重新执行以基于当前版本生成候选。
          </div>
        </CardContent>
      </Card>
    </div>
    <EmptyState
      v-else
      title="尚无选中记录"
      description="点击左侧快捷操作运行模拟任务，或选择一条历史记录查看结果。"
    />
  </div>
</template>
