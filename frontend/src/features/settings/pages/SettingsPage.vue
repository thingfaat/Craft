<script setup lang="ts">
import { computed, type Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Settings } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import OrgSettings from '@/features/settings/components/OrgSettings.vue'
import PermissionSettings from '@/features/settings/components/PermissionSettings.vue'
import WorkflowSettings from '@/features/settings/components/WorkflowSettings.vue'
import QualityRuleSettings from '@/features/settings/components/QualityRuleSettings.vue'
import BaseConfigSettings from '@/features/settings/components/BaseConfigSettings.vue'
import AiKnowledgeSettings from '@/features/settings/components/AiKnowledgeSettings.vue'
import DocsDataSettings from '@/features/settings/components/DocsDataSettings.vue'
import StatsNotifySettings from '@/features/settings/components/StatsNotifySettings.vue'
import IntegrationSettings from '@/features/settings/components/IntegrationSettings.vue'
import AuditOpsSettings from '@/features/settings/components/AuditOpsSettings.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()

const sections = [
  {
    key: 'org',
    label: '组织与系统',
    desc: '组织树、团队、应用档案、模块组件、环境与外围依赖',
    views: ['组织机构', '研发团队', '应用系统档案', '业务模块及组件', '环境及外围依赖'],
  },
  {
    key: 'permission',
    label: '权限管理',
    desc: '人员账号、任职、角色授权、职责分离、权限预演与临时授权',
    views: [
      '人员及账号',
      '系统任职及交接',
      '角色及授权',
      '职责分离及权限预演',
      '临时授权及审批代理',
    ],
  },
  {
    key: 'workflow',
    label: '流程与审批',
    desc: '流程模板画布、审批必要角色、实例迁移与公共模板目录',
    views: [
      '流程模板',
      '审批规则',
      '流程实例',
      '公共模板目录',
      '模板校验与发布',
      '模板生效与迁移',
      '审批运行及证据',
    ],
  },
  {
    key: 'quality-rules',
    label: '质量规则',
    desc: 'CheckList 模板、人员/需求/版本层级、专项条件、强制门禁与版本',
    views: ['检查模板与继承', '门禁规则', '风险接受规则', '规则版本校验发布'],
  },
  {
    key: 'base-config',
    label: '基础配置',
    desc: '字典、字段元数据、数据标准、配置层级与工作日历',
    views: [
      '统一数据字典',
      '业务元数据',
      '外部标准映射',
      '数据标准质量联动',
      '公共业务配置',
      '工作日历及单位',
    ],
  },
  {
    key: 'ai-knowledge',
    label: 'AI 与知识配置',
    desc: '模型身份/能力/用途/数据许可、场景、Prompt、策略、验证集与工程知识',
    views: ['AI 模型、场景和验证', 'Prompt 与策略', '工程知识', '验证集与质量评估'],
  },
  {
    key: 'docs-data',
    label: '文档与数据',
    desc: '统一文档版本、证据引用、基线索引、Excel 导入映射与授权导出',
    views: [
      '文档资产',
      '文档版本与证据',
      '基线及变更索引',
      'Excel 导入',
      '导入冲突及结果',
      '导出及记录',
      '迁移及接管',
    ],
  },
  {
    key: 'stats-notify',
    label: '统计与通知配置',
    desc: '指标口径、快照、报告模板、通知触发与接收责任',
    views: ['指标、报告及通知规则', '快照及数据可信度'],
  },
  {
    key: 'integrations',
    label: '外部集成',
    desc: '平台、服务身份、允许能力、字段权威来源、同步与对账（全部模拟）',
    views: ['外部平台及授权', '外部对象及字段映射', '同步冲突及事件'],
  },
  {
    key: 'audit-ops',
    label: '审计与运行管理',
    desc: '操作/访问/AI 审计、后台任务、业务异常、安全、备份对账与升级',
    views: [
      '平台运行',
      '后台任务及恢复',
      '业务异常及一致性',
      '安全及敏感资料',
      '备份恢复及对账',
      '升级及离线交付',
      '审计及历史更正',
    ],
  },
]
const panels: Record<string, Component> = {
  org: OrgSettings,
  permission: PermissionSettings,
  workflow: WorkflowSettings,
  'quality-rules': QualityRuleSettings,
  'base-config': BaseConfigSettings,
  'ai-knowledge': AiKnowledgeSettings,
  'docs-data': DocsDataSettings,
  'stats-notify': StatsNotifySettings,
  integrations: IntegrationSettings,
  'audit-ops': AuditOpsSettings,
}
const activeKey = computed(() =>
  sections.some((s) => s.key === route.params.section) ? String(route.params.section) : 'org',
)
const active = computed(() => sections.find((s) => s.key === activeKey.value)!)
const activePanel = computed(() => panels[activeKey.value])
</script>

<template>
  <div>
    <PageHeader
      title="系统设置"
      :description="`独立管理空间（十入口）；设置变更仅影响原型模拟数据与历史，不修改真实配置。当前角色：${store.currentUser.name} · ${store.currentUser.roleLabel}。`"
    >
      <template #actions
        ><Badge variant="outline">模拟配置空间</Badge
        ><Badge variant="secondary">需平台管理员维护（方舟）</Badge></template
      >
    </PageHeader>
    <div class="grid gap-4 p-4 lg:grid-cols-[220px_minmax(0,1fr)] lg:p-6">
      <ScrollArea orientation="horizontal" class="w-full self-start rounded-lg border lg:w-auto">
        <nav class="flex min-w-max flex-row gap-1 p-2 lg:min-w-0 lg:flex-col">
          <button
            v-for="s in sections"
            :key="s.key"
            class="flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors"
            :class="activeKey === s.key ? 'bg-accent font-medium' : 'hover:bg-accent/60'"
            @click="router.push(`/settings/${s.key}`)"
          >
            <Settings class="size-3.5 text-muted-foreground" /><span class="whitespace-nowrap">{{
              s.label
            }}</span>
          </button>
        </nav>
      </ScrollArea>
      <div class="flex min-w-0 flex-col gap-4">
        <Card>
          <CardHeader class="pb-3">
            <div class="flex flex-wrap items-center gap-2">
              <CardTitle class="text-base">{{ active.label }}</CardTitle><Badge variant="outline"
                >设置入口 {{ sections.findIndex((s) => s.key === activeKey) + 1 }} / 10</Badge
              ><Badge variant="secondary">合成数据 · 模拟办理</Badge>
            </div>
            <CardDescription>{{ active.desc }}</CardDescription>
          </CardHeader>
          <CardContent class="flex flex-col gap-3">
            <div class="flex flex-wrap gap-1.5">
              <Badge v-for="v in active.views" :key="v" variant="outline">{{ v }}</Badge>
            </div>
            <p class="text-xs text-muted-foreground">
              本入口对应对象、规则与运行记录均以合成示例展示；编辑、预检、版本与历史只作用于原型本地状态，真实身份、外部集成和后台运行未连接。
            </p>
          </CardContent>
        </Card>
        <component :is="activePanel" />
      </div>
    </div>
  </div>
</template>
