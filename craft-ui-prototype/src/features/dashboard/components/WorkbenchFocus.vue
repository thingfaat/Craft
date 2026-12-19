<script setup lang="ts">
import { computed } from 'vue'
import { ArrowLeft, ArrowUpRight } from '@lucide/vue'
import WorkspaceBreadcrumb from '@/components/craft/WorkspaceBreadcrumb.vue'
import type { MenuId } from '@/shared/menus'
import type { Workspace } from '@/shared/workspaces'
const props = defineProps<{ view: 'risk' | 'attention'; space: Workspace }>()
const emit = defineEmits<{ back: []; navigate: [id: MenuId] }>()
const items = computed(() =>
  props.view === 'risk'
    ? [
        {
          id: 'DEMO-R01',
          title: '共享组件兼容性待确认',
          evidence: '模拟变更范围与依赖清单',
          impact: '应用系统 A / B',
          owner: '示例系统负责人',
          status: '待核验',
          deadline: '12-21',
          target: 'M02-05' as const,
        },
        {
          id: 'DEMO-R02',
          title: '测试覆盖证据不足',
          evidence: '模拟门禁检查记录',
          impact: '候选交付单元',
          owner: '示例质量责任人',
          status: '阻断',
          deadline: '12-22',
          target: 'M05-02' as const,
        },
      ]
    : [
        {
          id: 'DEMO-A01',
          title: '跨系统依赖进度',
          evidence: '模拟联调计划及回复',
          impact: '联调窗口协调',
          owner: '示例系统负责人',
          status: '跟踪中',
          deadline: '12-21',
          target: 'M02-05' as const,
        },
        {
          id: 'DEMO-A02',
          title: '投产窗口安排',
          evidence: '模拟投产周计划',
          impact: '候选窗口待确认',
          owner: '示例交付负责人',
          status: '待决定',
          deadline: '12-23',
          target: 'M07-02' as const,
        },
      ],
)
const title = computed(() => (props.view === 'risk' ? '风险中心' : '管理关注事项'))
</script>
<template>
  <section class="dashboard-page workbench-page">
    <header class="page-heading">
      <div>
        <WorkspaceBreadcrumb :items="['工作空间', '概览', title]" />
        <h1>{{ title }}</h1>
        <p>{{ space.name }} · 本地模拟投影</p>
      </div>
      <button type="button" class="secondary-button" @click="emit('back')">
        <ArrowLeft :size="16" />返回工作台
      </button>
    </header>
    <article class="surface wb-focus-panel">
      <header class="panel-heading">
        <div>
          <h2>{{ title }}列表</h2>
          <p>保持独立记录并通过原业务入口查看</p>
        </div>
        <span class="wb-count">{{ items.length }} 项</span>
      </header>
      <div class="wb-focus-table table-overflow">
        <table class="work-table">
          <thead>
            <tr>
              <th>{{ view === 'risk' ? '风险根因' : '关注事项' }}</th>
              <th>证据</th>
              <th>影响范围 / 关注原因</th>
              <th>责任人</th>
              <th>当前状态</th>
              <th>跟进期限</th>
              <th>源事项</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in items" :key="item.id">
              <td>
                <strong>{{ item.title }}</strong><small>{{ item.id }}</small>
              </td>
              <td>{{ item.evidence }}</td>
              <td>{{ item.impact }}</td>
              <td>{{ item.owner }}</td>
              <td>{{ item.status }}</td>
              <td>{{ item.deadline }}</td>
              <td>
                <button
                  type="button"
                  class="secondary-button"
                  @click="emit('navigate', item.target)"
                >
                  查看 <ArrowUpRight :size="14" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  </section>
</template>
