<script setup lang="ts">
import { ref, watch } from 'vue'
import { X } from '@lucide/vue'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import AppSidebar from './sidebar/AppSidebar.vue'
import WorkspaceTopbar from './WorkspaceTopbar.vue'
import DashboardPage from '@/features/dashboard/DashboardPage.vue'
import ModulePreviewPage from '@/features/module-preview/ModulePreviewPage.vue'
import { useWorkspace } from '@/composables/useWorkspace'
const { activeId, active, tabMenus, space, navigate, close, changeSpace } = useWorkspace()
const dark = ref(false)
watch(dark, (value) => document.documentElement.classList.toggle('dark', value), {
  immediate: true,
})
</script>
<template>
  <SidebarProvider :style="{ '--sidebar-width': '15.5rem', '--sidebar-width-icon': '3.6rem' }">
    <AppSidebar
      :active-id="activeId"
      :space="space"
      :dark="dark"
      @navigate="navigate"
      @change-space="changeSpace"
      @toggle-theme="dark = !dark"
    />
    <SidebarInset class="workspace-main"
      ><WorkspaceTopbar
        :current="active"
        :dark="dark"
        @navigate="navigate"
        @toggle-theme="dark = !dark" />
      <nav class="workspace-tabs" aria-label="已打开菜单">
        <div
          v-for="tab in tabMenus"
          :key="tab.id"
          class="workspace-tab"
          :class="{ selected: activeId === tab.id }"
        >
          <button
            type="button"
            :aria-current="activeId === tab.id ? 'page' : undefined"
            @click="navigate(tab.id)"
          >
            {{ tab.name }}</button><button
            v-if="tab.id !== 'M01'"
            type="button"
            class="tab-close"
            :aria-label="`关闭${tab.name}`"
            @click="close(tab.id)"
          >
            <X :size="13" />
          </button>
        </div>
      </nav>
      <DashboardPage v-if="activeId === 'M01'" @navigate="navigate" /><ModulePreviewPage
        v-else
        :menu-id="activeId"
        @navigate="navigate"
    /></SidebarInset>
  </SidebarProvider>
</template>
