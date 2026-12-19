<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  ArrowUpRight,
  CalendarDays,
  CircleAlert,
  LayoutGrid,
  ShieldAlert,
  SlidersHorizontal,
} from '@lucide/vue'
import type { MenuId } from '@/shared/menus'
import type { Workspace } from '@/shared/workspaces'
import WorkspaceBreadcrumb from '@/components/craft/WorkspaceBreadcrumb.vue'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import TodayActions from './components/TodayActions.vue'
import WorkbenchWidget from './components/WorkbenchWidget.vue'
import WorkbenchFocus from './components/WorkbenchFocus.vue'
import {
  quickLinks,
  sections,
  todayActions,
  widgets,
  type WidgetTarget,
  type WorkbenchView,
} from './fixtures'
import './workbench.css'

const props = defineProps<{ space: Workspace }>()
const emit = defineEmits<{ navigate: [id: MenuId] }>()
const view = ref<WorkbenchView>('overview')
const preferencesOpen = ref(false)
const hiddenBySpace = ref<Record<string, string[]>>({})
const templates = {
  personal: '个人工作台',
  system: '系统负责人工作台',
  team: '团队工作台',
  mixed: '多系统工作台',
}
const availableWidgets = computed(() =>
  widgets.filter((item) => item.templates.includes(props.space.template)),
)
const hidden = computed(() => hiddenBySpace.value[props.space.id] ?? [])
const visibleWidgets = computed(() =>
  availableWidgets.value.filter((item) => !hidden.value.includes(item.id)),
)
const groups = computed(() =>
  sections
    .map((title) => ({
      title,
      widgets: visibleWidgets.value.filter((item) => item.section === title),
    }))
    .filter((group) => group.widgets.length > 0),
)
const todays = computed(() => todayActions[props.space.template])
const links = computed(() => quickLinks[props.space.template])
watch(
  () => props.space.id,
  () => {
    view.value = 'overview'
    preferencesOpen.value = false
  },
)

function navigate(target: WidgetTarget) {
  if (target === 'risk' || target === 'attention') {
    view.value = target
    return
  }
  emit('navigate', target)
}
function toggleWidget(id: string) {
  if (id === 'WBC-032') return
  hiddenBySpace.value[props.space.id] = hidden.value.includes(id)
    ? hidden.value.filter((item) => item !== id)
    : [...hidden.value, id]
}
function resetPreferences() {
  hiddenBySpace.value[props.space.id] = []
}
</script>

<template>
  <WorkbenchFocus
    v-if="view !== 'overview'"
    :space="space"
    :view="view"
    @back="view = 'overview'"
    @navigate="emit('navigate', $event)"
  />
  <section v-else class="dashboard-page workbench-page">
    <header class="page-heading workbench-heading">
      <div>
        <WorkspaceBreadcrumb :items="['工作空间', '概览']" />
        <div class="wb-title-row">
          <h1>{{ templates[space.template] }}</h1>
          <span class="wb-role">{{ space.role }}</span>
        </div>
        <p>{{ space.description }}</p>
      </div>
      <div class="page-heading-actions">
        <span class="date-label"><CalendarDays :size="16" />2026 年 12 月 19 日</span>
        <button class="secondary-button" type="button" @click="preferencesOpen = true">
          <SlidersHorizontal :size="16" />工作台配置
        </button>
      </div>
    </header>
    <div class="wb-scope">
      <span class="wb-scope-dot"></span> 当前空间 · {{ space.name }}
      <span class="wb-scope-separator"></span> 本地模拟数据
      <span class="wb-scope-time">快照 2026-12-19 09:00 · 真实时效待核验</span>
    </div>
    <div class="wb-priority-grid">
      <TodayActions :actions="todays" @navigate="emit('navigate', $event)" />
      <article class="surface wb-quick-links" data-widget="WBC-007">
        <header class="panel-heading workbench-panel-heading">
          <div>
            <h2>关注及快捷入口</h2>
            <p>当前职责常用工作</p>
          </div>
          <LayoutGrid class="muted-icon" :size="18" />
        </header>
        <div class="wb-focus-links">
          <button type="button" class="wb-focus-link" @click="view = 'risk'">
            <ShieldAlert :size="19" /><span
              ><strong>风险中心</strong><small>风险根因与影响范围</small></span
            ><ArrowUpRight :size="15" />
          </button>
          <button
            v-if="space.template === 'system' || space.template === 'mixed'"
            type="button"
            class="wb-focus-link"
            @click="view = 'attention'"
          >
            <CircleAlert :size="19" /><span
              ><strong>管理关注事项</strong><small>决定、行动及跟踪</small></span
            ><ArrowUpRight :size="15" />
          </button>
        </div>
        <div class="wb-shortcuts">
          <button
            v-for="link in links"
            :key="link.target"
            type="button"
            class="secondary-button"
            @click="emit('navigate', link.target)"
          >
            {{ link.title }}<ArrowUpRight :size="14" />
          </button>
        </div>
      </article>
    </div>
    <section
      v-for="group in groups"
      :key="group.title"
      class="wb-section"
      :aria-label="group.title"
    >
      <header class="wb-section-header">
        <h2>{{ group.title }}</h2>
        <span>{{ group.widgets.length }} 个组件</span>
      </header>
      <div class="wb-widget-grid">
        <WorkbenchWidget
          v-for="widget in group.widgets"
          :key="widget.id"
          :widget="widget"
          @navigate="navigate"
        />
      </div>
    </section>
    <Sheet v-model:open="preferencesOpen">
      <SheetContent side="right" class="wb-preferences">
        <SheetHeader
          ><SheetTitle>工作台配置</SheetTitle
          ><SheetDescription
            >{{ templates[space.template] }} · 当前空间本地展示偏好</SheetDescription
          ></SheetHeader
        >
        <div class="wb-preference-list">
          <div class="wb-preference-row">
            <span><strong>今日重点</strong><small>示例固定组件</small></span
            ><span class="muted-tag">固定</span>
          </div>
          <div class="wb-preference-row">
            <span><strong>关注及快捷入口</strong><small>示例固定组件</small></span
            ><span class="muted-tag">固定</span>
          </div>
          <label v-for="widget in availableWidgets" :key="widget.id" class="wb-preference-row"
            ><span
              ><strong>{{ widget.title }}</strong
              ><small>{{ widget.section }}</small></span
            ><span v-if="widget.id === 'WBC-032'" class="muted-tag">固定</span
            ><input
              v-else
              type="checkbox"
              :checked="!hidden.includes(widget.id)"
              @change="toggleWidget(widget.id)"
          /></label>
        </div>
        <div class="wb-preference-footer">
          <button class="secondary-button" type="button" @click="resetPreferences">恢复默认</button
          ><button class="primary-button" type="button" @click="preferencesOpen = false">
            完成
          </button>
        </div>
      </SheetContent>
    </Sheet>
  </section>
</template>
