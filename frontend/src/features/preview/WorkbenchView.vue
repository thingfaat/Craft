<script setup lang="ts">
import {
  ArrowRight,
  Calendar,
  Checked,
  Clock,
  Files,
  Operation,
  TrendCharts,
  Document,
  Connection,
  DataAnalysis,
  User,
} from '@element-plus/icons-vue'
import StateBadge from './components/StateBadge.vue'
import type { MenuId } from '../../router/verificationMenus'
import { menuById } from '../../router/verificationMenus'
import { profiles, type samples } from './fixture'
import { useWorkspace } from '../../stores/workspace'
const nav = useWorkspace()
defineProps<{ rows: ReturnType<typeof samples> }>()
defineEmits<{ open: [id: MenuId]; detail: [id: number] }>()
const shortcuts: [MenuId, typeof Calendar][] = [
  ['M02-01', Document],
  ['M03-02', Checked],
  ['M03-03', Calendar],
  ['M04-01', User],
  ['M05-01', Connection],
  ['M09-01', DataAnalysis],
]
const headings = {
  personal: ['今日任务', '我的待办', '质量检查', '近期计划'],
  bank: ['今日行动', '管理关注', '质量检查', '版本投产'],
  team: ['团队计划', '人员容量', '资源协调', '培养计划'],
  mixed: ['跨系统任务', '系统依赖', '质量分析', '管理报告'],
  settings: [],
}
const ranges: [number, number][] = [
  [0, 6],
  [6, 9],
  [9, 12],
  [12, 16],
]
const destinations: Record<string, MenuId[]> = {
  personal: ['M03-01', 'M02-01', 'M05-01', 'M03-03'],
  bank: ['M03-01', 'M09-01', 'M05-01', 'M07-01'],
  team: ['M03-03', 'M04-02', 'M04-04', 'M04-05'],
  mixed: ['M03-01', 'M02-05', 'M09-03', 'M09-06'],
}
</script>
<template>
  <div class="heading">
    <h1>{{ profiles[nav.space] }}</h1>
    <span class="muted">模拟数据 · 2026 年 12 月 19 日 09:00 · 完整</span>
  </div>
  <div class="metrics panel">
    <button
      v-for="(label, i) in headings[nav.space]"
      :key="label"
      @click="$emit('open', destinations[nav.space]![i]!)"
    >
      <component :is="[Checked, Clock, Files, TrendCharts][i]" /><span
        >{{ label }}<b>{{ rows.slice(...ranges[i]!).length }}</b></span
      ><ArrowRight />
    </button>
  </div>
  <div class="work-grid">
    <section class="panel">
      <header>
        <h2>{{ headings[nav.space][0] }}</h2>
        <button class="link" @click="$emit('open', 'M03-01')">查看全部 <ArrowRight /></button>
      </header>
      <button
        v-for="row in rows.slice(0, 6)"
        :key="row.id"
        class="work-row"
        @click="$emit('detail', row.id)"
      >
        <span class="task-icon"><Checked /></span
        ><span class="text-left grow"
          >{{ row.title }}<small>{{ row.code }} · {{ row.system }}</small></span
        ><StateBadge :state="row.state" /><ArrowRight />
      </button>
    </section>
    <div class="side-stack">
      <section class="panel">
        <header>
          <h2>快捷入口</h2>
          <Operation />
        </header>
        <div class="quick">
          <button v-for="[id, icon] in shortcuts" :key="id" @click="$emit('open', id)">
            <component :is="icon" />{{ menuById(id)?.name }}
          </button>
        </div>
      </section>
      <section class="panel">
        <header>
          <h2>{{ headings[nav.space][1] }}</h2>
          <Clock />
        </header>
        <button
          v-for="row in rows.slice(6, 9)"
          :key="row.id"
          class="work-row"
          @click="$emit('detail', row.id)"
        >
          <span class="text-left"
            >{{ row.title }}<small>{{ row.system }} · {{ row.date }}</small></span
          >
        </button>
      </section>
    </div>
  </div>
</template>
