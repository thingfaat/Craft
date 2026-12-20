<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CalendarDays, Eye, Plus, Rocket, Search } from '@lucide/vue'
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
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'

const router = useRouter()
const route = useRoute()
const store = useWorkspaceData()
function openVersion(id: string) {
  router.push({ path: `/versions/${id}`, query: { from: route.fullPath } })
}
const q = computed({
  get: () => String(route.query.q ?? ''),
  set: (v) => router.replace({ query: { ...route.query, q: v || undefined } }),
})
const systemFilter = computed({
  get: () => String(route.query.system ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, system: v === 'all' ? undefined : v } }),
})
const riskFilter = computed({
  get: () => String(route.query.risk ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, risk: v === 'all' ? undefined : v } }),
})

const rows = computed(() =>
  store.versions.filter((v) => {
    if (q.value && !`${v.id} ${v.window} ${v.method}`.toLowerCase().includes(q.value.toLowerCase()))
      return false
    if (systemFilter.value !== 'all' && v.systemId !== systemFilter.value) return false
    const blockers = store.versionBlockers(v)
    if (riskFilter.value === 'ready' && !store.versionReady(v)) return false
    if (riskFilter.value === 'blocked' && !blockers.length) return false
    return true
  }),
)
const readyCount = computed(() => store.versions.filter((v) => store.versionReady(v)).length)
const blockedCount = computed(
  () => store.versions.filter((v) => store.versionBlockers(v).length > 0).length,
)

const createOpen = ref(false)
const form = reactive({
  name: '',
  systemId: 'sys-a',
  window: '2027-01-15',
  method: '正常' as '正常' | '特殊' | '紧急',
})
function create() {
  const res = store.createVersion({ ...form })
  if (report(res)) {
    createOpen.value = false
    form.name = ''
    router.push(`/versions/${store.versions[store.versions.length - 1].id}`)
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="版本管理"
      description="版本列表、投产窗口、范围与定版流转；版本状态与质量/审批/执行状态独立显示。"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="router.push('/calendar')"
          ><CalendarDays class="size-4" /> 投产日历</Button
        >
        <Button size="sm" :disabled="!store.can('version.scope')" @click="createOpen = true"
          ><Plus class="size-4" /> 新建候选版本</Button
        >
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="grid gap-4 sm:grid-cols-3">
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>版本总数</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{
              store.versions.length
            }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >含候选计划与正式版本</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>就绪版本</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ readyCount }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >三类定版 + ITSM 授权与当前基线一致</CardContent
          ></Card
        >
        <Card
          ><CardHeader class="pb-2"
            ><CardDescription>存在阻断</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ blockedCount }}</CardTitle></CardHeader
          ><CardContent class="text-xs text-muted-foreground"
            >阻断原因在版本详情逐项可查</CardContent
          ></Card
        >
      </div>

      <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <div class="relative w-full sm:w-64">
          <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input
            v-model="q"
            placeholder="搜索版本号、窗口、方式"
            class="h-9 pl-8"
          />
        </div>
        <Select v-model="systemFilter"
          ><SelectTrigger class="h-9 w-[150px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部系统</SelectItem
            ><SelectItem v-for="s in store.systems" :key="s.id" :value="s.id">{{
              s.name
            }}</SelectItem></SelectContent
          ></Select
        >
        <Select v-model="riskFilter"
          ><SelectTrigger class="h-9 w-[150px]"><SelectValue /></SelectTrigger
          ><SelectContent
            ><SelectItem value="all">全部就绪状态</SelectItem
            ><SelectItem value="ready">已就绪</SelectItem
            ><SelectItem value="blocked">存在阻断</SelectItem></SelectContent
          ></Select
        >
        <span class="ml-auto text-xs text-muted-foreground"
          >当前模拟角色：{{ store.currentUser.name }} · {{ store.currentUser.roleLabel }}</span
        >
      </div>

      <div class="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow
              ><TableHead>版本号</TableHead><TableHead>应用系统</TableHead
              ><TableHead>投产窗口</TableHead><TableHead>方式</TableHead
              ><TableHead>责任人</TableHead><TableHead>候选/正式单元</TableHead
              ><TableHead>就绪 / 阻断</TableHead><TableHead>状态</TableHead
              ><TableHead>预计日期</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            >
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="v in rows"
              :key="v.id"
              class="cursor-pointer"
              @click="openVersion(v.id)"
            >
              <TableCell
                ><div class="flex items-center gap-2 font-medium">
                  <Rocket class="size-4 text-muted-foreground" />{{ v.name }}
                </div></TableCell
              >
              <TableCell>{{ store.systemName(v.systemId) }}</TableCell>
              <TableCell class="tabular-nums">{{ v.window }}</TableCell>
              <TableCell
                ><Badge :variant="v.method === '正常' ? 'outline' : 'destructive'">{{
                  v.method
                }}</Badge></TableCell
              >
              <TableCell>{{ store.userName(v.ownerId) }}</TableCell>
              <TableCell class="text-xs"
                >{{ v.candidateUnitIds.length }} / {{ v.formalUnitIds.length }}（正式范围{{
                  v.scopeLocked ? '已锁定' : '未锁定'
                }}）</TableCell
              >
              <TableCell>
                <div class="flex flex-wrap items-center gap-1">
                  <StatusBadge :status="store.versionReady(v) ? '已就绪' : '未就绪'" />
                  <Badge v-if="store.versionBlockers(v).length" variant="outline"
                    >阻断 {{ store.versionBlockers(v).length }}</Badge
                  >
                </div>
              </TableCell>
              <TableCell><StatusBadge :status="v.status" /></TableCell>
              <TableCell class="tabular-nums text-xs">{{ v.window }}</TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="ghost" @click.stop="openVersion(v.id)"
                  ><Eye class="size-4" /> 详情</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState
          v-if="!rows.length"
          class="m-4"
          title="没有符合条件的版本"
          description="可调整筛选条件或新建候选版本。"
        />
      </div>
    </div>

    <Dialog v-model:open="createOpen">
      <DialogContent class="flex max-h-[90vh] max-w-md flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>新建候选版本</DialogTitle
          ><DialogDescription
            >候选版本仅用于计划与资源视图，正式范围须经范围审批与锁定。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3">
            <div class="grid gap-1.5">
              <Label>版本号</Label><Input v-model="form.name" placeholder="例如 V1.4.0" />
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
            <div class="grid gap-1.5">
              <Label>投产窗口</Label><Input v-model="form.window" type="date" />
            </div>
            <div class="grid gap-1.5">
              <Label>投产方式</Label
              ><Select v-model="form.method"
                ><SelectTrigger><SelectValue /></SelectTrigger
                ><SelectContent
                  ><SelectItem value="正常">正常</SelectItem
                  ><SelectItem value="特殊">特殊</SelectItem
                  ><SelectItem value="紧急">紧急</SelectItem></SelectContent
                ></Select
              >
            </div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="createOpen = false">取消</Button
          ><Button @click="create">创建候选版本</Button></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
