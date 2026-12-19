<script setup lang="ts">
import { ref, watch } from 'vue'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import AppSidebar from './sidebar/AppSidebar.vue'
import WorkspaceTopbar from './WorkspaceTopbar.vue'
import WorkspaceSearch from './WorkspaceSearch.vue'
import DashboardPage from '@/features/dashboard/DashboardPage.vue'
import ModulePreviewPage from '@/features/module-preview/ModulePreviewPage.vue'
import { useWorkspace } from '@/composables/useWorkspace'

const { activeId, space, navigate, changeSpace } = useWorkspace()
const dark = ref(false)
const search = ref<InstanceType<typeof WorkspaceSearch> | null>(null)
watch(dark, (value) => document.documentElement.classList.toggle('dark', value), {
  immediate: true,
})
</script>

<template>
  <SidebarProvider :style="{ '--sidebar-width': '16rem', '--sidebar-width-icon': '3rem' }">
    <AppSidebar
      :active-id="activeId"
      :dark="dark"
      @navigate="navigate"
      @search="search?.openSearch()"
      @toggle-theme="dark = !dark"
    />
    <SidebarInset class="workspace-main">
      <WorkspaceTopbar
        :space="space"
        :dark="dark"
        @navigate="navigate"
        @change-space="changeSpace"
        @toggle-theme="dark = !dark"
      />
      <DashboardPage v-if="activeId === 'M01'" @navigate="navigate" />
      <ModulePreviewPage v-else :menu-id="activeId" @navigate="navigate" />
    </SidebarInset>
    <WorkspaceSearch ref="search" @navigate="navigate" />
  </SidebarProvider>
</template>
