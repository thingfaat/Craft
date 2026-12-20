<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Eye, RefreshCw, Search, ShieldCheck } from '@lucide/vue'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { Gate } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()

const q = ref('')
const fType = ref('all')
const fOwner = ref('all')
const activeTab = ref<'all' | 'blocked' | 'checking' | 'rectify' | 'waiver' | 'invalid' | 'na'>(
  'all',
)

const typeLabels: Record<string, string> = {
  requirement: '需求',
  version: '版本',
  maintenance: '生产维护',
  production: '生产事件',
}
const filtered = computed(() =>
  store.gates.filter((g) => {
    if (
      q.value &&
      !`${g.id} ${g.objectId} ${g.rule} ${g.evidence}`.toLowerCase().includes(q.value.toLowerCase())
    )
      return false
    if (fType.value !== 'all' && g.objectType !== fType.value) return false
    if (fOwner.value !== 'all' && g.ownerId !== fOwner.value) return false
    if (activeTab.value === 'blocked' && g.status !== '阻断') return false
    if (activeTab.value === 'checking' && g.status !== '待检查' && g.status !== '待复核')
      return false
    if (activeTab.value === 'rectify' && g.status !== '阻断' && g.status !== '待复核') return false
    if (activeTab.value === 'waiver' && g.status !== '风险接受') return false
    if (activeTab.value === 'invalid' && g.status !== '失效' && g.status !== '未知') return false
    if (activeTab.value === 'na' && g.status !== '合法不适用') return false
    return true
  }),
)
const stats = computed(() => ({
  blocked: store.gates.filter((g) => g.status === '阻断').length,
  pending: store.gates.filter((g) => g.status === '待检查' || g.status === '待复核').length,
  invalid: store.gates.filter((g) => g.status === '失效' || g.status === '未知').length,
  waiver: store.gates.filter((g) => g.status === '风险接受').length,
}))

const focusGate = computed<Gate | null>(
  () => store.gates.find((g) => g.id === route.query.gate) ?? null,
)
function openGate(id: string) {
  router.replace({ query: { ...route.query, gate: id } })
}
function closeGate() {
  const query = { ...route.query }
  delete query.gate
  router.replace({ query })
}
function sourceRoute(g: Gate) {
  if (g.objectType === 'requirement') {
    const req = store.requirements.find((r) => r.id === g.objectId)
    const stage =
      g.compute === 'req-dev'
        ? 'dev'
        : g.compute === 'req-sit'
          ? 'sit'
          : g.compute === 'req-uat'
            ? 'uat'
            : g.compute === 'req-analysis'
              ? 'analysis'
              : (req?.currentStage ?? 'analysis')
    return { path: `/requirements/${g.objectId}`, query: { stage } }
  }
  if (g.objectType === 'version') {
    const node =
      g.compute === 'version-program' ? 'program' : g.compute === 'version-test' ? 'test' : 'itsm'
    return { path: `/versions/${g.objectId}`, query: { node } }
  }
  if (g.objectType === 'maintenance')
    return { path: '/production/maintenance', query: { focus: g.objectId } }
  return { path: '/production/incidents' }
}
function goSource(g: Gate) {
  closeGate()
  router.push(sourceRoute(g))
}

const waiverForm = reactive({ scope: '', reason: '', compensation: '', due: '2026-12-31' })
const waiverOpen = ref<Gate | null>(null)
function submitWaiver() {
  if (!waiverOpen.value) return
  const res = store.applyWaiver(waiverOpen.value.id, { ...waiverForm })
  if (report(res)) {
    waiverOpen.value = null
    waiverForm.scope = ''
    waiverForm.reason = ''
    waiverForm.compensation = ''
  }
}
function openWaiver(g: Gate) {
  if (!g.waivable || g.blocking) {
    report({ ok: false, message: '必要失败、未知、失效或阻断项不可豁免，必须整改或完成验证' })
    return
  }
  waiverOpen.value = g
}
</script>

<template>
  <div>
    <PageHeader
      title="质量中心"
      description="统一门禁、检查、整改、风险接受与失效；结论独立于业务阶段，点击回到源对象办理。"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="router.push('/code-review')"
          >代码审查专业空间</Button
        >
        <Button variant="outline" size="sm" @click="router.push('/settings/quality-rules')"
          >质量规则配置</Button
        >
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>门禁阻断</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.blocked }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >必要失败不可手动通过或豁免</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>待检查 / 待复核</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.pending }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >缺少证据或等待独立复核</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>异常 / 失效</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.invalid }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >规则更新、基线变化或复核失效后重核</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>风险接受（非通过）</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.waiver }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >有范围、补偿、期限和独立授权</CardContent
          ></Card
        >
      </div>

      <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <div class="relative w-full sm:w-64">
          <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input
            v-model="q"
            placeholder="搜索对象、规则、阻断原因"
            class="h-9 pl-8"
          />
        </div>
        <Select v-model="fType"
          ><SelectTrigger class="h-9 w-[140px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部对象类型</SelectItem
            ><SelectItem value="requirement">需求</SelectItem
            ><SelectItem value="version">版本</SelectItem
            ><SelectItem value="maintenance">生产维护</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="fOwner"
          ><SelectTrigger class="h-9 w-[140px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部责任人</SelectItem
            ><SelectItem v-for="u in store.users" :key="u.id" :value="u.id">{{
              u.name
            }}</SelectItem></SelectContent
          ></Select
        >
        <Tabs v-model="activeTab" class="ml-auto">
          <TabsList class="flex h-auto flex-wrap">
            <TabsTrigger value="all">全部</TabsTrigger
            ><TabsTrigger value="blocked">已阻断</TabsTrigger
            ><TabsTrigger value="checking">待检查/待复核</TabsTrigger
            ><TabsTrigger value="rectify">整改中</TabsTrigger
            ><TabsTrigger value="waiver">风险接受</TabsTrigger
            ><TabsTrigger value="invalid">失效/未知</TabsTrigger
            ><TabsTrigger value="na">合法不适用</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>门禁/检查</TableHead><TableHead>对象</TableHead><TableHead>阶段</TableHead
              ><TableHead>适用检查/规则</TableHead><TableHead>当前基线</TableHead
              ><TableHead>证据 / 结论</TableHead><TableHead>状态</TableHead
              ><TableHead>责任 / 期限</TableHead
              ><TableHead class="text-right">允许操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow
              v-for="g in filtered"
              :key="g.id"
              class="cursor-pointer"
              @click="openGate(g.id)"
            >
              <TableCell class="font-mono text-xs">{{ g.id }}</TableCell>
              <TableCell
                ><div class="font-medium">{{ g.objectId }}</div>
                <div class="text-xs text-muted-foreground">
                  {{ typeLabels[g.objectType] }}
                </div></TableCell
              >
              <TableCell>{{ g.stage }}</TableCell>
              <TableCell class="text-sm">{{ g.rule }}</TableCell>
              <TableCell class="max-w-[150px] truncate font-mono text-xs" :title="g.basis">{{
                g.basis
              }}</TableCell>
              <TableCell class="max-w-[260px] text-xs"
                ><div>{{ g.evidence }}</div>
                <div v-if="g.reason" class="text-destructive">{{ g.reason }}</div></TableCell
              >
              <TableCell><StatusBadge :status="g.status" /></TableCell>
              <TableCell class="text-xs"
                >{{ store.userName(g.ownerId) }}<br />{{ g.due }}</TableCell
              >
              <TableCell class="text-right">
                <Button size="sm" variant="ghost" @click.stop="openGate(g.id)"
                  ><Eye class="size-4" /> 详情</Button
                >
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState
          v-if="!filtered.length"
          class="m-4"
          title="没有符合条件的检查项"
          description="可调整筛选条件。"
        />
      </div>
      <p class="text-xs text-muted-foreground">
        规则：必要失败、未知、失效不可手动通过；不适用及豁免不显示为通过；规则更新、基线变化及豁免到期重新核验。当前模拟角色：{{
          store.currentUser.name
        }}
        · {{ store.currentUser.roleLabel }}。
      </p>
    </div>

    <!-- 门禁详情 -->
    <Dialog
      :open="!!focusGate"
      @update:open="
        (val) => {
          if (!val) closeGate()
        }
      "
    >
      <DialogContent class="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden">
        <template v-if="focusGate">
          <DialogHeader>
            <DialogTitle class="flex items-center gap-2"
              ><ShieldCheck class="size-4" /> {{ focusGate.id }} · {{ focusGate.rule }}</DialogTitle
            >
            <DialogDescription
              >{{ focusGate.objectId }} · {{ focusGate.stage }} · 责任
              {{ store.userName(focusGate.ownerId) }} · 期限 {{ focusGate.due }}</DialogDescription
            >
          </DialogHeader>
          <ScrollArea class="min-h-0 flex-1 pr-2">
            <div class="flex flex-col gap-4 text-sm">
              <div class="flex flex-wrap items-center gap-2">
                <StatusBadge :status="focusGate.status" /><Badge variant="outline">{{
                  typeLabels[focusGate.objectType]
                }}</Badge
                ><Badge variant="secondary">依据 {{ focusGate.basis }}</Badge>
              </div>
              <div class="rounded-md border p-3">
                <div class="text-xs text-muted-foreground">当前证据与结论</div>
                <div class="mt-1">{{ focusGate.evidence }}</div>
                <div v-if="focusGate.reason" class="mt-1 text-xs text-destructive">
                  阻断/异常原因：{{ focusGate.reason }}
                </div>
              </div>
              <div v-if="focusGate.waiver" class="rounded-md border p-3 text-xs">
                <div class="mb-1 font-medium text-foreground">风险接受（非修复、非通过）</div>
                <div>批准范围：{{ focusGate.waiver.scope }}</div>
                <div>理由：{{ focusGate.waiver.reason || '—' }}</div>
                <div>补偿措施：{{ focusGate.waiver.compensation }}</div>
                <div>
                  期限：{{ focusGate.waiver.due }} · 授权人：{{ focusGate.waiver.approvedBy }}
                </div>
              </div>
              <div class="rounded-md border p-3 text-xs">
                <div class="mb-1 font-medium text-foreground">核验与历史</div>
                <div v-for="(h, i) in focusGate.history" :key="i" class="py-0.5">
                  {{ h.at }} · {{ h.actor }} · {{ h.from }} → {{ h.to }} · {{ h.note }}
                </div>
                <div v-if="!focusGate.history.length" class="text-muted-foreground">
                  暂无重新核验历史
                </div>
              </div>
              <div class="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  :disabled="!store.can('quality.recheck')"
                  @click="report(store.recheckGate(focusGate.id))"
                  ><RefreshCw class="size-4" /> 重新核验</Button
                >
                <Button size="sm" variant="outline" @click="goSource(focusGate)"
                  >回到源对象整改/办理</Button
                >
                <Button
                  size="sm"
                  variant="outline"
                  :disabled="!focusGate.waivable || focusGate.blocking"
                  @click="openWaiver(focusGate)"
                  >风险接受申请</Button
                >
                <span
                  v-if="!focusGate.waivable || focusGate.blocking"
                  class="self-center text-xs text-muted-foreground"
                  >必要阻断项不可豁免</span
                >
              </div>
              <p class="text-xs text-muted-foreground">
                重新核验/豁免需质量相关角色（QA/PM/RM）；无权限操作会被模拟权限阻止。风险接受不改变规则通过状态。
              </p>
            </div>
          </ScrollArea>
        </template>
      </DialogContent>
    </Dialog>

    <Dialog
      :open="!!waiverOpen"
      @update:open="
        (val) => {
          if (!val) waiverOpen = null
        }
      "
    >
      <DialogContent class="flex max-h-[90vh] max-w-md flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>风险接受申请</DialogTitle
          ><DialogDescription
            >风险接受需明确范围、补偿措施、期限与独立授权，不显示为修复或通过。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3">
            <div class="grid gap-1.5">
              <Label>批准范围</Label
              ><Input v-model="waiverForm.scope" placeholder="例如：仅限非阻断提示项" />
            </div>
            <div class="grid gap-1.5">
              <Label>风险接受理由（必填）</Label
              ><Textarea
                v-model="waiverForm.reason"
                rows="2"
                placeholder="说明接受风险的理由与独立授权依据"
              />
            </div>
            <div class="grid gap-1.5">
              <Label>补偿措施</Label
              ><Textarea v-model="waiverForm.compensation" rows="2" placeholder="补偿控制措施" />
            </div>
            <div class="grid gap-1.5">
              <Label>期限</Label><Input v-model="waiverForm.due" type="date" />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="waiverOpen = null">取消</Button
          ><Button @click="submitWaiver">提交风险接受</Button></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
