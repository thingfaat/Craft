<script setup lang="ts">
import { computed } from 'vue'
import { menus, type MenuId } from '@/shared/menus'
import { workItems } from '@/shared/demo-work-items'
import CraftWorkItemsTable from '@/components/craft/CraftWorkItemsTable.vue'
import WorkspaceBreadcrumb from '@/components/craft/WorkspaceBreadcrumb.vue'
import { Layers3, ChevronRight } from '@lucide/vue'
const props = defineProps<{ menuId: MenuId }>()
const emit = defineEmits<{ navigate: [id: MenuId] }>()
const menu = computed(() => menus.find((item) => item.id === props.menuId)!)
const siblings = computed(() =>
  menus.filter((item) => item.parent === menu.value.parent && item.group === menu.value.group),
)
const items = computed(() => workItems.filter((item) => item.category === menu.value.parent))
</script>
<template>
  <section class="dashboard-page">
    <header class="page-heading">
      <div>
        <WorkspaceBreadcrumb :items="[menu.group, menu.parent, menu.name]" />
        <h1>{{ menu.name }}</h1>
        <p>独立的模块原型入口，使用本地模拟数据。</p>
      </div>
      <span class="muted-tag">{{ menu.id }}</span>
    </header>
    <article class="surface module-nav">
      <header class="panel-heading">
        <div>
          <h2>{{ menu.parent }}</h2>
          <p>同模块页面</p>
        </div>
        <Layers3 :size="20" />
      </header>
      <div class="module-links">
        <button
          v-for="item in siblings"
          :key="item.id"
          class="secondary-button"
          :class="{ active: item.id === menuId }"
          @click="emit('navigate', item.id)"
        >
          {{ item.name }}<ChevronRight :size="15" />
        </button>
      </div>
    </article>
    <CraftWorkItemsTable :title="`${menu.name} · 原型数据`" :items="items" />
  </section>
</template>
