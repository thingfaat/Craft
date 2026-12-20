<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, Layers, Plus, ShieldAlert } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'quality-rules'))
const checklists = computed(() => items.value.filter((s) => s.kind === 'checklist'))
const checks = computed(() => items.value.filter((s) => s.kind === 'check'))
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)
const levelPreview = ref('需求')
const inherited = computed(() => {
  const base = checklists.value.flatMap((c) => c.data?.items ?? [])
  const extra =
    levelPreview.value === '版本'
      ? ['版本范围与三类定版证据', 'ITSM 正式授权与当前基线一致', '独立投产验证']
      : levelPreview.value === '人员'
        ? ['能力证据与授权分离', '主备与培养记录']
        : ['疑问关闭与分析评审', '规格与验收标准覆盖']
  return { base, extra }
})
const forcedChecks = computed(() => checks.value.filter((c) => c.data?.forced))
const ruleHistory = computed(() =>
  store.gates.map((g) => ({
    id: g.id,
    rule: g.rule,
    object: g.objectId,
    status: g.status,
    history: g.history.length,
  })),
)
function invalidate(item: SettingItem) {
  report(
    store.invalidateSetting(
      item.id,
      '规则依赖（如需求阶段/基线定义）变化，人工触发失效重核；历史引用保留',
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
            ><Layers class="size-4" /> CheckList 模板与继承</CardTitle
          ><CardDescription
            >公共模板 + 人员 / 需求 / 版本层级专项条件；继承不可减少公共强制项</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="c in checklists" :key="c.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ c.name }}</span><Badge variant="outline">{{
                c.code
              }}</Badge
              ><Badge variant="secondary">{{ c.version }}</Badge
              ><StatusBadge :status="c.status" />
            </div>
            <div class="mt-2 flex flex-wrap gap-1">
              <Badge v-for="it in c.data?.items ?? []" :key="it" variant="outline"
                ><Check class="mr-1 size-3" />{{ it }}</Badge
              >
            </div>
            <div class="mt-1 text-xs text-muted-foreground">
              被继承：{{ (c.data?.inheritedBy ?? []).join('、') }} · {{ c.data?.overrides }}
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs text-muted-foreground">层级预览：</span>
            <Button
              v-for="lv in ['需求', '版本', '人员']"
              :key="lv"
              size="sm"
              :variant="levelPreview === lv ? 'default' : 'outline'"
              class="h-7 text-xs"
              @click="levelPreview = lv"
              >{{ lv }}层</Button
            >
          </div>
          <div class="rounded-md border border-dashed p-3 text-xs">
            <div class="mb-1 font-medium text-foreground">
              {{ levelPreview }}层适用检查（模拟继承结果）
            </div>
            <div class="flex flex-wrap gap-1">
              <Badge v-for="it in inherited.base" :key="it" variant="secondary"
                >公共：{{ it }}</Badge
              ><Badge v-for="it in inherited.extra" :key="it" variant="outline"
                >{{ levelPreview }}专项：{{ it }}</Badge
              >
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><ShieldAlert class="size-4" /> 强制规则与门禁条件</CardTitle
          ><CardDescription
            >必要失败、未知、失效不可手动通过；专业代码规则复用代码审查工作区</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="c in forcedChecks" :key="c.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ c.name }}</span><Badge
                variant="outline"
                >{{ c.code }}</Badge
              ><Badge variant="destructive">{{ c.data?.gate }}</Badge
              ><StatusBadge :status="c.status" />
            </div>
            <div class="mt-1">层级：{{ c.data?.level }} · 条件：{{ c.data?.condition }}</div>
            <div class="mt-1 text-muted-foreground">所需证据：{{ c.data?.evidence }}</div>
            <div class="mt-2 flex flex-wrap gap-1">
              <Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('settings.manage')"
                @click="report(store.validateSetting(c.id))"
                >验证规则</Button
              >
              <Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('settings.manage')"
                @click="invalidate(c)"
                >失效重核</Button
              >
            </div>
          </div>
          <div class="rounded-md border p-3 text-xs text-muted-foreground">
            规则更新、基线变化及豁免到期都会触发重新核验；质量中心 G-001～
            读取同一版本规则。规则发布转质量规则设置，专业代码规则进入代码审查。
          </div>
          <Button size="sm" variant="outline" class="self-start" @click="$router.push('/quality')"
            >查看质量中心受影响对象</Button
          >
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">规则版本与当前门禁引用</CardTitle></CardHeader
      >
      <CardContent>
        <ScrollArea orientation="horizontal" class="w-full rounded-md border">
          <table class="w-max min-w-full text-sm">
            <thead>
              <tr class="border-b bg-muted/40 text-left text-xs">
                <th class="px-3 py-2">门禁</th>
                <th class="px-3 py-2">规则</th>
                <th class="px-3 py-2">对象</th>
                <th class="px-3 py-2">当前结论</th>
                <th class="px-3 py-2">核验历史</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in ruleHistory" :key="r.id" class="border-b last:border-b-0">
                <td class="px-3 py-2 font-mono text-xs">{{ r.id }}</td>
                <td class="px-3 py-2 text-sm">{{ r.rule }}</td>
                <td class="px-3 py-2 text-xs">{{ r.object }}</td>
                <td class="px-3 py-2"><StatusBadge :status="r.status" /></td>
                <td class="px-3 py-2 text-xs">{{ r.history }} 次</td>
              </tr>
            </tbody>
          </table>
        </ScrollArea>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">质量规则配置项（{{ items.length }}）</CardTitle
        ><CardDescription
          >验证、审核发布、失效重核；优先级与证据责任随版本保留</CardDescription
        ></CardHeader
      >
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end">
          <Button size="sm" :disabled="!store.can('settings.manage')" @click="addOpen = true"
            ><Plus class="size-4" /> 新增规则/检查模板</Button
          >
        </div>
        <SettingItemsTable :items="items" @select="(i) => (selected = i)" />
      </CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="quality-rules"
      kind="check"
      title="新增质量规则/检查项"
      :extra-fields="[
        { key: 'level', label: '层级（公共/需求/版本/人员）', placeholder: '需求' },
        { key: 'condition', label: '适用条件', placeholder: '例如：UAT 阶段' },
        { key: 'evidence', label: '所需证据' },
      ]"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
