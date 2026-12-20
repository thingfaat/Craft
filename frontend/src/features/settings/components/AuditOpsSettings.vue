<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, DatabaseBackup, Play, RotateCcw, ShieldAlert } from '@lucide/vue'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'audit-ops'))
const tasks = computed(() => items.value.filter((s) => s.kind === 'task'))
const exceptions = computed(() => items.value.filter((s) => s.kind === 'exception'))
const securities = computed(() => items.value.filter((s) => s.kind === 'security'))
const backups = computed(() => items.value.filter((s) => s.kind === 'backup'))
const upgrades = computed(() => items.value.filter((s) => s.kind === 'upgrade'))
const selected = ref<SettingItem | null>(null)
const auditQuery = ref('')
const auditFilter = ref('all')
const filteredAudit = computed(() =>
  store.auditLog
    .filter((a) => {
      if (auditQuery.value && !`${a.actor} ${a.action} ${a.detail}`.includes(auditQuery.value))
        return false
      if (auditFilter.value === 'ai' && !a.action.includes('AI') && !a.detail.includes('AI'))
        return false
      if (auditFilter.value === 'correction' && !a.action.includes('更正')) return false
      if (
        auditFilter.value === 'permission' &&
        !a.action.includes('权限') &&
        !a.action.includes('角色')
      )
        return false
      return true
    })
    .slice(0, 40),
)

const correctOpen = ref(false)
const correctTarget = ref<{ at: string; actor: string; action: string } | null>(null)
const correctReason = ref('')
function openCorrect(a: { at: string; actor: string; action: string }) {
  if (!store.can('audit.view')) {
    report({ ok: false, message: '审计授权更正需平台管理员角色（方舟）' })
    return
  }
  correctTarget.value = a
  correctReason.value = ''
  correctOpen.value = true
}
function submitCorrect() {
  if (!correctTarget.value) return
  const res = store.correctAudit(correctTarget.value.at, correctReason.value)
  if (report(res)) correctOpen.value = false
}

function retryTask(t: SettingItem) {
  report(store.runOpsTask(t.id, 'retry'))
}
function verifyException(e: SettingItem) {
  report(
    store.appendSettingHistory(
      e.id,
      '一致性只读核验',
      `核对源对象 REQ-2026-003 Review 状态为待复核；本页不直接修改业务数据库，已生成源流程处置建议并保留原记录`,
      { checked: true },
    ),
  )
}
function verifyBackup(b: SettingItem) {
  report(store.runOpsTask(b.id, 'verify'))
}
function checkUpgrade(u: SettingItem) {
  report(
    store.appendSettingHistory(
      u.id,
      '升级包预检（模拟）',
      '工程构建通过、数据兼容性预检通过、回退方案已登记；仍需授权环境与正式工程验证，不直接用于生产',
      { checked: true },
    ),
  )
}
function submitUpgrade(u: SettingItem) {
  report(
    store.appendSettingHistory(
      u.id,
      '提交授权环境验证',
      '等待授权环境与离线交付验证；验证通过前不执行升级',
      { submitted: true },
    ),
  )
}
const aiAuditCount = computed(() => store.aiTasks.length)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><ShieldAlert class="size-4" /> 操作 / 访问 / AI 审计及授权更正</CardTitle
          ><CardDescription
            >原始记录保留，不覆盖；更正需授权并记录原因（当前角色：{{
              store.currentUser.name
            }}）</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-2">
          <div class="flex flex-wrap gap-2">
            <Input
              v-model="auditQuery"
              class="h-8 max-w-xs text-xs"
              placeholder="搜索操作人、动作、详情"
            />
            <Button
              v-for="f in [
                { v: 'all', l: '全部' },
                { v: 'ai', l: 'AI 任务' },
                { v: 'permission', l: '权限拒绝' },
                { v: 'correction', l: '更正记录' },
              ]"
              :key="f.v"
              size="sm"
              :variant="auditFilter === f.v ? 'default' : 'outline'"
              class="h-8 text-xs"
              @click="auditFilter = f.v"
              >{{ f.l }}</Button
            >
          </div>
          <ScrollArea class="h-[340px] rounded-md border">
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>时间</TableHead><TableHead>操作人</TableHead
                  ><TableHead>动作</TableHead><TableHead>详情</TableHead
                  ><TableHead class="text-right">更正</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="(a, i) in filteredAudit" :key="i">
                  <TableCell class="whitespace-nowrap text-[11px] tabular-nums">{{
                    a.at
                  }}</TableCell>
                  <TableCell class="text-xs">{{ a.actor }}</TableCell>
                  <TableCell
                    ><Badge variant="outline">{{ a.action }}</Badge></TableCell
                  >
                  <TableCell class="max-w-[240px] text-xs text-muted-foreground">{{
                    a.detail
                  }}</TableCell>
                  <TableCell class="text-right"
                    ><Button
                      size="sm"
                      variant="ghost"
                      class="h-7 px-2 text-xs"
                      @click="openCorrect(a)"
                      >授权更正</Button
                    ></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
            <div v-if="!filteredAudit.length" class="p-4 text-center text-xs text-muted-foreground">
              没有匹配的审计记录
            </div>
          </ScrollArea>
          <div class="text-xs text-muted-foreground">
            已记录 {{ store.auditLog.length }} 条审计（含 AI 任务
            {{ aiAuditCount }} 条工作记录关联）；更正生成新记录，不删除原记录。
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">后台任务及恢复</CardTitle
          ><CardDescription
            >尝试、部分成功、未知与合法重试；重试前核验真实状态，不伪造完成</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="t in tasks" :key="t.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs">{{ t.code }}</span><span class="font-medium">{{
                t.name
              }}</span
              ><StatusBadge :status="t.status === '成功' ? '成功' : '失败'" /><Badge
                variant="outline"
                >尝试 {{ t.data?.attempts ?? 1 }} 次</Badge
              >
            </div>
            <div class="mt-1 text-xs text-muted-foreground">
              {{ t.data?.lastResult }} · {{ t.updatedAt }}
            </div>
            <div class="mt-2 flex flex-wrap gap-2">
              <Button
                v-if="t.status !== '成功'"
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('settings.manage')"
                @click="retryTask(t)"
                ><RotateCcw class="size-3" /> 核验后合法重试</Button
              >
              <Badge v-else variant="secondary">已恢复/完成，保留历史尝试</Badge>
            </div>
          </div>
          <div class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <Badge variant="outline">恢复策略</Badge
              >{{ items.find((x) => x.kind === 'runtime')?.note }}
            </div>
            <div class="mt-1 text-muted-foreground">
              {{ items.find((x) => x.kind === 'runtime')?.data?.policy }}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">业务异常及一致性核验</CardTitle
          ><CardDescription
            >只读核验真实效果，源流程处置，禁止直接改业务库</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="e in exceptions" :key="e.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono">{{ e.code }}</span><StatusBadge :status="e.status" /><Badge
                v-if="e.data?.checked"
                variant="secondary"
                >已核验</Badge
              >
            </div>
            <div class="mt-1 font-medium text-foreground">{{ e.name }}</div>
            <div class="mt-1">对象：{{ e.data?.object }}</div>
            <div class="mt-1 text-muted-foreground">差异：{{ e.data?.diff }}</div>
            <div class="mt-1 text-muted-foreground">处置建议：{{ e.data?.proposal }}</div>
            <Button
              size="sm"
              variant="outline"
              class="mt-2 h-7 text-xs"
              :disabled="!store.can('settings.manage') || e.data?.checked"
              @click="verifyException(e)"
              >只读一致性核验</Button
            >
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">安全及敏感数据管理</CardTitle
          ><CardDescription>权限、数据分类、模型与附件独立授权</CardDescription></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="s in securities" :key="s.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ s.name }}</span><Badge
                variant="outline"
                >{{ s.code }}</Badge
              ><StatusBadge :status="s.status" />
            </div>
            <div class="mt-1">分类：{{ s.data?.classification }}</div>
            <div class="mt-1">
              <span class="text-muted-foreground">模型策略：</span>{{ s.data?.modelPolicy }}
            </div>
            <div class="mt-1">
              <span class="text-muted-foreground">附件策略：</span>{{ s.data?.attachmentPolicy }}
            </div>
            <div class="mt-1">
              <span class="text-muted-foreground">密钥策略：</span>{{ s.data?.keyPolicy }}
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><DatabaseBackup class="size-4" /> 备份恢复、业务对账与升级</CardTitle
          ><CardDescription
            >恢复核验缺证不视为恢复；升级需授权环境与正式工程验证</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="b in backups" :key="b.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono">{{ b.code }}</span><span
                class="font-medium text-foreground"
                >{{ b.name }}</span
              ><StatusBadge :status="b.status === '成功' ? '成功' : '待恢复'" />
            </div>
            <div class="mt-1">快照 {{ b.data?.snapshot }} · {{ b.data?.scope }}</div>
            <div class="mt-1 text-muted-foreground">{{ b.data?.lastResult }}</div>
            <Button
              size="sm"
              variant="outline"
              class="mt-2 h-7 text-xs"
              :disabled="!store.can('settings.manage') || b.status === '成功'"
              @click="verifyBackup(b)"
              ><Check class="size-3" /> 恢复核验与业务对账（模拟）</Button
            >
          </div>
          <div v-for="u in upgrades" :key="u.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono">{{ u.code }}</span><span
                class="font-medium text-foreground"
                >{{ u.name }}</span
              ><StatusBadge :status="u.status" /><Badge v-if="u.data?.checked" variant="secondary"
                >预检通过</Badge
              >
            </div>
            <div class="mt-1">
              目标 {{ u.data?.targetVersion }} · 环境 {{ u.data?.env }} · 检查：{{
                (u.data?.checks ?? []).join('、')
              }}
            </div>
            <div class="mt-2 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('settings.manage')"
                @click="checkUpgrade(u)"
                ><Play class="size-3" /> 升级包预检</Button
              >
              <Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('settings.manage') || !u.data?.checked"
                @click="submitUpgrade(u)"
                >提交授权环境验证</Button
              >
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">审计与运行配置项（{{ items.length }}）</CardTitle
        ><CardDescription
          >操作/访问/AI 审计、后台任务、安全与运行配置记录</CardDescription
        ></CardHeader
      >
      <CardContent
        ><SettingItemsTable :items="items" @select="(i) => (selected = i)"
      /></CardContent>
    </Card>

    <ConfigHistorySheet :item="selected" @close="selected = null" />

    <Dialog v-model:open="correctOpen">
      <DialogContent class="flex max-h-[90vh] max-w-md flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>审计授权更正</DialogTitle
          ><DialogDescription
            >不覆盖原审计记录：针对 {{ correctTarget?.at }} · {{ correctTarget?.actor }} ·
            {{ correctTarget?.action }} 新增更正记录，需填写授权依据。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-1.5">
            <Label>更正原因与授权依据</Label
            ><Textarea
              v-model="correctReason"
              rows="3"
              placeholder="例如：原记录对象编号笔误，经平台管理员授权更正说明"
            />
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="correctOpen = false">取消</Button
          ><Button :disabled="!store.can('audit.view')" @click="submitCorrect"
            >提交更正记录</Button
          ></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
