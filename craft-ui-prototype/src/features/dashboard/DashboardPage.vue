<script setup lang="ts">
import { CalendarDays, ArrowUpRight, Activity, MessageSquare, Send } from '@lucide/vue'
import { ref } from 'vue'
import type { MenuId } from '@/shared/menus'
import WorkspaceBreadcrumb from '@/components/craft/WorkspaceBreadcrumb.vue'
import MetricCards from './components/MetricCards.vue'
import DeliveryTrend from './components/DeliveryTrend.vue'
import TeamOverview from './components/TeamOverview.vue'
import CraftWorkItemsTable from '@/components/craft/CraftWorkItemsTable.vue'
import { workItems } from '@/shared/demo-work-items'
const emit = defineEmits<{ navigate: [id: MenuId] }>()
const note = ref('')
const notes = ref(['欢迎使用 Craft UI 原型。这里是工作台的本地交互演示。'])
function addNote() {
  const message = note.value.trim()
  if (!message) return
  notes.value.push(message)
  note.value = ''
}
</script>

<template>
  <section class="dashboard-page">
    <header class="page-heading">
      <div>
        <WorkspaceBreadcrumb :items="['工作空间', '概览']" />
        <h1>研发工作台</h1>
        <p>查看交付进度、团队协作和近期事项。</p>
      </div>
      <div class="page-heading-actions">
        <span class="date-label"><CalendarDays :size="17" /> 2026 年 12 月</span
        ><button class="primary-button" type="button" @click="emit('navigate', 'M03-01')">
          查看任务 <ArrowUpRight :size="16" />
        </button>
      </div>
    </header>
    <MetricCards />
    <div class="dashboard-two-column">
      <DeliveryTrend /><TeamOverview @navigate="emit('navigate', 'M04-01')" />
    </div>
    <div class="dashboard-two-column lower-grid">
      <CraftWorkItemsTable :items="workItems" />
      <div class="dashboard-stack">
        <article class="surface activity-card">
          <header class="panel-heading">
            <div>
              <h2>质量概况</h2>
              <p>模拟检查结果</p>
            </div>
            <Activity :size="20" class="muted-icon" />
          </header>
          <div class="quality-progress">
            <strong>96.8<span>%</span></strong>
            <div class="progress-track"><i style="width: 96.8%"></i></div>
            <div class="progress-footer"><span>121 项通过</span><span>4 项待核验</span></div>
          </div>
          <button
            type="button"
            class="secondary-button full-width"
            @click="emit('navigate', 'M05-02')"
          >
            查看门禁 <ArrowUpRight :size="15" />
          </button>
        </article>
        <article class="surface note-card">
          <header class="panel-heading">
            <div>
              <h2>协作便签</h2>
              <p>本地临时记录</p>
            </div>
            <MessageSquare :size="20" class="muted-icon" />
          </header>
          <div class="note-messages" aria-live="polite">
            <p v-for="(message, index) in notes" :key="index">{{ message }}</p>
          </div>
          <form class="note-form" @submit.prevent="addNote">
            <input v-model="note" placeholder="写下新的便签" aria-label="便签内容" /><button
              type="submit"
              class="primary-button"
              aria-label="添加便签"
              :disabled="!note.trim()"
            >
              <Send :size="16" />
            </button>
          </form>
        </article>
      </div>
    </div>
  </section>
</template>
