<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Check, Eye, Search, Users } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import EmptyState from '@/components/shared/EmptyState.vue'
import AiWorkbench from '@/features/ai/components/AiWorkbench.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { User } from '@/types/workspace'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const view = ref<'list' | 'matrix'>('list')
const q = ref('')

const filtered = computed(() =>
  store.users.filter(
    (u) =>
      !q.value ||
      `${u.name} ${u.roleLabel} ${u.skills.join(' ')}`
        .toLowerCase()
        .includes(q.value.toLowerCase()),
  ),
)
const skillCols = computed(() => [...new Set(store.users.flatMap((u) => u.skills))])
const focusUser = computed<User | null>(
  () => store.users.find((u) => u.id === route.query.focus) ?? null,
)
function openUser(id: string) {
  router.replace({ query: { ...route.query, focus: id } })
}
function closeUser() {
  const query = { ...route.query }
  delete query.focus
  router.replace({ query })
}
function loadPct(u: User) {
  const cap = store.capacity(u.id)
  const available = cap.standard - cap.unavailable - cap.reserve
  return Math.min(100, Math.round((cap.allocated / Math.max(1, available)) * 100))
}
const focusTasks = computed(() =>
  focusUser.value
    ? store.tasks.filter(
        (t) => t.ownerId === focusUser.value!.id || t.collaborators.includes(focusUser.value!.id),
      )
    : [],
)
const focusCap = computed(() => (focusUser.value ? store.capacity(focusUser.value.id) : null))
const skillDraft = ref('')
const skillEvidenceDraft = ref('')
const growthEvidenceDraft = ref('')
function addSkill() {
  if (!focusUser.value) return
  if (report(store.addUserSkill(focusUser.value.id, skillDraft.value, skillEvidenceDraft.value))) {
    skillDraft.value = ''
    skillEvidenceDraft.value = ''
  }
}
function addGrowthEvidence() {
  if (!focusUser.value) return
  if (report(store.recordGrowthEvidence(focusUser.value.id, growthEvidenceDraft.value)))
    growthEvidenceDraft.value = ''
}
</script>

<template>
  <div>
    <PageHeader
      title="团队成员"
      description="人员档案、能力矩阵、主备与培养；角色与授权同能力等级独立。"
    >
      <template #actions>
        <Tabs v-model="view"
          ><TabsList
            ><TabsTrigger value="list">成员表</TabsTrigger
            ><TabsTrigger value="matrix">能力矩阵</TabsTrigger></TabsList
          ></Tabs
        >
      </template>
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div class="flex flex-wrap items-center gap-2 rounded-lg border p-3">
        <div class="relative w-full sm:w-64">
          <Search class="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input
            v-model="q"
            placeholder="搜索姓名、角色、能力"
            class="h-9 pl-8"
          />
        </div>
        <span class="ml-auto text-xs text-muted-foreground"
          >团队：研发一组（合成人员） · 容量周：2026-12-21</span
        >
      </div>

      <div v-if="view === 'list'" class="rounded-lg border">
        <Table>
          <TableHeader
            ><TableRow
              ><TableHead>人员</TableHead><TableHead>系统/团队</TableHead><TableHead>角色</TableHead
              ><TableHead>能力摘要</TableHead><TableHead>当前投入 / 剩余容量</TableHead
              ><TableHead>主备及培养</TableHead
              ><TableHead class="text-right">操作</TableHead></TableRow
            ></TableHeader
          >
          <TableBody>
            <TableRow
              v-for="u in filtered"
              :key="u.id"
              class="cursor-pointer"
              @click="openUser(u.id)"
            >
              <TableCell>
                <div class="flex items-center gap-2">
                  <div
                    class="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-medium"
                  >
                    {{ u.initials }}
                  </div>
                  <div>
                    <div class="font-medium">{{ u.name }}</div>
                    <div class="text-xs text-muted-foreground">{{ u.title }}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell class="text-xs">{{
                u.systems.map((s) => store.systemName(s)).join('、')
              }}</TableCell>
              <TableCell
                ><Badge variant="outline">{{ u.roleLabel }}</Badge></TableCell
              >
              <TableCell
                ><div class="flex flex-wrap gap-1">
                  <Badge v-for="s in u.skills" :key="s" variant="secondary">{{ s }}</Badge>
                </div></TableCell
              >
              <TableCell class="min-w-[180px]">
                <div class="flex items-center justify-between text-xs">
                  <span
                    >已分配 {{ store.capacity(u.id).allocated }}h / 可用
                    {{
                      store.capacity(u.id).standard -
                      store.capacity(u.id).unavailable -
                      store.capacity(u.id).reserve
                    }}h</span
                  ><span
                    :class="
                      store.capacity(u.id).remaining < 0
                        ? 'text-destructive'
                        : 'text-muted-foreground'
                    "
                    >剩余 {{ store.capacity(u.id).remaining }}h</span
                  >
                </div>
                <Progress class="mt-1 h-1.5" :model-value="loadPct(u)" />
                <div
                  v-if="store.capacity(u.id).conflict > 0"
                  class="mt-1 text-[11px] text-destructive"
                >
                  缺口 {{ store.capacity(u.id).conflict }}h
                </div>
              </TableCell>
              <TableCell class="text-xs">
                <div>{{ u.backupOf ? `备份：${store.userName(u.backupOf)}` : '无主备绑定' }}</div>
                <div class="text-muted-foreground">
                  {{ u.growth ? `培养：${u.growth}` : '暂无培养目标' }}
                </div>
              </TableCell>
              <TableCell class="text-right"
                ><Button size="sm" variant="ghost" @click.stop="openUser(u.id)"
                  ><Eye class="size-4" /> 档案</Button
                ></TableCell
              >
            </TableRow>
          </TableBody>
        </Table>
        <EmptyState v-if="!filtered.length" class="m-4" title="未找到成员" />
      </div>

      <ScrollArea v-else orientation="horizontal" class="w-full rounded-lg border">
        <div class="min-w-[900px]">
          <div
            class="grid border-b bg-muted/40 text-xs"
            :style="{
              gridTemplateColumns: `200px repeat(${skillCols.length}, minmax(96px, 1fr)) 90px`,
            }"
          >
            <div class="px-3 py-2 font-medium">成员</div>
            <div v-for="s in skillCols" :key="s" class="border-l px-2 py-2 text-center">
              {{ s }}
            </div>
            <div class="border-l px-2 py-2 text-center">培养</div>
          </div>
          <div
            v-for="u in filtered"
            :key="u.id"
            class="grid cursor-pointer items-center border-b text-sm last:border-b-0 hover:bg-accent"
            :style="{
              gridTemplateColumns: `200px repeat(${skillCols.length}, minmax(96px, 1fr)) 90px`,
            }"
            @click="openUser(u.id)"
          >
            <div class="px-3 py-2.5">
              <div class="font-medium">{{ u.name }}</div>
              <div class="text-xs text-muted-foreground">{{ u.roleLabel }}</div>
            </div>
            <div v-for="s in skillCols" :key="s" class="border-l px-2 py-2.5 text-center">
              <Check v-if="u.skills.includes(s)" class="mx-auto size-4" /><span
                v-else
                class="text-xs text-muted-foreground"
                >—</span
              >
            </div>
            <div class="border-l px-2 py-2.5 text-center text-xs">
              <Badge v-if="u.growth" variant="secondary">{{ u.growth }}</Badge><span v-else>—</span>
            </div>
          </div>
          <EmptyState v-if="!filtered.length" class="m-4" title="未找到成员" />
        </div>
      </ScrollArea>
      <p class="text-xs text-muted-foreground">
        能力矩阵由同一成员档案聚合，不复制能力记录；点击成员查看档案、证据、容量日历与任务。
      </p>

      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">AI 人员推荐、能力差距与培养建议（模拟）</CardTitle
          ><CardDescription
            >基于任务成果、历史能力记录与容量生成候选建议；采纳仅进入管理关注，不自动改变人员或任务分配。</CardDescription
          ></CardHeader
        >
        <CardContent
          ><AiWorkbench
            target-type="team"
            target-id="team-rd-01"
            :quick-types="[{ type: 'team-advice', label: '人员推荐与培养建议' }]"
        /></CardContent>
      </Card>
    </div>

    <Sheet
      :open="!!focusUser"
      @update:open="
        (val) => {
          if (!val) closeUser()
        }
      "
    >
      <SheetContent class="flex h-full w-full flex-col overflow-hidden sm:max-w-lg">
        <template v-if="focusUser">
          <SheetHeader>
            <SheetTitle class="flex items-center gap-2"
              ><Users class="size-4" /> {{ focusUser.name }} · {{ focusUser.roleLabel }}</SheetTitle
            >
            <SheetDescription>{{ focusUser.title }} · 模拟人员档案与稳定身份引用</SheetDescription>
          </SheetHeader>
          <ScrollArea class="min-h-0 flex-1 pr-2">
            <div class="mt-4 flex flex-col gap-4 text-sm">
              <div class="grid gap-2 sm:grid-cols-2">
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">系统 / 团队</div>
                  {{ focusUser.systems.map((s) => store.systemName(s)).join('、') }} · 研发一组
                </div>
                <div class="rounded-md border p-3">
                  <div class="text-xs text-muted-foreground">主备关系</div>
                  {{
                    focusUser.backupOf
                      ? `与 ${store.userName(focusUser.backupOf)} 互备`
                      : '暂未指定主备'
                  }}
                </div>
              </div>
              <div>
                <div class="mb-2 font-medium">能力与评价依据（修改后与能力矩阵同步）</div>
                <div class="flex flex-wrap gap-1">
                  <Badge v-for="s in focusUser.skills" :key="s" variant="secondary">{{ s }}</Badge>
                </div>
                <ul class="mt-2 list-disc pl-5 text-xs text-muted-foreground">
                  <li v-for="(e, i) in focusUser.evidence ?? []" :key="i">{{ e }}</li>
                  <li>参与 REQ-2026-002 续作治理并完成可追溯成果（模拟证据）</li>
                  <li>角色与授权独立于能力等级，不在人员档案中自动授予</li>
                </ul>
                <div class="mt-2 flex flex-col gap-2">
                  <Input
                    v-model="skillDraft"
                    class="h-8 text-xs"
                    placeholder="新增/调整专业能力项"
                  />
                  <Input
                    v-model="skillEvidenceDraft"
                    class="h-8 text-xs"
                    placeholder="评价依据 / 实际成果证据（必填并留痕）"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    class="self-start"
                    :disabled="!store.can('task.update') && !store.can('settings.manage')"
                    @click="addSkill"
                    >保存能力变更并记录依据</Button
                  >
                </div>
              </div>
              <div v-if="focusCap">
                <div class="mb-2 font-medium">容量日历（2026-12-21 周）</div>
                <div class="grid grid-cols-5 gap-2 text-center text-xs">
                  <div class="rounded-md border p-2">
                    <div class="text-muted-foreground">标准</div>
                    <div class="mt-1 font-semibold tabular-nums">{{ focusCap.standard }}h</div>
                  </div>
                  <div class="rounded-md border p-2">
                    <div class="text-muted-foreground">不可用</div>
                    <div class="mt-1 font-semibold tabular-nums">{{ focusCap.unavailable }}h</div>
                  </div>
                  <div class="rounded-md border p-2">
                    <div class="text-muted-foreground">运维预留</div>
                    <div class="mt-1 font-semibold tabular-nums">{{ focusCap.reserve }}h</div>
                  </div>
                  <div class="rounded-md border p-2">
                    <div class="text-muted-foreground">已分配</div>
                    <div class="mt-1 font-semibold tabular-nums">{{ focusCap.allocated }}h</div>
                  </div>
                  <div
                    class="rounded-md border p-2"
                    :class="focusCap.remaining < 0 ? 'border-destructive/50 text-destructive' : ''"
                  >
                    <div class="text-muted-foreground">剩余</div>
                    <div class="mt-1 font-semibold tabular-nums">{{ focusCap.remaining }}h</div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  class="mt-2"
                  @click="(closeUser(), router.push('/resources'))"
                  >在资源调度查看与预演</Button
                >
              </div>
              <div>
                <div class="mb-2 font-medium">任务与实际投入（{{ focusTasks.length }}）</div>
                <div
                  v-for="t in focusTasks"
                  :key="t.id"
                  class="mb-2 rounded-md border p-2.5 text-xs"
                >
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono">{{ t.id }}</span><span class="font-medium">{{
                      t.title
                    }}</span
                    ><StatusBadge class="ml-auto" :status="t.status" />
                  </div>
                  <div class="mt-1 text-muted-foreground">
                    预计 {{ t.estimateH }}h · 实际 {{ t.actualH }}h · {{ t.start }} ~ {{ t.end }} ·
                    {{ t.requirementId }}
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    class="mt-1 h-6 px-1 text-[11px]"
                    @click="
                      (closeUser(), router.push({ path: '/planning', query: { task: t.id } }))
                    "
                    >打开任务源对象</Button
                  >
                </div>
                <div v-if="!focusTasks.length" class="text-xs text-muted-foreground">
                  暂无直接分配任务
                </div>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 font-medium">培养与成长</div>
                <div class="grid gap-1 text-xs">
                  <div>
                    <span class="text-muted-foreground">培养目标：</span
                    >{{ focusUser.growth || '暂无' }}
                  </div>
                  <div>
                    <span class="text-muted-foreground">措施：</span>参与真实（模拟）需求交付 +
                    结对复核；责任：{{ store.userName(focusUser.backupOf ?? 'u-zhou') }}
                  </div>
                  <div>
                    <span class="text-muted-foreground">日期：</span>2027-01-31 前 ·
                    验证证据：独立完成至少 1 次复核并留痕
                  </div>
                  <div>
                    <span class="text-muted-foreground">阶段总结 / 已登记成果：</span
                    >{{ (focusUser.growthEvidence ?? []).join('；') || '待阶段结束填写' }}
                  </div>
                </div>
                <div class="mt-2 flex flex-col gap-2">
                  <Input
                    v-model="growthEvidenceDraft"
                    class="h-8 text-xs"
                    placeholder="登记培养阶段实际成果/效果证据"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    class="self-start"
                    :disabled="!store.can('task.update') && !store.can('review.verify')"
                    @click="addGrowthEvidence"
                    >登记培养成果</Button
                  >
                </div>
              </div>
            </div>
          </ScrollArea>
        </template>
      </SheetContent>
    </Sheet>
  </div>
</template>
