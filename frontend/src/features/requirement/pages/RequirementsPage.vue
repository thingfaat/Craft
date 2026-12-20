<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  BookmarkPlus,
  Download,
  Eye,
  FileText,
  Kanban,
  List,
  Plus,
  Search,
  Upload,
} from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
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
import { STAGES } from '@/types/workspace'
import type { StageKey } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()

const q = computed({
  get: () => String(route.query.q ?? ''),
  set: (v) => router.replace({ query: { ...route.query, q: v || undefined } }),
})
const view = computed({
  get: () => String(route.query.view ?? 'list'),
  set: (v) => router.replace({ query: { ...route.query, view: v } }),
})
const stage = computed({
  get: () => String(route.query.stage ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, stage: v === 'all' ? undefined : v } }),
})
const systemFilter = computed({
  get: () => String(route.query.system ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, system: v === 'all' ? undefined : v } }),
})
const quick = computed({
  get: () => String(route.query.quick ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, quick: v === 'all' ? undefined : v } }),
})
const ownerFilter = computed({
  get: () => String(route.query.owner ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, owner: v === 'all' ? undefined : v } }),
})
const typeFilter = computed({
  get: () => String(route.query.type ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, type: v === 'all' ? undefined : v } }),
})
const qualityFilter = computed({
  get: () => String(route.query.quality ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, quality: v === 'all' ? undefined : v } }),
})
const deliveryFilter = computed({
  get: () => String(route.query.delivery ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, delivery: v === 'all' ? undefined : v } }),
})
const versionFilter = computed({
  get: () => String(route.query.version ?? 'all'),
  set: (v) => router.replace({ query: { ...route.query, version: v === 'all' ? undefined : v } }),
})
const typeOptions = computed(() => [...new Set(store.requirements.map((r) => r.type))])
const deliveryOptions = ['未计划', '待交付', '部分交付', '已验证']

const filtered = computed(() => {
  const kw = q.value.trim().toLowerCase()
  return store.requirements.filter((r) => {
    if (
      kw &&
      !`${r.id} ${r.title} ${r.upstream} ${store.userName(r.ownerId)}`.toLowerCase().includes(kw)
    )
      return false
    if (stage.value !== 'all' && r.currentStage !== stage.value) return false
    if (systemFilter.value !== 'all' && r.systemId !== systemFilter.value) return false
    if (ownerFilter.value !== 'all' && r.ownerId !== ownerFilter.value) return false
    if (typeFilter.value !== 'all' && r.type !== typeFilter.value) return false
    if (qualityFilter.value !== 'all' && r.quality !== qualityFilter.value) return false
    if (deliveryFilter.value !== 'all' && r.delivery !== deliveryFilter.value) return false
    if (versionFilter.value !== 'all') {
      const v = store.versions.find((x) => x.id === versionFilter.value)
      const inCand = r.candidateVersions.includes(versionFilter.value)
      const inFormal =
        v?.formalReqIds.includes(r.id) ||
        Boolean(r.prep?.units.some((u) => v?.formalUnitIds.includes(u.id)))
      if (!inCand && !inFormal) return false
    }
    if (
      quick.value === 'mine' &&
      r.ownerId !== store.actorId &&
      !store.tasks.some(
        (t) =>
          t.requirementId === r.id &&
          (t.ownerId === store.actorId || t.collaborators.includes(store.actorId)),
      )
    )
      return false
    if (
      quick.value === 'blocked' &&
      r.quality !== '阻断' &&
      !r.analysis?.questions.some((x) => x.blocking && x.status !== 'confirmed') &&
      !r.dev?.issues.some((x) => x.status === 'open')
    )
      return false
    if (quick.value === 'due' && r.plannedEnd > '2027-01-10') return false
    if (
      quick.value === 'todo' &&
      !(r.ownerId === store.actorId || r.dev?.issues.some((x) => x.status !== 'verified'))
    )
      return false
    return true
  })
})

const stats = computed(() => {
  const all = store.requirements
  return {
    total: all.length,
    blocked: all.filter((r) => r.quality === '阻断').length,
    analysis: all.filter((r) => r.currentStage === 'analysis').length,
    partial: all.filter((r) => r.delivery === '部分交付').length,
  }
})

// 保存视图
const saveOpen = ref(false)
const saveName = ref('')
function applySaved(v: { query: Record<string, string> }) {
  router.replace({ query: v.query })
}
function saveView() {
  if (!saveName.value.trim()) {
    report({ ok: false, message: '请填写视图名称' })
    return
  }
  store.savedViews.push({
    id: `SV-${Date.now()}`,
    name: saveName.value.trim(),
    query: Object.fromEntries(
      Object.entries(route.query).filter(([, v]) => v !== undefined) as [string, string][],
    ),
  })
  saveName.value = ''
  saveOpen.value = false
  report({ ok: true, message: '已保存当前筛选视图' })
}

// 导入
const importOpen = ref(false)
const importStep = ref<1 | 2>(1)
const form = reactive({
  title: '',
  systemId: 'sys-a',
  ownerId: 'u-lin',
  upstream: '',
  source: '',
  materialName: '',
  excerpt: '',
})
const parseChecked = ref(false)
const dupConfirmed = ref(false)
const duplicateHint =
  '相似需求提示：未发现完全重复，但与 REQ-2026-001「对账工作台筛选体验优化」主题相似；系统不自动合并，需人工确认后由需求责任人决定关联。'
const missingFields = computed(() => {
  const miss: string[] = []
  if (!form.title.trim()) miss.push('需求标题')
  if (!form.upstream.trim()) miss.push('上游编号')
  if (!form.excerpt.trim() || form.excerpt.trim().length < 10)
    miss.push('原始材料原文（至少 10 字）')
  if (!form.source.trim()) miss.push('来源')
  if (!form.ownerId) miss.push('责任人')
  return miss
})
const parsedPreview = computed(() => ({
  title: form.title.trim() || '待补充标题',
  category: form.excerpt.includes('校验')
    ? '功能优化'
    : form.excerpt.includes('筛选')
      ? '体验优化'
      : '待分类',
  systems: form.systemId === 'sys-a' ? '应用系统 A' : '应用系统 B',
  owner: store.userName(form.ownerId),
  excerpt: form.excerpt.trim(),
  aiHints: [
    form.excerpt.includes('筛选') || form.excerpt.includes('待确认')
      ? '检测到口径歧义，可在进入分析后运行「分析沟通纪要」或「识别需求疑问」生成候选'
      : '未识别明显口径歧义，可在分析阶段补充',
    '缺失字段识别：' +
      (form.excerpt.includes('日期') ? '统计日期取值时点未明确；' : '') +
      (form.excerpt.includes('状态') ? '状态字典口径未明确' : '必要信息基本完整'),
    '原始材料定位：第 1 段（预览）',
  ],
}))
function fillDemo() {
  form.title = '对账工作台导出格式优化'
  form.upstream = 'DEMO-BR-004'
  form.source = '业务例会纪要（合成示例）'
  form.materialName = 'DEMO-BR-004-导出格式优化.docx'
  form.ownerId = 'u-lin'
  form.excerpt =
    '业务提出对账工作台导出文件需支持按库存状态筛选待确认，统计日期口径尚未明确；导出格式与字段顺序沿用现有模板，是否包含已冻结记录待确认。'
}
function toPreview() {
  if (!form.excerpt.trim()) {
    report({ ok: false, message: '请填写或上传合成原始材料内容' })
    return
  }
  parseChecked.value = true
  dupConfirmed.value = false
  importStep.value = 2
}
function confirmImport() {
  if (missingFields.value.length) {
    report({ ok: false, message: `缺少必要字段：${missingFields.value.join('、')}` })
    return
  }
  if (!dupConfirmed.value) {
    report({ ok: false, message: '请先人工确认重复/相似需求处理方式（不自动合并），再创建草稿' })
    return
  }
  const res = store.importRequirement({
    ...form,
    materialName: form.materialName || '合成原始材料.txt',
  })
  if (report(res) && res.id) {
    importOpen.value = false
    importStep.value = 1
    form.title = ''
    form.upstream = ''
    form.source = ''
    form.materialName = ''
    form.excerpt = ''
    form.ownerId = 'u-lin'
    dupConfirmed.value = false
    router.push(`/requirements/${res.id}?from=${encodeURIComponent(route.fullPath)}`)
  }
}
function openImport() {
  importStep.value = 1
  parseChecked.value = false
  importOpen.value = true
}
function openDetail(id: string) {
  router.push({ path: `/requirements/${id}`, query: { from: route.fullPath } })
}
function stageItems(key: StageKey) {
  return store.requirements.filter((r) => r.currentStage === key && filtered.value.includes(r))
}
const boardStages = STAGES
</script>

<template>
  <div>
    <PageHeader
      title="需求管理"
      description="需求集合与十一阶段生命周期；所有视图共享同一需求实体。"
    >
      <template #actions>
        <Button variant="outline" size="sm" @click="saveOpen = true"
          ><BookmarkPlus class="size-4" /> 保存当前视图</Button
        >
        <Button size="sm" @click="openImport"><Plus class="size-4" /> 导入需求</Button>
      </template>
    </PageHeader>

    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardHeader class="pb-2"
            ><CardDescription>需求总数</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.total }}</CardTitle></CardHeader
          >
          <CardContent class="text-xs text-muted-foreground"
            >当前授权空间：研发一组 / 应用系统 A、B</CardContent
          >
        </Card>
        <Card>
          <CardHeader class="pb-2"
            ><CardDescription>阻断或受阻</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.blocked }}</CardTitle></CardHeader
          >
          <CardContent class="text-xs text-muted-foreground">阻断疑问或 Review 未整改</CardContent>
        </Card>
        <Card>
          <CardHeader class="pb-2"
            ><CardDescription>分析阶段</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.analysis }}</CardTitle></CardHeader
          >
          <CardContent class="text-xs text-muted-foreground">疑问、规格与评审办理中</CardContent>
        </Card>
        <Card>
          <CardHeader class="pb-2"
            ><CardDescription>部分交付</CardDescription
            ><CardTitle class="text-2xl tabular-nums">{{ stats.partial }}</CardTitle></CardHeader
          >
          <CardContent class="text-xs text-muted-foreground">分期需求按交付单元展示</CardContent>
        </Card>
      </div>

      <div class="flex flex-col gap-3 rounded-lg border p-3">
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative w-full sm:w-64">
            <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
            <Input v-model="q" placeholder="搜索编号、标题、上游编号、主责" class="h-9 pl-8" />
          </div>
          <Select v-model="stage">
            <SelectTrigger class="h-9 w-[140px]"><SelectValue placeholder="阶段" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部阶段</SelectItem>
              <SelectItem v-for="s in STAGES" :key="s.key" :value="s.key">{{ s.label }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="systemFilter">
            <SelectTrigger class="h-9 w-[140px]"><SelectValue placeholder="系统" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部系统</SelectItem>
              <SelectItem v-for="s in store.systems" :key="s.id" :value="s.id">{{
                s.name
              }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="ownerFilter">
            <SelectTrigger class="h-9 w-[130px]"
              ><SelectValue placeholder="责任人"
            /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部责任人</SelectItem>
              <SelectItem v-for="u in store.users" :key="u.id" :value="u.id">{{
                u.name
              }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="typeFilter">
            <SelectTrigger class="h-9 w-[124px]"><SelectValue placeholder="类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem v-for="t in typeOptions" :key="t" :value="t">{{ t }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="qualityFilter">
            <SelectTrigger class="h-9 w-[124px]"><SelectValue placeholder="质量" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部质量</SelectItem>
              <SelectItem value="阻断">阻断</SelectItem>
              <SelectItem value="待检查">待检查</SelectItem>
              <SelectItem value="待复核">待复核</SelectItem>
              <SelectItem value="SIT通过">SIT通过</SelectItem>
              <SelectItem value="通过">通过</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="deliveryFilter">
            <SelectTrigger class="h-9 w-[130px]"
              ><SelectValue placeholder="交付状态"
            /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部交付</SelectItem>
              <SelectItem v-for="d in deliveryOptions" :key="d" :value="d">{{ d }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="versionFilter">
            <SelectTrigger class="h-9 w-[140px]"
              ><SelectValue placeholder="候选/正式版本"
            /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部版本</SelectItem>
              <SelectItem v-for="v in store.versions" :key="v.id" :value="v.id">{{
                v.id
              }}</SelectItem>
            </SelectContent>
          </Select>
          <Select v-model="quick">
            <SelectTrigger class="h-9 w-[140px]"
              ><SelectValue placeholder="快捷筛选"
            /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部需求</SelectItem>
              <SelectItem value="mine">我参与的</SelectItem>
              <SelectItem value="todo">待我处理</SelectItem>
              <SelectItem value="blocked">受阻</SelectItem>
              <SelectItem value="due">临期</SelectItem>
            </SelectContent>
          </Select>
          <Tabs v-model="view" class="ml-auto">
            <TabsList>
              <TabsTrigger value="list" class="gap-1"><List class="size-4" />列表</TabsTrigger>
              <TabsTrigger value="kanban" class="gap-1"><Kanban class="size-4" />看板</TabsTrigger>
              <TabsTrigger value="timeline" class="gap-1"
                ><FileText class="size-4" />时间线</TabsTrigger
              >
            </TabsList>
          </Tabs>
        </div>
        <div v-if="store.savedViews.length" class="flex flex-wrap items-center gap-2">
          <span class="text-xs text-muted-foreground">已保存视图：</span>
          <Button
            v-for="v in store.savedViews"
            :key="v.id"
            variant="secondary"
            size="sm"
            class="h-7 text-xs"
            @click="applySaved(v)"
            >{{ v.name }}</Button
          >
        </div>
      </div>

      <!-- 列表 -->
      <div v-if="view === 'list'" class="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>编号</TableHead>
              <TableHead class="min-w-[200px]">需求名称</TableHead>
              <TableHead>上游编号</TableHead>
              <TableHead>系统</TableHead>
              <TableHead>类型</TableHead>
              <TableHead>主责</TableHead>
              <TableHead>当前阶段</TableHead>
              <TableHead>交付 / 质量</TableHead>
              <TableHead>候选版本</TableHead>
              <TableHead>计划完成</TableHead>
              <TableHead>风险</TableHead>
              <TableHead class="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="r in filtered"
              :key="r.id"
              class="cursor-pointer"
              @click="openDetail(r.id)"
            >
              <TableCell class="font-mono text-xs">{{ r.id }}</TableCell>
              <TableCell>
                <div class="font-medium">{{ r.title }}</div>
                <div class="text-xs text-muted-foreground">{{ r.rawMaterial?.name }}</div>
              </TableCell>
              <TableCell class="font-mono text-xs">{{ r.upstream }}</TableCell>
              <TableCell>{{ store.systemName(r.systemId) }}</TableCell>
              <TableCell>{{ r.type }}</TableCell>
              <TableCell>{{ store.userName(r.ownerId) }}</TableCell>
              <TableCell
                ><Badge variant="outline">{{ store.stageLabel(r.currentStage) }}</Badge></TableCell
              >
              <TableCell>
                <div class="flex flex-wrap gap-1">
                  <StatusBadge :status="r.delivery" />
                  <StatusBadge :status="r.quality" />
                </div>
              </TableCell>
              <TableCell>
                <div class="flex flex-wrap gap-1">
                  <Badge v-for="v in r.candidateVersions" :key="v" variant="secondary">{{
                    v
                  }}</Badge>
                  <span v-if="!r.candidateVersions.length" class="text-xs text-muted-foreground"
                    >—</span
                  >
                </div>
              </TableCell>
              <TableCell class="text-xs tabular-nums">{{ r.plannedEnd }}</TableCell>
              <TableCell><StatusBadge :status="r.risk" /></TableCell>
              <TableCell class="text-right">
                <Button variant="ghost" size="sm" @click.stop="openDetail(r.id)"
                  ><Eye class="size-4" /> 查看</Button
                >
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState
          v-if="!filtered.length"
          class="m-4"
          title="没有符合条件的需求"
          description="可调整筛选条件，或导入新的模拟需求。"
        />
      </div>

      <!-- 看板 -->
      <ScrollArea v-else-if="view === 'kanban'" orientation="horizontal" class="w-full pb-2">
        <div class="flex min-w-max gap-3">
          <div
            v-for="s in boardStages"
            :key="s.key"
            class="w-64 shrink-0 rounded-lg border bg-muted/30"
          >
            <div class="flex items-center justify-between border-b px-3 py-2 text-sm font-medium">
              <span>{{ s.label }}</span>
              <Badge variant="secondary">{{ stageItems(s.key).length }}</Badge>
            </div>
            <div class="flex flex-col gap-2 p-2">
              <button
                v-for="r in stageItems(s.key)"
                :key="r.id"
                class="flex flex-col gap-1.5 rounded-md border bg-card p-3 text-left shadow-xs hover:bg-accent"
                @click="openDetail(r.id)"
              >
                <div class="font-mono text-[11px] text-muted-foreground">{{ r.id }}</div>
                <div class="text-sm font-medium">{{ r.title }}</div>
                <div class="flex flex-wrap gap-1">
                  <StatusBadge :status="r.quality" />
                  <Badge v-if="r.delivery !== '未计划'" variant="outline">{{ r.delivery }}</Badge>
                </div>
                <div class="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{{ store.userName(r.ownerId) }}</span><span>{{ r.plannedEnd }}</span>
                </div>
              </button>
              <div
                v-if="!stageItems(s.key).length"
                class="px-2 py-4 text-center text-xs text-muted-foreground"
              >
                暂无需求
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>

      <!-- 时间线 -->
      <ScrollArea v-else orientation="horizontal" class="w-full rounded-lg border">
        <div class="min-w-[1000px]">
          <div
            class="grid grid-cols-[240px_repeat(11,minmax(56px,1fr))] border-b bg-muted/40 text-xs"
          >
            <div class="px-3 py-2 font-medium">需求</div>
            <div v-for="s in STAGES" :key="s.key" class="border-l px-1 py-2 text-center">
              {{ s.label }}
            </div>
          </div>
          <div
            v-for="r in filtered"
            :key="r.id"
            class="grid grid-cols-[240px_repeat(11,minmax(56px,1fr))] border-b last:border-b-0"
          >
            <button class="px-3 py-3 text-left hover:bg-accent" @click="openDetail(r.id)">
              <div class="truncate text-sm font-medium">{{ r.title }}</div>
              <div class="font-mono text-[11px] text-muted-foreground">
                {{ r.id }} · {{ store.userName(r.ownerId) }}
              </div>
            </button>
            <div
              v-for="(s, idx) in STAGES"
              :key="s.key"
              class="flex items-center justify-center border-l px-1 py-3"
            >
              <div
                class="h-6 w-full rounded-sm text-center text-[10px] leading-6"
                :class="
                  idx < STAGES.findIndex((x) => x.key === r.currentStage)
                    ? 'bg-primary text-primary-foreground'
                    : idx === STAGES.findIndex((x) => x.key === r.currentStage)
                      ? 'border-2 border-primary font-medium'
                      : 'bg-muted'
                "
                :title="`${r.id} · ${s.label}`"
              >
                {{
                  idx === STAGES.findIndex((x) => x.key === r.currentStage)
                    ? '当前'
                    : idx < STAGES.findIndex((x) => x.key === r.currentStage)
                      ? '✓'
                      : ''
                }}
              </div>
            </div>
          </div>
          <EmptyState v-if="!filtered.length" class="m-4" title="没有符合条件的需求" />
        </div>
      </ScrollArea>
    </div>

    <!-- 保存视图 -->
    <Dialog v-model:open="saveOpen">
      <DialogContent class="max-w-md">
        <DialogHeader>
          <DialogTitle>保存当前视图</DialogTitle>
          <DialogDescription>保存当前筛选条件，方便后续恢复。</DialogDescription>
        </DialogHeader>
        <div class="grid gap-2">
          <Label for="view-name">视图名称</Label>
          <Input id="view-name" v-model="saveName" placeholder="例如：我负责的阻断需求" />
        </div>
        <DialogFooter>
          <Button variant="outline" @click="saveOpen = false">取消</Button>
          <Button @click="saveView">保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <!-- 导入需求 -->
    <Dialog v-model:open="importOpen">
      <DialogContent class="flex max-h-[90vh] max-w-2xl flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>导入需求（模拟原始材料）</DialogTitle>
          <DialogDescription
            >支持手工登记或模拟上传
            Excel/Word/纪要；解析结果先预览，由人工确认后创建草稿。请勿填写真实资料。</DialogDescription
          >
        </DialogHeader>
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div v-if="importStep === 1" class="flex flex-col gap-3">
            <div
              class="flex items-center justify-between rounded-md border border-dashed p-3 text-sm"
            >
              <div class="flex items-center gap-2">
                <Upload class="size-4 text-muted-foreground" /><span>上传合成原始材料（模拟）</span>
              </div>
              <Button variant="outline" size="sm" @click="fillDemo"
                ><Download class="size-4" /> 填充示例材料</Button
              >
            </div>
            <div class="grid gap-3 sm:grid-cols-2">
              <div class="grid gap-1.5">
                <Label>需求标题</Label>
                <Input v-model="form.title" placeholder="例如：对账工作台导出格式优化" />
              </div>
              <div class="grid gap-1.5">
                <Label>上游编号</Label>
                <Input v-model="form.upstream" placeholder="DEMO-BR-004" />
              </div>
              <div class="grid gap-1.5">
                <Label>应用系统</Label>
                <Select v-model="form.systemId">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="s in store.systems" :key="s.id" :value="s.id">{{
                      s.name
                    }}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div class="grid gap-1.5">
                <Label>来源</Label>
                <Input v-model="form.source" placeholder="业务例会纪要（合成示例）" />
              </div>
              <div class="grid gap-1.5">
                <Label>责任人（接收确认）</Label>
                <Select v-model="form.ownerId">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="u in store.users.filter((x) => ['BA', 'PM'].includes(x.role))"
                      :key="u.id"
                      :value="u.id"
                      >{{ u.name }} · {{ u.roleLabel }}</SelectItem
                    >
                  </SelectContent>
                </Select>
              </div>
              <div class="grid gap-1.5 sm:col-span-2">
                <Label>原始材料文件名（模拟）</Label>
                <Input v-model="form.materialName" placeholder="DEMO-BR-004-需求材料.docx" />
              </div>
              <div class="grid gap-1.5 sm:col-span-2">
                <Label>原始材料原文摘录</Label>
                <Textarea
                  v-model="form.excerpt"
                  rows="4"
                  placeholder="粘贴合成材料原文；AI 解析仅作候选，不自动写入。"
                />
              </div>
            </div>
          </div>
          <div v-else class="flex flex-col gap-3">
            <div class="rounded-md border p-3 text-sm">
              <div class="mb-2 flex items-center gap-2 font-medium">
                <FileText class="size-4" /> 解析预览（模拟候选）
              </div>
              <div class="grid gap-2 sm:grid-cols-2">
                <div>
                  <span class="text-muted-foreground">标题：</span>{{ parsedPreview.title }}
                </div>
                <div>
                  <span class="text-muted-foreground">建议分类：</span>{{ parsedPreview.category }}
                </div>
                <div>
                  <span class="text-muted-foreground">应用系统：</span>{{ parsedPreview.systems }}
                </div>
                <div>
                  <span class="text-muted-foreground">上游编号：</span>{{ form.upstream || '缺失' }}
                </div>
                <div>
                  <span class="text-muted-foreground">责任人：</span>{{ parsedPreview.owner }}
                </div>
              </div>
              <div class="mt-2 text-xs text-muted-foreground">
                原文摘录：{{ parsedPreview.excerpt }}
              </div>
              <ul class="mt-2 list-disc pl-5 text-xs text-muted-foreground">
                <li v-for="h in parsedPreview.aiHints" :key="h">{{ h }}</li>
              </ul>
            </div>
            <div
              v-if="missingFields.length"
              class="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
            >
              缺失字段：{{ missingFields.join('、') }}。请返回补充后再确认创建草稿。
            </div>
            <div
              v-else
              class="flex flex-col gap-2 rounded-md border p-3 text-xs text-muted-foreground"
            >
              <div>{{ duplicateHint }}</div>
              <label class="flex items-start gap-2 text-foreground">
                <Checkbox v-model="dupConfirmed" class="mt-0.5" />
                <span
                  >已人工确认：不与相似需求自动合并；创建草稿后由责任人接收并决定是否人工关联（重复待处理不自动合并）。</span
                >
              </label>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter v-if="importStep === 1">
          <Button variant="outline" @click="importOpen = false">取消</Button>
          <Button @click="toPreview">AI 解析并预览</Button>
        </DialogFooter>
        <DialogFooter v-else>
          <Button variant="outline" @click="importStep = 1">返回修改（编辑提取字段）</Button>
          <Button :disabled="!!missingFields.length || !dupConfirmed" @click="confirmImport"
            >确认创建草稿</Button
          >
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
