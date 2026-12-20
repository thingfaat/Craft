<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Check, ExternalLink, Plus } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import ConfirmButton from '@/components/shared/ConfirmButton.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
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
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const focus = computed(
  () => store.problems.find((p) => p.id === route.query.focus) ?? store.problems[0] ?? null,
)
function select(id: string) {
  router.replace({ query: { ...route.query, focus: id } })
}
function confirmHypo(pid: string, idx: number) {
  report(store.confirmHypothesis(pid, idx))
}
const fixTargetVersion = ref('V1.3.0')
function createFix(pid: string) {
  const res = store.createFixRequirement(pid, fixTargetVersion.value)
  if (report(res)) {
    const p = store.problems.find((x) => x.id === pid)
    if (p?.fixReqId) router.push(`/requirements/${p.fixReqId}`)
  }
}
function verifyEffect(pid: string) {
  report(store.verifyProblemEffect(pid))
}
const hypText = ref('')
const hypCounter = ref('')
function addHypo(pid: string) {
  if (report(store.addHypothesis(pid, hypText.value, hypCounter.value))) {
    hypText.value = ''
    hypCounter.value = ''
  }
}
const incidentTarget = ref('')
function addIncident() {
  if (!focus.value || !incidentTarget.value) return
  if (report(store.addProblemIncident(focus.value.id, incidentTarget.value)))
    incidentTarget.value = ''
}
const fixVersion = computed(
  () => store.versions.find((v) => v.id === focus.value?.fixVersionId) ?? null,
)
const fixDelivered = computed(() =>
  Boolean(
    fixVersion.value?.verification?.closed &&
    fixVersion.value?.execution &&
    fixVersion.value.execution.status !== '未执行',
  ),
)
</script>

<template>
  <div>
    <PageHeader
      title="生产问题"
      description="独立于事件的根因调查、修复需求、实际修复版本、效果验证、独立复核与关闭；事件恢复不自动关闭根因。"
    >
      <template #actions
        ><Button variant="outline" size="sm" @click="router.push('/production/incidents')"
          >生产事件</Button
        ><Button variant="outline" size="sm" @click="router.push('/production/retro')"
          >复盘与改进</Button
        ></template
      >
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>编号</TableHead><TableHead>问题</TableHead><TableHead>关联事件</TableHead
              ><TableHead>根因状态</TableHead><TableHead>疑似/确认引入版本</TableHead
              ><TableHead>修复需求</TableHead><TableHead>实际修复版本</TableHead
              ><TableHead>效果验证 / 复核</TableHead><TableHead>责任/期限</TableHead
              ><TableHead>状态</TableHead><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow
              v-for="p in store.problems"
              :key="p.id"
              class="cursor-pointer"
              :class="focus?.id === p.id ? 'bg-accent/50' : ''"
              @click="select(p.id)"
            >
              <TableCell class="font-mono text-xs">{{ p.id }}</TableCell>
              <TableCell class="font-medium">{{ p.title }}</TableCell>
              <TableCell class="text-xs">{{ p.incidentIds.join('、') }}</TableCell>
              <TableCell
                ><StatusBadge
                  :status="p.rootCauseStatus === '根因已确认' ? '根因已确认' : '假设待确认'"
              /></TableCell>
              <TableCell class="text-xs"
                >{{ p.suspectedVersion }} / {{ p.confirmedVersion || '未确认' }}</TableCell
              >
              <TableCell class="text-xs">{{ p.fixReqId || '未创建' }}</TableCell>
              <TableCell class="text-xs">{{ p.fixVersionId || '未关联' }}</TableCell>
              <TableCell
                ><div class="flex flex-wrap gap-1">
                  <StatusBadge :status="p.effectVerified ? '通过' : '待检查'" /><Badge
                    v-if="p.independentReviewed"
                    variant="secondary"
                    >已复核</Badge
                  >
                </div></TableCell
              >
              <TableCell class="text-xs"
                >{{ store.userName(p.ownerId) }}<br />{{ p.due }}</TableCell
              >
              <TableCell><StatusBadge :status="p.closed ? '已关闭' : p.status" /></TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="ghost" @click.stop="select(p.id)"
                  >根因工作区</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState v-if="!store.problems.length" class="m-4" title="暂无生产问题" />
      </div>

      <div v-if="focus" class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <CardHeader class="pb-3"
            ><div class="flex flex-wrap items-center gap-2">
              <CardTitle class="text-base">{{ focus.id }} · {{ focus.title }}</CardTitle
              ><StatusBadge
                :status="focus.rootCauseStatus === '根因已确认' ? '根因已确认' : '假设待确认'"
              /><StatusBadge v-if="focus.closed" status="已关闭" />
            </div>
            <CardDescription
              >关联事件 {{ focus.incidentIds.join('、') }} · 负责人
              {{ store.userName(focus.ownerId) }} · 期限 {{ focus.due }}</CardDescription
            ></CardHeader
          >
          <CardContent class="flex flex-col gap-4 text-sm">
            <div>
              <div class="mb-2 font-medium">根因假设与反证</div>
              <div
                v-for="(h, idx) in focus.hypotheses"
                :key="idx"
                class="mb-2 rounded-md border p-3"
                :class="h.confirmed ? 'border-primary' : ''"
              >
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium">{{ h.text }}</span><StatusBadge
                    v-if="h.confirmed"
                    status="已确认"
                  /><Button
                    size="sm"
                    variant="outline"
                    class="ml-auto h-7 text-xs"
                    :disabled="!store.can('production.rootcause') || h.confirmed || focus.closed"
                    @click="confirmHypo(focus.id, idx)"
                    ><Check class="size-3" /> 确认根因为此假设</Button
                  >
                </div>
                <div v-if="h.counter" class="mt-1 text-xs text-muted-foreground">
                  反证/待验证点：{{ h.counter }}
                </div>
                <div v-if="h.confirmed" class="mt-1 text-xs">
                  确认引入版本：{{ focus.confirmedVersion || focus.suspectedVersion }}（疑似
                  {{ focus.suspectedVersion }}）
                </div>
              </div>
              <div class="flex flex-col gap-2 rounded-md border border-dashed p-2 sm:flex-row">
                <Input
                  v-model="hypText"
                  class="h-8 flex-1 text-xs"
                  placeholder="补充根因假设（待验证）"
                />
                <Input
                  v-model="hypCounter"
                  class="h-8 text-xs sm:w-44"
                  placeholder="反证/验证方式"
                />
                <Button
                  size="sm"
                  variant="outline"
                  :disabled="!store.can('production.rootcause') || focus.closed"
                  @click="addHypo(focus.id)"
                  ><Plus class="size-4" /> 新增假设</Button
                >
              </div>
              <div
                v-if="!store.can('production.rootcause')"
                class="mt-1 text-xs text-muted-foreground"
              >
                根因确认需研发负责人或版本负责人（模拟），AI 不自动认定根因。
              </div>
            </div>
            <div class="rounded-md border p-3">
              <div class="mb-2 font-medium">永久修复与效果验证</div>
              <div class="grid gap-3 text-xs md:grid-cols-2">
                <div>
                  <span class="text-muted-foreground">根因状态：</span>{{ focus.rootCauseStatus }}
                </div>
                <div>
                  <span class="text-muted-foreground">修复需求：</span
                  >{{ focus.fixReqId || '未创建'
                  }}<RouterLink
                    v-if="focus.fixReqId"
                    :to="`/requirements/${focus.fixReqId}`"
                    class="ml-1 underline-offset-4 hover:underline"
                    >查看</RouterLink
                  >
                </div>
                <div class="flex flex-wrap items-center gap-2 md:col-span-2">
                  <span class="text-muted-foreground">实际修复版本：</span>
                  <Select
                    :model-value="focus.fixVersionId"
                    @update:model-value="
                      (v) => report(store.setProblemFixVersion(focus.id, String(v)))
                    "
                  >
                    <SelectTrigger class="h-8 w-[200px] text-xs"
                      ><SelectValue placeholder="关联实际修复版本"
                    /></SelectTrigger>
                    <SelectContent
                      ><SelectItem v-for="v in store.versions" :key="v.id" :value="v.id"
                        >{{ v.id }} · {{ v.window }}（{{ v.status }}）</SelectItem
                      ></SelectContent
                    >
                  </Select>
                  <Badge v-if="fixDelivered" variant="default">已有实际执行与独立验证</Badge>
                  <Badge v-else variant="outline">实际交付与验证未完成</Badge>
                </div>
              </div>
              <div class="mt-2 flex flex-wrap items-center gap-2">
                <Select v-if="!focus.fixReqId" v-model="fixTargetVersion"
                  ><SelectTrigger class="h-8 w-[230px] text-xs"
                    ><SelectValue placeholder="计划修复版本" /></SelectTrigger
                  ><SelectContent
                    ><SelectItem
                      v-for="ver in store.versions.filter((x) => x.status !== '已关闭')"
                      :key="ver.id"
                      :value="ver.id"
                      >{{ ver.id }}（{{ ver.status }}）</SelectItem
                    ></SelectContent
                  ></Select
                >
                <Button
                  size="sm"
                  :disabled="
                    (!store.can('req.import') && !store.can('production.rootcause')) ||
                    focus.rootCauseStatus !== '根因已确认' ||
                    !!focus.fixReqId
                  "
                  @click="createFix(focus.id)"
                  ><Plus class="size-4" /> 创建修复需求候选</Button
                >
                <Button
                  size="sm"
                  variant="outline"
                  :disabled="
                    (!store.can('version.verify') && !store.can('review.verify')) ||
                    focus.effectVerified ||
                    focus.closed
                  "
                  @click="verifyEffect(focus.id)"
                  >验证永久修复效果</Button
                >
                <Button
                  size="sm"
                  variant="outline"
                  :disabled="
                    (!store.can('version.verify') && !store.can('review.verify')) ||
                    !focus.effectVerified ||
                    focus.independentReviewed ||
                    focus.closed
                  "
                  @click="report(store.reviewProblemIndependent(focus.id))"
                  >独立复核</Button
                >
                <ConfirmButton
                  v-if="!focus.closed"
                  title="确认关闭生产问题？"
                  :description="`将关闭 ${focus.id}，固定根因、修复版本、效果验证与独立复核记录；关闭后仍可在复盘与改进中跟踪复发与效果。`"
                  confirm-label="确认关闭问题"
                  :disabled="
                    (!store.can('version.verify') && !store.can('review.verify')) ||
                    !focus.effectVerified ||
                    !focus.independentReviewed
                  "
                  @confirm="report(store.closeProblem(focus.id))"
                  ><Check class="size-4" /> 关闭问题</ConfirmButton
                >
                <Badge v-if="focus.fixReqId" variant="secondary"
                  >已形成修复需求 {{ focus.fixReqId }}</Badge
                >
              </div>
              <p class="mt-2 text-xs text-muted-foreground">
                修复需求创建时关联计划修复版本的候选交付单元，可在需求与版本中追踪完整永久修复链路。关联修复版本时，所选版本必须包含该修复需求或交付单元，否则拒绝（无实际修复关系的历史版本不能认定为修复版本）。效果验证要求该版本正式范围包含修复交付单元，并完成实际投产执行与独立技术/业务验证；关闭还需独立复核（复核人与责任人分离）。
              </p>
              <div v-if="focus.closed" class="mt-1 text-xs">
                关闭时间：{{ focus.closedAt }}；根因、修复版本与效果证据归档。
              </div>
            </div>
            <div>
              <div class="mb-2 font-medium">问题历史</div>
              <div v-for="(h, i) in focus.history" :key="i" class="border-l-2 py-1 pl-3 text-xs">
                <span class="font-medium">{{ h.action }}</span> · {{ h.actor }} · {{ h.at }}
                <div class="text-muted-foreground">{{ h.detail }}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <aside class="flex flex-col gap-4">
          <Card
            ><CardHeader class="pb-3"><CardTitle class="text-sm">关联对象</CardTitle></CardHeader
            ><CardContent class="flex flex-col gap-2 text-sm">
              <button
                v-for="iid in focus.incidentIds"
                :key="iid"
                class="flex items-center justify-between rounded-md border p-2 hover:bg-accent"
                @click="router.push({ path: '/production/incidents', query: { focus: iid } })"
              >
                <span>{{ iid }} · 事件</span><ExternalLink class="size-3.5" />
              </button>
              <div class="flex flex-col gap-2 rounded-md border border-dashed p-2">
                <span class="text-xs text-muted-foreground"
                  >关联更多生产事件（一个问题可关联多个事件）</span
                >
                <Select v-model="incidentTarget"
                  ><SelectTrigger class="h-8 text-xs"
                    ><SelectValue placeholder="选择事件" /></SelectTrigger
                  ><SelectContent
                    ><SelectItem
                      v-for="i in store.incidents.filter((x) => !focus.incidentIds.includes(x.id))"
                      :key="i.id"
                      :value="i.id"
                      >{{ i.id }} {{ i.title }}</SelectItem
                    ></SelectContent
                  ></Select
                >
                <Button
                  size="sm"
                  variant="outline"
                  class="h-7 text-xs"
                  :disabled="!incidentTarget || !store.can('production.rootcause') || focus.closed"
                  @click="addIncident"
                  >关联事件</Button
                >
              </div>
              <button
                v-if="focus.fixReqId"
                class="flex items-center justify-between rounded-md border p-2 hover:bg-accent"
                @click="router.push(`/requirements/${focus.fixReqId}`)"
              >
                <span>{{ focus.fixReqId }} · 修复需求</span><ExternalLink class="size-3.5" />
              </button>
              <button
                v-if="fixVersion"
                class="flex items-center justify-between rounded-md border p-2 hover:bg-accent"
                @click="router.push(`/versions/${fixVersion.id}`)"
              >
                <span>{{ fixVersion.id }} · 修复版本</span><ExternalLink class="size-3.5" />
              </button>
              <Button size="sm" variant="outline" @click="router.push('/production/retro')"
                >前往复盘与改进</Button
              >
            </CardContent></Card
          >
        </aside>
      </div>
    </div>
  </div>
</template>
