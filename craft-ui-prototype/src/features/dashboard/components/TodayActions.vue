<script setup lang="ts">
import { ArrowUpRight, CalendarClock } from '@lucide/vue'
import type { TodayAction } from '../fixtures'
import type { MenuId } from '@/shared/menus'
defineProps<{ actions: readonly TodayAction[] }>()
const emit = defineEmits<{ navigate: [id: MenuId] }>()
</script>
<template>
  <article class="surface workbench-today" data-widget="WBC-001">
    <header class="panel-heading workbench-panel-heading">
      <div>
        <h2>今日重点</h2>
        <p>按当前示例职责聚合近期行动</p>
      </div>
      <span class="wb-count"><CalendarClock :size="15" />{{ actions.length }} 项</span>
    </header>
    <div class="wb-action-list">
      <button
        v-for="action in actions"
        :key="action.id"
        class="wb-action"
        type="button"
        @click="emit('navigate', action.target)"
      >
        <span class="wb-action-type">{{ action.type }}</span>
        <span class="wb-action-main"
          ><strong>{{ action.title }}</strong
          ><small>{{ action.scope }} · {{ action.deadline }}</small></span
        >
        <span class="wb-action-status" :data-status="action.status">{{ action.status }}</span>
        <ArrowUpRight :size="15" class="muted-icon" />
      </button>
      <p v-if="!actions.length" class="wb-empty">当前没有示例行动。</p>
    </div>
  </article>
</template>
