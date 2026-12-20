<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Archive, Check, History, Plus, Send, Sparkles } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import ConfirmButton from '@/components/shared/ConfirmButton.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { ReportItem } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const focus = computed(
  () => store.reports.find((r) => r.id === route.query.focus) ?? store.reports[0] ?? null,
)
function select(id: string) {
  router.replace({ query: { ...route.query, focus: id } })
}
const createOpen = ref(false)
const form = reactive({
  template: '周报' as ReportItem['template'],
  scope: '研发一组 / 应用系统 A',
  period: '2026-12-21 ~ 2026-12-27',
})
function create() {
  const res = store.createReport({ ...form })
  if (report(res)) {
    createOpen.value = false
    if (res.id) select(res.id)
  }
}
const summaryDraft = ref('')
function genAi(r: ReportItem) {
  const text =
    summaryDraft.value.trim() ||
    `截至 2026-12-20：在途需求 ${store.requirements.length} 项，门禁阻断 ${store.gates.filter((g) => g.status === '阻断').length} 项；V1.2.0 未就绪（${store.versionBlockers(store.versions[0]).length} 项阻断）；INC-001 已恢复但根因待确认。AI 摘要为候选，需人工补充与复核。`
  const res = store.generateReportCandidate(r.id, text)
  if (report(res)) summaryDraft.value = ''
}
function submit(r: ReportItem) {
  report(store.submitReport(r.id))
}
function publish(r: ReportItem) {
  report(store.publishReport(r.id))
}
function archive(r: ReportItem) {
  report(store.archiveReport(r.id))
}
const correctOpen = ref<ReportItem | null>(null)
const correctForm = reactive({ reason: '', summary: '' })
function openCorrect(r: ReportItem) {
  correctForm.reason = ''
  correctForm.summary = r.summary
  correctOpen.value = r
}
function submitCorrect() {
  if (!correctOpen.value) return
  const res = store.correctReport(correctOpen.value.id, correctForm.reason, correctForm.summary)
  if (report(res)) correctOpen.value = null
}
const facts = computed(() => {
  const v = store.versions[0]
  return [
    `在途需求 ${store.requirements.length} 项；阻断/受阻 ${store.requirements.filter((r) => r.quality === '阻断').length} 项`,
    `V1.2.0 窗口 ${v.window}，未就绪（${store.versionBlockers(v).length} 项阻断）`,
    `生产事件 ${store.incidents.length} 起，已恢复 ${store.incidents.filter((i) => i.status === '已恢复' || i.status === '已关闭').length} 起；根因问题 PRB-001 待确认`,
    `陈工本周容量占用 ${store.capacity('u-chen').allocated}h / 可用 ${store.capacity('u-chen').standard - store.capacity('u-chen').unavailable - store.capacity('u-chen').reserve}h`,
  ]
})
</script>

<template>
  <div>
    <PageHeader
      title="管理报告"
      description="按授权事实快照生成日报/周报/月报/专项；AI 摘要为候选，人工补充复核后提交审核发布；已发布报告更正保留历史版本。"
    >
      <template #actions
        ><Button size="sm" @click="createOpen = true"
          ><Plus class="size-4" /> 新建报告</Button
        ></template
      >
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>编号</TableHead><TableHead>报告标题</TableHead><TableHead>模板</TableHead
              ><TableHead>范围</TableHead><TableHead>期间</TableHead><TableHead>版本</TableHead
              ><TableHead>来源快照</TableHead><TableHead>责任</TableHead><TableHead>状态</TableHead
              ><TableHead>发布时间</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow
              v-for="r in store.reports"
              :key="r.id"
              class="cursor-pointer"
              :class="focus?.id === r.id ? 'bg-accent/50' : ''"
              @click="select(r.id)"
            >
              <TableCell class="font-mono text-xs">{{ r.id }}</TableCell><TableCell
                class="font-medium"
                >{{ r.title }}
                <Badge v-if="r.archived" variant="secondary">已归档</Badge></TableCell
              ><TableCell
                ><Badge variant="outline">{{ r.template }}</Badge></TableCell
              ><TableCell class="text-xs">{{ r.scope }}</TableCell
              ><TableCell class="text-xs">{{ r.period }}</TableCell
              ><TableCell
                ><Badge variant="secondary">{{ r.version }}</Badge></TableCell
              ><TableCell class="font-mono text-xs">{{ r.snapshot }}</TableCell
              ><TableCell class="text-xs">{{ store.userName(r.ownerId) }}</TableCell>
              <TableCell><StatusBadge :status="r.status" /></TableCell
              ><TableCell class="text-xs tabular-nums">{{ r.publishedAt || '—' }}</TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="ghost" @click.stop="select(r.id)"
                  >查看</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState
          v-if="!store.reports.length"
          class="m-4"
          title="暂无管理报告"
          description="点击新建报告创建草稿。"
        />
      </div>

      <Card v-if="focus">
        <CardHeader class="pb-3">
          <div class="flex flex-wrap items-center gap-2">
            <CardTitle class="text-base">{{ focus.id }} · {{ focus.title }}</CardTitle
            ><StatusBadge :status="focus.status" /><Badge variant="outline">{{
              focus.template
            }}</Badge
            ><Badge variant="secondary">{{ focus.version }}</Badge
            ><Badge v-if="focus.archived" variant="secondary">已归档</Badge>
          </div>
          <CardDescription
            >范围 {{ focus.scope }} · 期间 {{ focus.period }} · 来源快照 {{ focus.snapshot }} · 责任
            {{ store.userName(focus.ownerId) }} · 发布
            {{ focus.publishedAt || '未发布' }}</CardDescription
          >
        </CardHeader>
        <CardContent class="flex flex-col gap-4 text-sm">
          <div v-if="focus.correctionNote" class="rounded-md border border-dashed p-3 text-xs">
            <span class="font-medium">授权更正说明：</span
            >{{ focus.correctionNote }}（原版本内容保留在历史记录中）
          </div>
          <div class="grid gap-3 md:grid-cols-2">
            <div class="rounded-md border p-3">
              <div class="mb-1 text-xs text-muted-foreground">
                事实数据（固定快照 {{ focus.snapshot }}）
              </div>
              <ul class="list-disc space-y-0.5 pl-4 text-xs">
                <li v-for="f in facts" :key="f">{{ f }}</li>
              </ul>
            </div>
            <div class="rounded-md border p-3">
              <div class="mb-1 text-xs text-muted-foreground">AI 摘要候选</div>
              <div class="text-sm leading-relaxed">{{ focus.summary }}</div>
              <div class="mt-1 text-xs text-destructive">
                AI 推断/候选不作为事实认定，需人工复核。
              </div>
            </div>
            <div class="rounded-md border p-3">
              <div class="mb-1 text-xs text-muted-foreground">预测（非正式认定）</div>
              <div class="text-xs">
                按当前阻断推断 V1.2.0
                按期风险高；若门禁/授权状态变化需重新评估，不写入正式版本考核认定。
              </div>
            </div>
            <div class="rounded-md border p-3">
              <div class="mb-1 text-xs text-muted-foreground">建议与缺证</div>
              <div class="text-xs">
                建议：优先处置 REQ-2026-001 阻断疑问与 REQ-2026-003 Review 整改。缺证：UAT
                业务确认证据缺失、ITSM 正式授权编号未生成、AI 提效耗时未测量。
              </div>
            </div>
          </div>

          <div class="rounded-md border border-dashed p-3">
            <div class="mb-2 text-sm font-medium">人工补充 / 生成 AI 摘要候选</div>
            <Textarea
              v-model="summaryDraft"
              rows="2"
              class="text-sm"
              placeholder="可填写人工补充或留空使用默认模拟摘要"
              :disabled="focus.status === '已发布' || focus.status === '已更正'"
            />
            <div class="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                :disabled="focus.status === '已发布' || focus.status === '已更正'"
                @click="genAi(focus)"
                ><Sparkles class="size-4" /> 生成 AI 摘要候选</Button
              >
              <Button
                v-if="focus.status === '草稿'"
                size="sm"
                variant="outline"
                @click="submit(focus)"
                ><Send class="size-4" /> 提交审核</Button
              >
              <ConfirmButton
                v-if="focus.status === '待审核'"
                title="确认审核发布管理报告？"
                :description="`将发布 ${focus.id} ${focus.version}（来源快照 ${focus.snapshot}）；发布后不可直接覆盖，修改须走授权更正并保留历史版本。`"
                confirm-label="审核发布"
                variant="default"
                :disabled="focus.status !== '待审核'"
                @confirm="publish(focus)"
                ><Check class="size-4" /> 审核发布（需研发负责人）</ConfirmButton
              >
              <Button
                size="sm"
                variant="outline"
                :disabled="
                  (focus.status !== '已发布' && focus.status !== '已更正') || focus.archived
                "
                @click="openCorrect(focus)"
                >授权更正</Button
              >
              <Button
                size="sm"
                variant="outline"
                :disabled="
                  (focus.status !== '已发布' && focus.status !== '已更正') || focus.archived
                "
                @click="archive(focus)"
                ><Archive class="size-4" /> 归档</Button
              >
              <span class="self-center text-xs text-muted-foreground"
                >当前状态：{{ focus.status }}；草稿不可直接发布，已发布不可直接覆盖。</span
              >
            </div>
          </div>

          <div class="rounded-md border p-3">
            <div class="mb-2 flex items-center gap-2 text-sm font-medium">
              <History class="size-4" /> 版本与操作历史
            </div>
            <div
              v-for="(h, i) in focus.history ?? []"
              :key="i"
              class="border-l-2 py-1 pl-3 text-xs"
            >
              <span class="font-medium">{{ h.action }}</span> · {{ h.actor }} · {{ h.at }}
              <div class="text-muted-foreground">{{ h.detail }}</div>
            </div>
            <div v-if="!(focus.history ?? []).length" class="text-xs text-muted-foreground">
              暂无历史
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Dialog v-model:open="createOpen">
      <DialogContent class="flex max-h-[90vh] max-w-md flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>新建管理报告</DialogTitle
          ><DialogDescription
            >新报告为草稿，基于固定授权输入生成；不会自动发布。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3">
            <div class="grid gap-1.5">
              <Label>模板</Label
              ><Select v-model="form.template"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem value="日报">日报</SelectItem
                  ><SelectItem value="周报">周报</SelectItem
                  ><SelectItem value="月报">月报</SelectItem
                  ><SelectItem value="专项">专项</SelectItem></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5"><Label>范围</Label><Input v-model="form.scope" /></div>
            <div class="grid gap-1.5"><Label>期间</Label><Input v-model="form.period" /></div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="createOpen = false">取消</Button
          ><Button @click="create">创建草稿</Button></DialogFooter
        >
      </DialogContent>
    </Dialog>

    <Dialog
      :open="!!correctOpen"
      @update:open="
        (val) => {
          if (!val) correctOpen = null
        }
      "
    >
      <DialogContent class="flex max-h-[90vh] max-w-lg flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>报告授权更正</DialogTitle
          ><DialogDescription
            >更正将生成新版本并保留原版本与来源快照；必须填写更正原因与授权依据。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3">
            <div class="grid gap-1.5">
              <Label>更正原因与授权依据</Label
              ><Textarea
                v-model="correctForm.reason"
                rows="2"
                placeholder="例如：事实快照补充新验证证据，经研发负责人授权更正"
              />
            </div>
            <div class="grid gap-1.5">
              <Label>更正后的摘要</Label><Textarea v-model="correctForm.summary" rows="4" />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="correctOpen = null">取消</Button
          ><Button @click="submitCorrect">确认更正</Button></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
