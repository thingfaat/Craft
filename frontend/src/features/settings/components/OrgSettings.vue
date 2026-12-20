<script setup lang="ts">
import { computed, ref } from 'vue'
import { Building2, Network, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'org'))
const teams = computed(() => items.value.filter((s) => s.kind === 'team'))
const systems = computed(() => items.value.filter((s) => s.kind === 'system'))
const modules = computed(() => items.value.filter((s) => s.kind === 'module'))
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)
const extraFields = [
  { key: 'modules', label: '业务模块/组件（逗号分隔）', placeholder: '交易入账, 对账工作台' },
  { key: 'envs', label: '环境（逗号分隔）', placeholder: 'SIT, UAT, 生产（模拟）' },
  { key: 'deps', label: '外围依赖（逗号分隔）', placeholder: 'ITSM（模拟）, 代码仓库（模拟）' },
]
const relationHistory = computed(() =>
  store.auditLog
    .filter((a) => /组织|团队|系统|模块|关系/.test(a.action) || /应用系统|团队|模块/.test(a.detail))
    .slice(0, 8),
)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><Building2 class="size-4" /> 组织树</CardTitle
          ><CardDescription
            >组织层级、团队与应用系统归属；关系变化保留历史</CardDescription
          ></CardHeader
        >
        <CardContent class="text-sm">
          <div class="rounded-md border p-3">
            <div class="font-medium">Craft 演示组织（合成）</div>
            <div class="mt-2 ml-4 border-l pl-3">
              <div
                v-for="t in teams.filter((x) => (x.data?.memberCount ?? 0) > 0)"
                :key="t.id"
                class="mb-2"
              >
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium">{{ t.name }}</span><Badge variant="outline">{{
                    t.code
                  }}</Badge
                  ><span class="text-xs text-muted-foreground"
                    >负责人 {{ store.userName(t.data?.leadId ?? 'u-zhou') }} ·
                    {{ t.data?.memberCount }} 人</span
                  >
                </div>
                <div class="mt-1 ml-4 border-l pl-3 text-xs text-muted-foreground">
                  主备：{{ t.data?.backupPairs }} · 归属系统：{{
                    (t.data?.systems ?? []).map((s: string) => store.systemName(s)).join('、')
                  }}
                </div>
              </div>
              <div v-for="s in systems" :key="s.id" class="mb-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-medium">{{ s.name }}</span><Badge variant="outline">{{
                    s.code
                  }}</Badge
                  ><span class="text-xs text-muted-foreground"
                    >负责人 {{ store.userName(s.ownerId) }} · {{ s.status }}</span
                  >
                </div>
                <div class="mt-1 ml-4 border-l pl-3 text-xs text-muted-foreground">
                  业务模块：{{ (s.data?.modules ?? []).join('、') }}
                </div>
              </div>
              <div class="mt-2 flex flex-wrap gap-1 text-xs">
                <Badge
                  v-for="u in store.users.filter((x) => x.systems.length > 1)"
                  :key="u.id"
                  variant="secondary"
                  >{{ u.name }} 共享：{{
                    u.systems.map((x) => store.systemName(x)).join(' / ')
                  }}</Badge
                >
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><Network class="size-4" /> 业务模块、环境与外围依赖</CardTitle
          ><CardDescription
            >模块组件与依赖被需求影响面、版本交付与 AI 上下文引用</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="m in modules" :key="m.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ m.name }}</span><Badge variant="outline">{{
                m.code
              }}</Badge
              ><span class="text-xs text-muted-foreground">{{
                m.data?.systemId ? store.systemName(m.data.systemId) : ''
              }}</span>
            </div>
            <div class="mt-1 flex flex-wrap gap-1 text-xs">
              <Badge v-for="c in m.data?.components ?? []" :key="c" variant="secondary">{{
                c
              }}</Badge>
            </div>
            <div class="mt-1 text-xs text-muted-foreground">
              环境：{{ (m.data?.environments ?? []).join('、') }} · 依赖：{{
                (m.data?.dependencies ?? []).join('、')
              }}
            </div>
          </div>
          <div v-for="s in systems" :key="s.id" class="rounded-md border p-3 text-xs">
            <div class="font-medium text-foreground">{{ s.name }}</div>
            <div class="mt-1">环境：{{ (s.data?.envs ?? []).join('、') || '—' }}</div>
            <div>外围依赖：{{ (s.data?.deps ?? []).join('、') || '—' }}</div>
          </div>
          <div v-if="!systems.length && !modules.length" class="text-xs text-muted-foreground">
            暂无系统与模块档案
          </div>
        </CardContent>
      </Card>
    </div>
    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">组织与系统配置项（{{ items.length }}）</CardTitle
        ><CardDescription
          >新增、编辑、合法停用与关系历史；停用不删除历史引用</CardDescription
        ></CardHeader
      >
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end">
          <Button size="sm" :disabled="!store.can('settings.manage')" @click="addOpen = true"
            ><Plus class="size-4" /> 新增团队/系统配置</Button
          >
        </div>
        <SettingItemsTable :items="items" @select="(i) => (selected = i)" />
        <div class="rounded-md border p-3 text-xs">
          <div class="mb-2 font-medium text-foreground">关系历史（审计）</div>
          <div v-for="(h, i) in relationHistory" :key="i" class="py-0.5">
            <span class="font-medium">{{ h.action }}</span> · {{ h.actor }} · {{ h.at }} ·
            {{ h.detail }}
          </div>
          <div v-if="!relationHistory.length" class="text-muted-foreground">暂无关系变更记录</div>
        </div>
      </CardContent>
    </Card>
    <ConfigCreateDialog
      v-model:open="addOpen"
      section="org"
      kind="system"
      title="新增组织/系统配置"
      :extra-fields="extraFields"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
