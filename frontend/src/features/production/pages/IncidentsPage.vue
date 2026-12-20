<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Activity, ExternalLink, Plus, Sparkles } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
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

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const timelineText = ref('')
const recoverEvidence = ref('')
const statusNote = ref('')
const createOpen = ref(false)
const form = reactive({
  title: '',
  systemId: 'sys-a',
  service: '批量任务服务',
  source: '监控告警（模拟）',
  level: '一般',
  impact: '',
  potentialImpact: '',
})
function select(id: string) {
  router.replace({ query: { ...route.query, focus: id } })
}
function clear() {
  const q = { ...route.query }
  delete q.focus
  router.replace({ query: q })
}
const focus = computed(
  () => store.incidents.find((i) => i.id === route.query.focus) ?? store.incidents[0] ?? null,
)
const isFocused = computed(() => Boolean(route.query.focus))
function addTimeline() {
  if (!focus.value) return
  if (report(store.addIncidentTimeline(focus.value.id, timelineText.value))) timelineText.value = ''
}
function recover() {
  if (!focus.value) return
  if (report(store.recoverIncident(focus.value.id, recoverEvidence.value)))
    recoverEvidence.value = ''
}
const confirmNote = ref('恢复证据已核实，确认全部恢复')
function confirmRecovery() {
  if (!focus.value) return
  report(store.verifyIncidentRecovery(focus.value.id, confirmNote.value))
}
function setStatus(status: '响应中' | '部分恢复' | '已关闭') {
  if (!focus.value) return
  if (
    report(
      store.updateIncidentStatus(
        focus.value.id,
        status,
        statusNote.value || `${status}（模拟登记）`,
      ),
    )
  )
    statusNote.value = ''
}
function createIncident() {
  const res = store.applyIncident({ ...form })
  if (report(res)) {
    createOpen.value = false
    form.title = ''
    form.impact = ''
    form.potentialImpact = ''
    const last = store.incidents[store.incidents.length - 1]
    if (last) select(last.id)
  }
}
const latestAi = computed(() =>
  focus.value
    ? (store.aiTasks.find((t) => t.targetId === focus.value!.id && t.title.includes('时间线')) ??
      null)
    : null,
)
function runAssist() {
  if (!focus.value) return
  report(store.runIncidentAssist(focus.value.id))
}
function adoptHypothesis(text: string) {
  if (!focus.value) return
  const pid = focus.value.relatedProblemIds[0] ?? store.problems[0]?.id
  if (!pid) {
    report({ ok: false, message: '请先创建关联生产问题' })
    return
  }
  report(store.addHypothesis(pid, text))
}
</script>

<template>
  <div>
    <PageHeader
      title="生产事件"
      description="登记、响应、升级、部分/全部恢复与确认；事件恢复不直接关闭根因问题，生产反馈可形成新的修复需求。"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="router.push('/production/problems')"
          >生产问题</Button
        >
        <Button variant="outline" size="sm" @click="router.push('/production/maintenance')"
          >生产维护</Button
        >
        <Button size="sm" :disabled="!store.can('incident.manage')" @click="createOpen = true"
          ><Plus class="size-4" /> 登记生产事件</Button
        >
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>编号</TableHead><TableHead>事件</TableHead><TableHead>系统/服务</TableHead
              ><TableHead>来源</TableHead><TableHead>发生 / 发现</TableHead
              ><TableHead>等级</TableHead><TableHead>影响范围</TableHead
              ><TableHead>负责人</TableHead><TableHead>状态</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow
              v-for="i in store.incidents"
              :key="i.id"
              class="cursor-pointer"
              :class="focus?.id === i.id ? 'bg-accent/50' : ''"
              @click="select(i.id)"
            >
              <TableCell class="font-mono text-xs">{{ i.id }}</TableCell>
              <TableCell class="font-medium">{{ i.title }}</TableCell>
              <TableCell class="text-xs"
                >{{ store.systemName(i.systemId) }} / {{ i.service }}</TableCell
              >
              <TableCell class="text-xs">{{ i.source }}</TableCell>
              <TableCell class="text-xs tabular-nums"
                >{{ i.occurredAt }}<br />{{ i.foundAt }}</TableCell
              >
              <TableCell><StatusBadge :status="i.level" /></TableCell>
              <TableCell class="max-w-[220px] text-xs">{{ i.impact }}</TableCell>
              <TableCell>{{ store.userName(i.ownerId) }}</TableCell>
              <TableCell><StatusBadge :status="i.status" /></TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="ghost" @click.stop="select(i.id)"
                  >详情</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState
          v-if="!store.incidents.length"
          class="m-4"
          title="暂无生产事件"
          description="点击「登记生产事件」创建合成事件。"
        />
      </div>

      <div v-if="focus" class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader class="pb-3">
            <div class="flex flex-wrap items-center gap-2">
              <CardTitle class="text-base">{{ focus.id }} · {{ focus.title }}</CardTitle
              ><StatusBadge :status="focus.status" /><Badge variant="outline">{{
                focus.level
              }}</Badge
              ><Button v-if="isFocused" size="sm" variant="ghost" class="ml-auto" @click="clear"
                >收起</Button
              >
            </div>
            <CardDescription
              >{{ store.systemName(focus.systemId) }} / {{ focus.service }} · 负责人
              {{ store.userName(focus.ownerId) }} · 来源 {{ focus.source }}</CardDescription
            >
          </CardHeader>
          <CardContent class="flex flex-col gap-4 text-sm">
            <div class="grid gap-3 md:grid-cols-2">
              <div class="rounded-md border p-3">
                <div class="text-xs text-muted-foreground">实际影响（已确认）</div>
                {{ focus.impact }}
                <div class="mt-1 text-xs text-muted-foreground">
                  合成示例，实际根因及金额不自动认定
                </div>
              </div>
              <div class="rounded-md border p-3">
                <div class="text-xs text-muted-foreground">潜在影响（AI 辅助提示，缺证）</div>
                {{ focus.potentialImpact }}
                <div class="mt-1 text-xs text-destructive">潜在影响未有确证，不作为正式结论</div>
              </div>
            </div>
            <div>
              <div class="mb-2 font-medium">响应时间线</div>
              <div
                v-for="(t, idx) in focus.timeline"
                :key="idx"
                class="border-l-2 py-1 pl-3 text-sm"
              >
                <span class="text-xs tabular-nums text-muted-foreground">{{ t.at }}</span> ·
                <span class="font-medium">{{ t.actor }}</span> · {{ t.action }}：{{ t.detail }}
              </div>
              <div class="mt-2 flex flex-col gap-2 sm:flex-row">
                <Input
                  v-model="timelineText"
                  class="h-8 text-xs"
                  placeholder="登记响应/升级/恢复进展（运维人员）"
                /><Button size="sm" :disabled="!store.can('incident.manage')" @click="addTimeline"
                  >登记时间线</Button
                >
              </div>
              <div class="mt-2 flex flex-col gap-2 sm:flex-row">
                <Input
                  v-model="statusNote"
                  class="h-8 text-xs"
                  placeholder="状态变更说明/证据（部分恢复、关闭确认等）"
                /><Button
                  size="sm"
                  variant="outline"
                  :disabled="!store.can('incident.manage')"
                  @click="setStatus('响应中')"
                  >响应中</Button
                ><Button
                  size="sm"
                  variant="outline"
                  :disabled="!store.can('incident.manage')"
                  @click="setStatus('部分恢复')"
                  >部分恢复</Button
                ><Button
                  size="sm"
                  variant="outline"
                  :disabled="!store.can('incident.manage')"
                  @click="setStatus('已关闭')"
                  >关闭事件</Button
                >
              </div>
              <p class="mt-1 text-xs text-muted-foreground">
                仅全部恢复后可关闭事件；关闭事件不等于关闭根因问题。当前角色：{{
                  store.currentUser.name
                }}
                · {{ store.currentUser.roleLabel }}。
              </p>
            </div>
            <div class="rounded-md border p-3">
              <div class="mb-2 font-medium">恢复证据与独立确认</div>
              <div v-if="focus.recoveryEvidence" class="mb-2 rounded-md border p-2 text-xs">
                <Badge variant="secondary"
                  >恢复证据（登记人 {{ focus.recoveryProposedBy || '韩立' }}）</Badge
                >
                {{ focus.recoveryEvidence }}
                <div v-if="focus.recoveryConfirmedBy" class="mt-1 text-muted-foreground">
                  确认人：{{ store.userName(focus.recoveryConfirmedBy) }} ·
                  {{ focus.recoveryConfirmedAt }}（已恢复）
                </div>
                <div v-else class="mt-1 text-destructive">
                  待独立确认人确认（登记人不得确认本人提交的恢复）
                </div>
              </div>
              <div class="flex flex-col gap-2 sm:flex-row">
                <Textarea
                  v-model="recoverEvidence"
                  rows="2"
                  class="min-h-8 flex-1 text-xs"
                  placeholder="恢复证据（合成）：积压补跑成功、监控平稳、受影响的核对结果"
                /><Button
                  size="sm"
                  :disabled="
                    !store.can('incident.manage') ||
                    focus.status === '待确认恢复' ||
                    focus.status === '已恢复' ||
                    focus.status === '已关闭'
                  "
                  @click="recover"
                  >提交恢复证据（待确认）</Button
                >
              </div>
              <div
                v-if="focus.status === '待确认恢复'"
                class="mt-2 flex flex-col gap-2 rounded-md border border-dashed p-2 sm:flex-row"
              >
                <Input
                  v-model="confirmNote"
                  class="h-8 flex-1 text-xs"
                  placeholder="独立确认说明"
                />
                <Button size="sm" :disabled="false" @click="confirmRecovery"
                  >确认全部恢复（独立确认人）</Button
                >
              </div>
              <p class="mt-2 text-xs text-muted-foreground">
                支持部分恢复、待确认恢复与全部恢复；实际恢复需证据及确认人。事件恢复不等于根因问题关闭，关联根因问题见右侧，事件关闭后仍保留未解决生产问题关联。
              </p>
            </div>
          </CardContent>
        </Card>
        <aside class="flex flex-col gap-4">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="flex items-center gap-2 text-sm"
                ><Sparkles class="size-4" /> AI 时间线与假设（模拟）</CardTitle
              ><CardDescription
                >只整理已有记录并给出假设候选，不自动认定根因与金额。</CardDescription
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <Button
                size="sm"
                variant="outline"
                :disabled="!store.can('ai.run')"
                @click="runAssist"
                ><Sparkles class="size-4" /> 生成时间线与假设候选</Button
              >
              <template v-if="latestAi">
                <div
                  v-for="o in latestAi.outputs"
                  :key="o.id"
                  class="rounded-md border p-2.5 text-xs"
                >
                  <div class="font-medium text-foreground">{{ o.title }}</div>
                  <div class="mt-1 text-muted-foreground">{{ o.detail }}</div>
                  <div v-if="o.gaps.length" class="mt-1 text-destructive">
                    缺证：{{ o.gaps.join('；') }}
                  </div>
                  <Button
                    v-if="o.title.includes('假设')"
                    size="sm"
                    variant="outline"
                    class="mt-2 h-7 text-xs"
                    :disabled="!store.can('production.rootcause')"
                    @click="
                      adoptHypothesis(
                        `${o.title.replace('（待人工确认，不自动认定）', '')}：${o.detail}`,
                      )
                    "
                    >补充为问题根因假设</Button
                  >
                  <div class="mt-1 text-[11px] text-muted-foreground">
                    {{ latestAi.id }} · 输入 {{ latestAi.inputVersion }} · 需研发/版本负责人确认假设
                  </div>
                </div>
              </template>
              <div v-else class="text-xs text-muted-foreground">尚无 AI 记录</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="flex items-center gap-2 text-sm"
                ><Activity class="size-4" /> 关联问题</CardTitle
              ></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="pid in focus.relatedProblemIds"
                :key="pid"
                class="flex items-center justify-between rounded-md border p-2.5 text-left hover:bg-accent"
                @click="router.push({ path: '/production/problems', query: { focus: pid } })"
              >
                <span class="font-medium">{{ pid }}</span><ExternalLink class="size-3.5" />
              </button>
              <div v-if="!focus.relatedProblemIds.length" class="text-xs text-muted-foreground">
                未关联问题
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="text-sm">应急维护与复盘</CardTitle></CardHeader
            >
            <CardContent class="flex flex-col gap-2 text-sm">
              <Button
                size="sm"
                variant="outline"
                @click="
                  router.push({ path: '/production/maintenance', query: { focus: 'OPS-001' } })
                "
                >查看应急维护 OPS-001</Button
              >
              <Button size="sm" variant="outline" @click="router.push('/production/retro')"
                >前往复盘与改进</Button
              >
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>

    <Dialog v-model:open="createOpen">
      <DialogContent class="flex max-h-[90vh] max-w-lg flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>登记生产事件（合成示例）</DialogTitle
          ><DialogDescription
            >登记后状态为「已登记」；响应/恢复/关闭分别留痕，不自动认定根因或金额。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>事件标题</Label
              ><Input v-model="form.title" placeholder="例如 对账批量任务失败（模拟）" />
            </div>
            <div class="grid gap-1.5">
              <Label>应用系统</Label
              ><Select v-model="form.systemId"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem v-for="s in store.systems" :key="s.id" :value="s.id">{{
                    s.name
                  }}</SelectItem></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5"><Label>服务</Label><Input v-model="form.service" /></div>
            <div class="grid gap-1.5"><Label>来源</Label><Input v-model="form.source" /></div>
            <div class="grid gap-1.5">
              <Label>等级</Label
              ><Select v-model="form.level"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem value="一般">一般</SelectItem
                  ><SelectItem value="严重">严重</SelectItem
                  ><SelectItem value="提示">提示</SelectItem></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>实际影响</Label
              ><Textarea
                v-model="form.impact"
                rows="2"
                placeholder="已确认的影响范围与时长（合成）"
              />
            </div>
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>潜在影响（可选，标注缺证）</Label
              ><Textarea
                v-model="form.potentialImpact"
                rows="2"
                placeholder="潜在影响未确证，不作为正式结论"
              />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="createOpen = false">取消</Button
          ><Button :disabled="!store.can('incident.manage')" @click="createIncident"
            >登记事件</Button
          ></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
