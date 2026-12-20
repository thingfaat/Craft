<script setup lang="ts">
import { computed, ref } from 'vue'
import { AlertTriangle, Cable, RefreshCw, ShieldCheck } from '@lucide/vue'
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
const items = computed(() => store.settings.filter((s) => s.section === 'integrations'))
const integrations = computed(() => items.value.filter((s) => s.kind === 'integration'))
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)

function act(i: SettingItem, action: 'test' | 'retry' | 'reconcile') {
  report(store.runIntegrationAction(i.id, action))
}
function mappingRows(i: SettingItem) {
  return (i.data?.mapping ?? '')
    .split('；')
    .filter(Boolean)
    .map((pair: string) => {
      const [external, craft] = pair.split('→').map((s) => s.trim())
      return { external: external ?? pair, craft: craft ?? '—' }
    })
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card v-for="i in integrations" :key="i.id">
        <CardHeader class="pb-3">
          <div class="flex flex-wrap items-center gap-2">
            <CardTitle class="flex items-center gap-2 text-sm"
              ><Cable class="size-4" /> {{ i.data?.platform ?? i.name }}</CardTitle
            ><Badge variant="outline">{{ i.code }}</Badge
            ><Badge variant="secondary">{{ i.version }}</Badge
            ><StatusBadge :status="i.status" /><Badge v-if="i.data?.conflict" variant="destructive"
              ><AlertTriangle class="mr-1 size-3" />同步冲突</Badge
            >
          </div>
          <CardDescription>{{ i.note }}</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-3 text-sm">
          <div class="grid gap-2 text-xs md:grid-cols-2">
            <div class="rounded-md border p-2">
              <div class="text-muted-foreground">服务身份</div>
              <code>{{ i.data?.serviceIdentity }}</code>
            </div>
            <div class="rounded-md border p-2">
              <div class="text-muted-foreground">允许能力（最小权限）</div>
              {{ i.data?.capabilities }}
            </div>
            <div class="rounded-md border p-2 md:col-span-2">
              <div class="text-muted-foreground">字段级权威来源</div>
              {{ i.data?.authoritative }}
            </div>
          </div>
          <div class="rounded-md border">
            <Table>
              <TableHeader
                ><TableRow
                  ><TableHead>外部对象/字段</TableHead><TableHead>映射到 Craft</TableHead></TableRow
                ></TableHeader
              >
              <TableBody
                ><TableRow v-for="(m, idx) in mappingRows(i)" :key="idx"
                  ><TableCell class="font-mono text-xs">{{ m.external }}</TableCell
                  ><TableCell class="font-mono text-xs">{{ m.craft }}</TableCell></TableRow
                ></TableBody
              >
            </Table>
          </div>
          <div class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <ShieldCheck class="size-3.5" /><span class="font-medium text-foreground"
                >最近操作：</span
              >{{ i.data?.lastAction }} · {{ i.data?.lastAt }}
              <Badge v-if="i.data?.reconciledAt" variant="outline"
                >已对账 {{ i.data.reconciledAt }}</Badge
              >
            </div>
            <div class="mt-1">{{ i.data?.lastResult }}</div>
            <div class="mt-1 text-destructive">
              同步成功 ≠ 外部正式授权；外部授权仍需在源流程登记凭证并核验基线。
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              :disabled="!store.can('settings.manage')"
              @click="act(i, 'test')"
              >连接测试（仅模拟）</Button
            >
            <Button
              size="sm"
              variant="outline"
              :disabled="!store.can('settings.manage')"
              @click="act(i, 'retry')"
              ><RefreshCw class="size-3.5" /> 重试同步</Button
            >
            <Button
              size="sm"
              variant="outline"
              :disabled="!store.can('settings.manage')"
              @click="act(i, 'reconcile')"
              >对账</Button
            >
          </div>
          <div>
            <div class="mb-1 text-xs font-medium text-muted-foreground">证据与日志（合成）</div>
            <div
              v-for="(log, idx) in i.data?.logs ?? []"
              :key="idx"
              class="border-l-2 py-0.5 pl-2 text-xs"
            >
              {{ log }}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">外部集成配置项（{{ items.length }}）</CardTitle
        ><CardDescription
          >新增、编辑、停用；连接测试、重试与对账均仅模拟，不访问真实外部平台</CardDescription
        ></CardHeader
      >
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end">
          <Button size="sm" :disabled="!store.can('settings.manage')" @click="addOpen = true"
            >新增外部平台（模拟）</Button
          >
        </div>
        <SettingItemsTable :items="items" @select="(i) => (selected = i)" />
      </CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="integrations"
      kind="integration"
      title="新增外部集成（模拟）"
      :extra-fields="[
        { key: 'platform', label: '平台名称' },
        { key: 'serviceIdentity', label: '服务身份' },
        { key: 'capabilities', label: '允许能力' },
        { key: 'authoritative', label: '字段权威来源' },
        { key: 'mapping', label: '映射（外部→Craft，分号分隔）' },
      ]"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
