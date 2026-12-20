<script setup lang="ts">
import { computed, ref } from 'vue'
import { BookMarked, Bot, KeyRound, Play, Plus, Sparkles } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'ai-knowledge'))
const models = computed(() => items.value.filter((s) => s.kind === 'model'))
const scenarios = computed(() => items.value.filter((s) => s.kind === 'scenario'))
const prompts = computed(() => items.value.filter((s) => s.kind === 'prompt'))
const knowledge = computed(() => items.value.filter((s) => s.kind === 'knowledge'))
const validations = computed(() => items.value.filter((s) => s.kind === 'validation'))
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)
const addKind = ref<'scenario' | 'knowledge'>('scenario')

function testScenario(s: SettingItem) {
  report(store.testSettingScenario(s.id))
}
function openAdd(kind: 'scenario' | 'knowledge') {
  addKind.value = kind
  addOpen.value = true
}
const extraFields = computed(() =>
  addKind.value === 'scenario'
    ? [
        { key: 'model', label: '使用模型（模拟）', placeholder: 'MODEL-DEMO-A（模拟）' },
        { key: 'object', label: '适用对象', placeholder: '需求 / 版本 / 生产' },
        { key: 'stage', label: '适用阶段', placeholder: '分析' },
        { key: 'output', label: '输出类型', placeholder: '疑问候选' },
        { key: 'strategy', label: '用途/策略与数据许可' },
      ]
    : [
        { key: 'type', label: '知识类型', placeholder: '规范 / 案例 / 制度' },
        { key: 'scope', label: '适用范围', placeholder: '开发 / 代码审查 / 投产准备' },
        { key: 'source', label: '来源与依据' },
      ],
)
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><Bot class="size-4" /> AI 模型治理（公共）</CardTitle
          ><CardDescription
            >模型身份、能力、用途、数据许可、资源与配额；真实密钥只显示掩码</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="m in models" :key="m.id" class="rounded-md border p-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ m.name }}</span><Badge variant="outline">{{
                m.code
              }}</Badge
              ><Badge variant="secondary">{{ m.version }}</Badge
              ><StatusBadge :status="m.status" />
            </div>
            <div class="mt-2 flex flex-wrap gap-1">
              <Badge v-for="c in m.data?.capability ?? []" :key="c" variant="secondary">{{
                c
              }}</Badge>
            </div>
            <div class="mt-2 grid gap-1 text-xs">
              <div><span class="text-muted-foreground">用途：</span>{{ m.data?.purpose }}</div>
              <div>
                <span class="text-muted-foreground">数据许可：</span>{{ m.data?.dataLicense }}
              </div>
              <div>
                <span class="text-muted-foreground">资源/配额：</span>{{ m.data?.resource }}
              </div>
              <div class="flex items-center gap-1">
                <KeyRound class="size-3.5 text-muted-foreground" /><span
                  class="text-muted-foreground"
                  >密钥凭据：</span
                ><code class="rounded bg-muted px-1">{{ m.data?.keyMask }}</code
                ><span class="text-muted-foreground">（仅掩码，不保存真实密钥）</span>
              </div>
            </div>
          </div>
          <div class="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
            模型不直接执行业务动作：所有输出为候选，需人工采纳并走源业务流程；禁止向外部模型提供真实银行资料、代码、客户信息和凭据。
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><Sparkles class="size-4" /> AI 场景、Prompt、验证集与质量评估</CardTitle
          ><CardDescription
            >场景定义对象/阶段/入口/输出；测试样例与质量评估独立展示，不代表真实模型质量</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="s in scenarios" :key="s.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ s.name }}</span><Badge
                variant="outline"
                >{{ s.code }}</Badge
              ><Badge variant="secondary">{{ s.version }}</Badge
              ><StatusBadge :status="s.status" />
            </div>
            <div class="mt-1">
              对象：{{ s.data?.object }} · 阶段：{{ s.data?.stage }} · 输出：{{ s.data?.output }}
            </div>
            <div class="mt-1 text-muted-foreground">
              模型：{{ s.data?.model }} · 策略：{{ s.data?.strategy }} · 验证集：{{
                s.data?.validation
              }}
            </div>
            <div v-if="s.data?.lastTest" class="mt-2 rounded bg-muted/50 p-2">
              <span class="font-medium">最近测试（{{ s.data.lastTest.at }}）：</span
              >{{ s.data.lastTest.result }}
            </div>
            <div class="mt-2 flex flex-wrap gap-1">
              <Button
                size="sm"
                variant="outline"
                class="h-7 text-xs"
                :disabled="!store.can('ai.run') && !store.can('settings.manage')"
                @click="testScenario(s)"
                ><Play class="size-3" /> 测试样例</Button
              >
            </div>
          </div>
          <div v-for="p in prompts" :key="p.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ p.name }}</span><Badge
                variant="outline"
                >{{ p.code }}</Badge
              ><Badge variant="secondary">{{ p.version }}</Badge
              ><StatusBadge :status="p.status" />
            </div>
            <div class="mt-1 rounded bg-muted/50 p-2">{{ p.data?.template }}</div>
            <div class="mt-1 text-muted-foreground">
              变量：{{ p.data?.variables }} · 关联场景：{{ p.data?.scenario }}
            </div>
          </div>
          <div v-for="v in validations" :key="v.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ v.name }}</span><Badge
                variant="outline"
                >{{ v.code }}</Badge
              ><Badge variant="secondary">{{ v.data?.score }}</Badge>
            </div>
            <div class="mt-1 text-muted-foreground">
              样例 {{ v.data?.samples }} 条 / 通过 {{ v.data?.passed }}；用例：{{
                (v.data?.cases ?? []).join('、')
              }}；最近运行 {{ v.data?.lastRun }}。小样本模拟结果不代表真实质量。
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="flex items-center gap-2 text-sm"
          ><BookMarked class="size-4" /> 工程知识（{{ knowledge.length }}）</CardTitle
        ><CardDescription
          >类型、版本、适用范围与候选审核；未审核规则只作建议，不作强制约束</CardDescription
        ></CardHeader
      >
      <CardContent class="flex flex-col gap-2">
        <div v-for="k in knowledge" :key="k.id" class="rounded-md border p-3 text-xs">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-medium text-foreground">{{ k.name }}</span><Badge variant="outline">{{
              k.code
            }}</Badge
            ><Badge variant="secondary">{{ k.data?.type }} · {{ k.version }}</Badge
            ><StatusBadge :status="k.status" />
          </div>
          <div class="mt-1">适用范围：{{ k.data?.scope }} · 来源：{{ k.data?.source }}</div>
          <div class="mt-1 text-muted-foreground">{{ k.note }}</div>
        </div>
        <div class="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage')"
            @click="openAdd('scenario')"
            ><Plus class="size-4" /> 新增 AI 场景（候选）</Button
          >
          <Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage')"
            @click="openAdd('knowledge')"
            ><Plus class="size-4" /> 新增工程知识</Button
          >
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">AI 与知识配置项（{{ items.length }}）</CardTitle
        ><CardDescription
          >草稿 → 测试样例 → 校验 → 审核发布 → 停用；候选场景不自动生效</CardDescription
        ></CardHeader
      >
      <CardContent
        ><SettingItemsTable :items="items" @select="(i) => (selected = i)"
      /></CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="ai-knowledge"
      :kind="addKind"
      :title="addKind === 'scenario' ? '新增 AI 场景（候选）' : '新增工程知识'"
      :extra-fields="extraFields"
      :description="
        addKind === 'scenario'
          ? '新场景保存为草稿，需测试样例、校验与审核发布后生效；仅使用合成数据。'
          : '新知识保存为草稿，审核发布后供 AI 场景引用。'
      "
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />
  </div>
</template>
