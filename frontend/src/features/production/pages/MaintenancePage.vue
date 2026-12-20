<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Check, Plus, RefreshCw } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import ApprovalInline from '@/features/collaboration/components/ApprovalInline.vue'
import ConfirmButton from '@/components/shared/ConfirmButton.vue'
import AiWorkbench from '@/features/ai/components/AiWorkbench.vue'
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
const focus = computed(
  () => store.maintenances.find((m) => m.id === route.query.focus) ?? store.maintenances[0] ?? null,
)
function select(id: string) {
  router.replace({ query: { ...route.query, focus: id } })
}
const scriptDraft = ref('')
const execNote = ref('参数调整已执行并验证，批量任务恢复；记录于模拟 Runbook')
const verifyNote = ref('技术、业务、数据验证通过：并发参数生效值 8，积压批次处理正常')
const gate = computed(
  () =>
    store.gates.find((g) => g.compute === 'maintenance-review' && g.objectId === focus.value?.id) ??
    null,
)

function saveScript() {
  if (!focus.value) return
  if (report(store.updateMaintenanceScript(focus.value.id, scriptDraft.value)))
    scriptDraft.value = ''
}
function recheck() {
  if (!focus.value) return
  report(store.recheckMaintenanceReview(focus.value.id))
}
function execute(outcome: '执行成功' | '部分成功' | '执行失败') {
  if (!focus.value) return
  report(store.executeMaintenance(focus.value.id, outcome, execNote.value))
}
function verify() {
  if (!focus.value) return
  report(store.verifyMaintenance(focus.value.id, verifyNote.value))
}
const rollbackNote = ref('已按回退步骤恢复参数原值 4，并补偿失败批次；恢复验证完成前不关闭')
function rollback() {
  if (!focus.value) return
  report(store.rollbackMaintenance(focus.value.id, rollbackNote.value))
}
function close() {
  if (!focus.value) return
  report(store.closeMaintenance(focus.value.id))
}
const applyOpen = ref(false)
const applyForm = reactive({
  title: '',
  scope: '应用系统 A / 批量任务服务',
  type: '参数维护' as '参数维护' | '数据修复' | '应急维护',
  reason: '',
  risk: '中' as '高' | '中' | '低',
  window: '2026-12-23 02:00–03:00',
  script: '-- 合成示例脚本，不可执行\n-- 示例：调整演示参数并记录恢复值',
})
function submitApply() {
  const res = store.applyMaintenance({ ...applyForm })
  if (report(res)) {
    applyOpen.value = false
    applyForm.title = ''
    applyForm.reason = ''
    const last = store.maintenances[store.maintenances.length - 1]
    if (last) select(last.id)
  }
}
const execGate = computed(
  () => store.gates.find((g) => g.objectId === focus.value?.id && g.id.endsWith('-EXEC')) ?? null,
)
</script>

<template>
  <div>
    <PageHeader
      title="生产维护"
      description="申请/影响 → 方案与脚本 → 独立复核与 ITSM → 授权 → 模拟执行 → 验证；脚本为合成示例，不执行任何生产 SQL。"
    >
      <template #actions
        ><Button variant="outline" size="sm" @click="router.push('/production/incidents')"
          >生产事件</Button
        ><Button size="sm" :disabled="!store.can('maintenance.apply')" @click="applyOpen = true"
          ><Plus class="size-4" /> 新建维护申请</Button
        ></template
      >
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>编号</TableHead><TableHead>维护申请</TableHead
              ><TableHead>申请人</TableHead><TableHead>对象范围</TableHead
              ><TableHead>类型 / 风险</TableHead><TableHead>计划窗口</TableHead
              ><TableHead>脚本版本</TableHead><TableHead>独立复核</TableHead
              ><TableHead>正式授权</TableHead><TableHead>执行</TableHead><TableHead>验证</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow
              v-for="m in store.maintenances"
              :key="m.id"
              class="cursor-pointer"
              :class="focus?.id === m.id ? 'bg-accent/50' : ''"
              @click="select(m.id)"
            >
              <TableCell class="font-mono text-xs">{{ m.id }}</TableCell>
              <TableCell class="font-medium">{{ m.title }}</TableCell>
              <TableCell>{{ store.userName(m.applicantId) }}</TableCell>
              <TableCell class="max-w-[180px] text-xs">{{ m.scope }}</TableCell>
              <TableCell
                ><div class="flex flex-wrap gap-1">
                  <Badge variant="outline">{{ m.type }}</Badge><StatusBadge :status="m.risk" /></div
              ></TableCell>
              <TableCell class="text-xs tabular-nums">{{ m.window }}</TableCell>
              <TableCell
                ><Badge variant="outline">{{ m.scriptVersion }}</Badge></TableCell
              >
              <TableCell><StatusBadge :status="m.reviewValid ? '通过' : '失效'" /></TableCell>
              <TableCell
                ><StatusBadge
                  :status="
                    m.authStatus === '已授权' && m.authScriptVersion === m.scriptVersion
                      ? '已授权'
                      : m.authStatus
                  "
              /></TableCell>
              <TableCell><StatusBadge :status="m.execution.status" /></TableCell>
              <TableCell
                ><StatusBadge
                  :status="
                    m.verification.tech && m.verification.biz && m.verification.data
                      ? '通过'
                      : '待检查'
                  "
              /></TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="ghost" @click.stop="select(m.id)"
                  >详情</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState v-if="!store.maintenances.length" class="m-4" title="暂无维护申请" />
      </div>

      <div v-if="focus" class="flex flex-col gap-4">
        <Card>
          <CardHeader class="pb-3">
            <div class="flex flex-wrap items-center gap-2">
              <CardTitle class="text-base">{{ focus.id }} · {{ focus.title }}</CardTitle
              ><StatusBadge :status="focus.risk" /><Badge variant="outline">{{ focus.type }}</Badge
              ><Badge variant="secondary">ITSM {{ focus.itSM }}</Badge
              ><StatusBadge v-if="focus.closed" status="已关闭" /><Badge
                v-else-if="focus.execution.status !== '未执行'"
                variant="outline"
                >执行尝试 {{ focus.execution.attempts ?? 1 }} 次</Badge
              >
            </div>
            <CardDescription
              >申请人 {{ store.userName(focus.applicantId) }} · 对象范围 {{ focus.scope }} ·
              计划窗口 {{ focus.window }} · 原因：{{ focus.reason }}</CardDescription
            >
          </CardHeader>
          <CardContent class="flex flex-col gap-4 text-sm">
            <div
              v-if="gate"
              class="rounded-md border p-3 text-xs"
              :class="
                gate.status === '失效' || gate.status === '阻断' ? 'border-destructive/40' : ''
              "
            >
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-medium text-sm">脚本独立复核门禁 {{ gate.id }}</span
                ><StatusBadge :status="gate.status" /><span>{{ gate.evidence }}</span>
              </div>
              <div v-if="gate.reason" class="mt-1 text-destructive">{{ gate.reason }}</div>
            </div>

            <div class="grid gap-4 lg:grid-cols-2">
              <div class="rounded-md border p-3">
                <div class="mb-2 font-medium">参数与临时措施</div>
                <Table>
                  <TableHeader
                    ><TableRow
                      ><TableHead>参数</TableHead><TableHead>原值</TableHead
                      ><TableHead>目标值</TableHead><TableHead>实际值</TableHead
                      ><TableHead>有效期/恢复</TableHead></TableRow
                    ></TableHeader
                  >
                  <TableBody>
                    <TableRow v-for="p in focus.parameters" :key="p.name">
                      <TableCell class="font-mono text-xs">{{ p.name }}</TableCell><TableCell>{{
                        p.before
                      }}</TableCell
                      ><TableCell>{{ p.target }}</TableCell
                      ><TableCell>{{ p.actual || '—' }}</TableCell
                      ><TableCell class="text-xs">{{ p.expiry }}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <p class="mt-2 text-xs text-muted-foreground">
                  临时措施必须明确有效期与恢复条件；未授权、范围不符或复核失效阻断。
                </p>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 font-medium">维护脚本（合成示例，不可执行）</div>
                <ScrollArea orientation="both" class="h-40 rounded bg-muted">
                  <pre class="w-max min-w-full p-3 text-xs whitespace-pre-wrap">{{
                    focus.script
                  }}</pre>
                </ScrollArea>
                <div class="mt-2 flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="outline">脚本版本 {{ focus.scriptVersion }}</Badge
                  ><span
                    >独立复核人：{{
                      focus.reviewedBy ? store.userName(focus.reviewedBy) : '未复核'
                    }}</span
                  ><StatusBadge :status="focus.reviewValid ? '通过' : '失效'" />
                </div>
              </div>
            </div>

            <div class="grid gap-4 lg:grid-cols-3">
              <div class="rounded-md border p-3">
                <div class="mb-2 font-medium">脚本变更与独立复核</div>
                <Textarea
                  v-model="scriptDraft"
                  rows="3"
                  class="text-xs"
                  placeholder="粘贴新的合成脚本内容；修改将使原复核/授权失效"
                />
                <div class="mt-2 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('maintenance.edit')"
                    @click="saveScript"
                    >更新脚本</Button
                  >
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('review.verify') && !store.can('maintenance.authorize')"
                    @click="recheck"
                    ><RefreshCw class="size-3" /> 独立复核当前脚本</Button
                  >
                </div>
                <p class="mt-1 text-xs text-muted-foreground">
                  职责分离：申请人
                  {{ store.userName(focus.applicantId) }} 不得独立复核本人脚本。当前角色：{{
                    store.currentUser.name
                  }}。
                </p>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 font-medium">正式授权（ITSM 与授权）</div>
                <div class="flex flex-wrap items-center gap-2 text-xs">
                  <StatusBadge :status="focus.authStatus" /><span
                    >授权脚本：{{ focus.authScriptVersion || '—' }}，当前脚本
                    {{ focus.scriptVersion }}</span
                  >
                </div>
                <div class="mt-2 flex flex-wrap gap-2">
                  <ConfirmButton
                    title="确认登记正式维护授权？"
                    :description="`将登记对 ${focus.id} 当前脚本 ${focus.scriptVersion} 的正式授权（模拟）；脚本后续变更会使授权失效，需重新独立复核并重新授权。`"
                    confirm-label="登记正式授权"
                    :disabled="!store.can('maintenance.authorize')"
                    @confirm="report(store.authorizeMaintenance(focus.id))"
                    >登记正式授权（模拟）</ConfirmButton
                  >
                </div>
                <div class="mt-2">
                  <ApprovalInline :object-id="focus.id" prefix="maintenance-auth:" />
                </div>
                <p class="mt-2 text-xs text-muted-foreground">
                  同步成功不等于外部授权；未授权或授权脚本版本不符不可执行。
                </p>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 font-medium">执行及补偿（模拟登记）</div>
                <Textarea v-model="execNote" rows="2" class="text-xs" />
                <div class="mt-2 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    :disabled="!store.can('maintenance.execute') || focus.closed"
                    @click="execute('执行成功')"
                    >登记执行成功</Button
                  >
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('maintenance.execute') || focus.closed"
                    @click="execute('部分成功')"
                    >登记部分成功</Button
                  >
                  <Button
                    size="sm"
                    variant="outline"
                    :disabled="!store.can('maintenance.execute') || focus.closed"
                    @click="execute('执行失败')"
                    >登记执行失败</Button
                  >
                </div>
                <div v-if="focus.execution.status !== '未执行'" class="mt-2 text-xs">
                  <Badge variant="secondary">{{ focus.execution.status }}</Badge>
                  {{ focus.execution.note }}（{{ focus.execution.at }}）· 尝试
                  {{ focus.execution.attempts ?? 1 }} 次 · 范围 {{ focus.scope }} · 脚本
                  {{ focus.scriptVersion }}
                </div>
                <div
                  v-if="
                    focus.execution.status === '部分成功' || focus.execution.status === '执行失败'
                  "
                  class="mt-2 rounded-md border border-destructive/40 p-2 text-xs"
                >
                  <div class="mb-1 font-medium text-destructive">
                    执行异常：{{ focus.execution.status }} 状态不可验证或关闭
                  </div>
                  <Textarea v-model="rollbackNote" rows="2" />
                  <ConfirmButton
                    button-class="mt-1"
                    title="确认登记回退/补偿？"
                    :description="`将 ${focus.id} 标记为已回退并记录回退补偿说明；当前验证结果清空，重新执行需有效授权，恢复验证完成前不可关闭。`"
                    confirm-label="登记回退/补偿"
                    :disabled="!store.can('maintenance.execute')"
                    @confirm="rollback"
                    >登记回退/补偿（模拟）</ConfirmButton
                  >
                </div>
                <div v-if="focus.rollbackNote" class="mt-2 text-xs text-muted-foreground">
                  回退/补偿记录：{{ focus.rollbackNote }}
                </div>
                <div v-if="execGate" class="mt-2 text-xs">
                  <StatusBadge :status="execGate.status" /> 执行异常门禁：{{
                    execGate.reason || execGate.evidence
                  }}
                </div>
                <p class="mt-1 text-xs text-muted-foreground">
                  执行需运维人员（韩立）且授权与复核有效；部分成功/失败后须回退/补偿并重新授权执行，实际执行记录对应维护范围与脚本版本，不伪造成功。
                </p>
              </div>
            </div>

            <div class="rounded-md border p-3">
              <div class="mb-2 font-medium">独立验证与关闭</div>
              <Textarea v-model="verifyNote" rows="2" class="text-xs" />
              <div class="mt-2 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  :disabled="!store.can('review.verify') && !store.can('maintenance.authorize')"
                  @click="verify"
                  ><Check class="size-4" /> 登记独立验证通过</Button
                >
                <Badge :variant="focus.verification.tech ? 'default' : 'outline'"
                  >技术验证 {{ focus.verification.tech ? '通过' : '未完成' }}</Badge
                >
                <Badge :variant="focus.verification.biz ? 'default' : 'outline'"
                  >业务验证 {{ focus.verification.biz ? '通过' : '未完成' }}</Badge
                >
                <Badge :variant="focus.verification.data ? 'default' : 'outline'"
                  >数据验证 {{ focus.verification.data ? '通过' : '未完成' }}</Badge
                >
                <ConfirmButton
                  title="确认关闭生产维护？"
                  :description="`将关闭 ${focus.id} 并固定授权、执行、回退补偿与独立验证证据；关闭后不可重复执行。`"
                  confirm-label="确认关闭维护"
                  :disabled="
                    (!store.can('review.verify') && !store.can('maintenance.authorize')) ||
                    !(
                      focus.verification.tech &&
                      focus.verification.biz &&
                      focus.verification.data
                    ) ||
                    focus.closed
                  "
                  @confirm="close"
                  ><Check class="size-4" /> 关闭维护</ConfirmButton
                >
                <span class="text-xs text-muted-foreground"
                  >未完成验证或已回退不得关闭，遗留责任独立跟踪。</span
                >
                <span v-if="focus.closed" class="text-xs text-muted-foreground"
                  >已关闭 {{ focus.closedAt }}，证据已归档。</span
                >
              </div>
            </div>

            <div v-if="focus.aiDraft" class="rounded-md border border-dashed p-3 text-xs">
              <div class="mb-1 font-medium text-foreground">
                已采纳 AI 维护方案/回退草稿（不改变当前脚本、复核与授权）
              </div>
              {{ focus.aiDraft }}
            </div>

            <div>
              <div class="mb-2 font-medium">维护历史</div>
              <div v-for="(h, i) in focus.history" :key="i" class="border-l-2 pl-3 py-1 text-xs">
                <span class="font-medium">{{ h.action }}</span> · {{ h.actor }} · {{ h.at }}
                <div class="text-muted-foreground">{{ h.detail }}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="pb-3"
            ><CardTitle class="text-sm">AI 维护方案、回退与验证候选（模拟）</CardTitle
            ><CardDescription
              >基于当前维护申请、脚本与参数生成候选；采纳仅进入草稿，不自动修改正式脚本或授权。</CardDescription
            ></CardHeader
          >
          <CardContent>
            <AiWorkbench
              target-type="production"
              :target-id="focus.id"
              :quick-types="[{ type: 'maintenance-plan', label: '生成维护方案与回退验证候选' }]"
            />
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="applyOpen">
      <DialogContent class="flex max-h-[90vh] max-w-lg flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>新建维护申请（合成示例）</DialogTitle
          ><DialogDescription
            >普通/紧急/参数/数据维护均须独立复核与正式授权；脚本内容仅合成示例、不可执行。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>维护标题</Label
              ><Input v-model="applyForm.title" placeholder="例如 对账参数临时调整（模拟）" />
            </div>
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>对象范围</Label><Input v-model="applyForm.scope" />
            </div>
            <div class="grid gap-1.5">
              <Label>类型</Label
              ><Select v-model="applyForm.type"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem value="参数维护">参数维护</SelectItem
                  ><SelectItem value="数据修复">数据修复</SelectItem
                  ><SelectItem value="应急维护">应急维护</SelectItem></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5">
              <Label>风险</Label
              ><Select v-model="applyForm.risk"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem value="高">高</SelectItem><SelectItem value="中">中</SelectItem
                  ><SelectItem value="低">低</SelectItem></SelectContent
                ></Select
              >
            </div>
            <div class="grid gap-1.5">
              <Label>计划窗口</Label><Input v-model="applyForm.window" />
            </div>
            <div class="grid gap-1.5">
              <Label>原因</Label><Input v-model="applyForm.reason" placeholder="申请原因与影响" />
            </div>
            <div class="grid gap-1.5 sm:col-span-2">
              <Label>脚本（合成示例）</Label><Textarea v-model="applyForm.script" rows="3" />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="applyOpen = false">取消</Button
          ><Button :disabled="!store.can('maintenance.apply')" @click="submitApply"
            >提交申请</Button
          ></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
