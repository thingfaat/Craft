<script setup lang="ts">
import { computed, ref } from 'vue'
import { Download, FileSpreadsheet, FileText, Plus, Upload } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'docs-data'))
const docs = computed(() => items.value.filter((s) => s.kind === 'doc'))
const importItem = computed(() => items.value.find((s) => s.kind === 'import') ?? null)
const exportItem = computed(() => items.value.find((s) => s.kind === 'export') ?? null)
const migration = computed(() => items.value.find((s) => s.kind === 'migration') ?? null)
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)

function runImport() {
  const i = importItem.value
  if (!i) return
  const preview = i.data?.preview ?? []
  const clean = preview.filter((p) => !p.conflict)
  const conflicts = preview.length - clean.length
  report(
    store.appendSettingHistory(
      i.id,
      '执行导入批次（模拟）',
      `预检 ${preview.length} 行：可导入 ${clean.length} 行，冲突 ${conflicts} 行未自动合并；批次结果与字段映射已留痕`,
      {
        imported: clean.length,
        conflicts,
        lastBatch: {
          at: new Date().toISOString().slice(0, 16).replace('T', ' '),
          rows: preview.length,
          imported: clean.length,
          conflicts,
        },
      },
    ),
  )
}
function runExport() {
  const e = exportItem.value
  if (!e) return
  const count = (e.data?.exportCount ?? 0) + 1
  report(
    store.appendSettingHistory(
      e.id,
      '授权导出（模拟）',
      `按授权字段与固定快照导出第 ${count} 次：已脱敏（${(e.data?.fields ?? []).join('、')}）；记录已留痕`,
      {
        exportCount: count,
        lastExport: new Date().toISOString().slice(0, 16).replace('T', ' '),
        historyLog: [...(e.data?.historyLog ?? []), `第 ${count} 次授权导出（模拟，已脱敏）`],
      },
    ),
  )
}
function runMigration() {
  const m = migration.value
  if (!m) return
  if (m.status !== '启用') {
    report({
      ok: false,
      message: '迁移批次需先校验并审核发布（可点击下方配置项「校验 → 审核发布」）',
    })
    return
  }
  report(
    store.appendSettingHistory(
      m.id,
      '执行迁移接管批次（模拟）',
      `12 行中接管 ${m.data?.takenOver ?? 8} 行在途对象；未知 ${m.data?.unknown ?? 2} 行保持未知并标记，不补造历史证据`,
      {
        lastBatch: {
          at: new Date().toISOString().slice(0, 16).replace('T', ' '),
          takenOver: m.data?.takenOver ?? 8,
          unknown: m.data?.unknown ?? 2,
        },
      },
    ),
  )
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><FileText class="size-4" /> 文档资产、版本与证据引用</CardTitle
          ><CardDescription
            >统一文档版本、证据引用与基线索引；正式变更跳源流程，历史缺证不补造</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="d in docs" :key="d.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ d.name }}</span><Badge variant="outline">{{
                d.code
              }}</Badge
              ><Badge variant="secondary">{{ d.data?.version ?? d.version }}</Badge
              ><StatusBadge :status="d.status" />
            </div>
            <div class="mt-2 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span class="text-muted-foreground">证据引用：</span>{{ d.data?.evidenceRef }}
              </div>
              <div><span class="text-muted-foreground">基线索引：</span>{{ d.data?.baseline }}</div>
              <div>
                <span class="text-muted-foreground">分类：</span>{{ d.data?.classification }}
              </div>
              <div>
                <span class="text-muted-foreground">责任：</span>{{ store.userName(d.ownerId) }}
              </div>
            </div>
            <div class="mt-2 rounded bg-muted/50 p-2 text-xs">
              固定证据：REQ-2026-002 / SIT-RPT-V1.2.0-DU01-v1；V1.2.0 /
              ITSM-DEMO-1024（状态动态引用源对象）
            </div>
          </div>
          <div class="flex justify-between">
            <span class="text-xs text-muted-foreground"
              >文档修改不直接改基线，需在源需求/版本流程形成新版本。</span
            ><Button
              size="sm"
              variant="outline"
              :disabled="!store.can('settings.manage')"
              @click="addOpen = true"
              ><Plus class="size-4" /> 登记文档资产</Button
            >
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><FileSpreadsheet class="size-4" /> Excel 导入映射、预览与冲突</CardTitle
          ><CardDescription
            >映射 → 预检 → 冲突人工处理 → 正式批次 → 统计核验；不自动合并重复</CardDescription
          ></CardHeader
        >
        <CardContent v-if="importItem" class="flex flex-col gap-3 text-sm">
          <div class="rounded-md border p-3 text-xs">
            <div class="font-medium text-foreground">
              {{ importItem.name }} · {{ importItem.version }}
            </div>
            <div class="mt-1 text-muted-foreground">字段映射：{{ importItem.data?.columns }}</div>
          </div>
          <div class="rounded-md border">
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>行</TableHead><TableHead>需求标题</TableHead
                  ><TableHead>上游编号</TableHead><TableHead>系统</TableHead
                  ><TableHead>预检冲突</TableHead></TableRow
                ></TableHeader
              >
              <TableBody>
                <TableRow v-for="row in importItem.data?.preview ?? []" :key="row.row">
                  <TableCell class="text-xs">{{ row.row }}</TableCell><TableCell class="text-sm">{{
                    row.title
                  }}</TableCell
                  ><TableCell class="font-mono text-xs">{{ row.upstream }}</TableCell
                  ><TableCell class="text-xs">{{ row.system }}</TableCell>
                  <TableCell class="text-xs"
                    ><Badge v-if="row.conflict" variant="destructive">冲突</Badge>
                    <span v-if="row.conflict" class="text-destructive">{{
                      row.conflict
                    }}</span><span v-else class="text-muted-foreground">可导入</span></TableCell
                  >
                </TableRow>
              </TableBody>
            </Table>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Button size="sm" :disabled="!store.can('settings.manage')" @click="runImport"
              ><Upload class="size-4" /> 执行导入批次（模拟）</Button
            >
            <Badge v-if="importItem.data?.lastBatch" variant="secondary"
              >最近批次：{{ importItem.data.lastBatch.at }} · 导入
              {{ importItem.data.lastBatch.imported }} / 冲突
              {{ importItem.data.lastBatch.conflicts }}</Badge
            >
            <span v-if="importItem.data?.lastBatch" class="text-xs text-muted-foreground"
              >冲突行未自动合并；历史证据缺失不补造。</span
            >
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><Download class="size-4" /> 授权导出及记录</CardTitle
          ><CardDescription>授权字段与快照、脱敏与审计；无授权不外发</CardDescription></CardHeader
        >
        <CardContent v-if="exportItem" class="flex flex-col gap-2 text-sm">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-medium">{{ exportItem.name }}</span><Badge variant="outline">{{
              exportItem.code
            }}</Badge
            ><StatusBadge :status="exportItem.status" />
          </div>
          <div class="text-xs">
            <span class="text-muted-foreground">授权字段：</span
            >{{ (exportItem.data?.fields ?? []).join('、') }} · 脱敏
            {{ exportItem.data?.masked ? '是' : '否' }}
          </div>
          <div class="text-xs">
            <span class="text-muted-foreground">授权人：</span
            >{{ exportItem.data?.authorization }} · 已导出 {{ exportItem.data?.exportCount }} 次 ·
            最近 {{ exportItem.data?.lastExport || '—' }}
          </div>
          <div class="flex flex-wrap gap-1">
            <Badge
              v-for="(h, i) in exportItem.data?.historyLog ?? []"
              :key="i"
              variant="secondary"
              >{{ h }}</Badge
            >
          </div>
          <Button
            size="sm"
            class="self-start"
            :disabled="!store.can('settings.manage')"
            @click="runExport"
            ><Download class="size-4" /> 模拟授权导出（脱敏）</Button
          >
        </CardContent>
      </Card>

      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">历史迁移及在途接管</CardTitle
          ><CardDescription
            >来源、未知、当前接管与核验；未知项独立标记，不伪造接管结果</CardDescription
          ></CardHeader
        >
        <CardContent v-if="migration" class="flex flex-col gap-2 text-sm">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-medium">{{ migration.name }}</span><Badge variant="outline">{{
              migration.code
            }}</Badge
            ><Badge variant="secondary">{{ migration.version }}</Badge
            ><StatusBadge :status="migration.status" />
          </div>
          <div class="grid grid-cols-4 gap-2 text-center text-xs">
            <div class="rounded-md border p-2">
              <div class="text-muted-foreground">总行数</div>
              <div class="text-lg font-semibold tabular-nums">{{ migration.data?.rows }}</div>
            </div>
            <div class="rounded-md border p-2">
              <div class="text-muted-foreground">可接管</div>
              <div class="text-lg font-semibold tabular-nums">{{ migration.data?.takenOver }}</div>
            </div>
            <div class="rounded-md border p-2">
              <div class="text-muted-foreground">未知</div>
              <div class="text-lg font-semibold tabular-nums">{{ migration.data?.unknown }}</div>
            </div>
            <div class="rounded-md border p-2">
              <div class="text-muted-foreground">待处理</div>
              <div class="text-lg font-semibold tabular-nums">{{ migration.data?.pending }}</div>
            </div>
          </div>
          <ul class="list-disc pl-5 text-xs text-muted-foreground">
            <li
              v-for="c in Array.isArray(migration.data?.conflicts) ? migration.data.conflicts : []"
              :key="c"
            >
              {{ c }}
            </li>
          </ul>
          <div class="flex flex-wrap items-center gap-2">
            <Button size="sm" :disabled="!store.can('settings.manage')" @click="runMigration"
              >执行接管批次（模拟）</Button
            ><span class="text-xs text-muted-foreground"
              >需先校验发布迁移批次；来源与未知记录保留。</span
            >
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">文档与数据配置项（{{ items.length }}）</CardTitle></CardHeader
      >
      <CardContent
        ><SettingItemsTable :items="items" @select="(i) => (selected = i)"
      /></CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="docs-data"
      kind="doc"
      title="登记文档资产"
      :extra-fields="[
        { key: 'version', label: '文档版本', placeholder: 'v1.0' },
        { key: 'evidenceRef', label: '证据引用编号', placeholder: 'EV-DOC-002' },
        { key: 'baseline', label: '基线索引' },
        { key: 'classification', label: '分类', placeholder: '内部合成资料' },
      ]"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
