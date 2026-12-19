<script setup lang="ts">
import { ref, watch } from 'vue'
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import AppSidebar from './sidebar/AppSidebar.vue'
import WorkspaceTopbar from './WorkspaceTopbar.vue'
import WorkspaceSearch from './WorkspaceSearch.vue'
import DashboardPage from '@/features/dashboard/DashboardPage.vue'
import ModulePreviewPage from '@/features/module-preview/ModulePreviewPage.vue'
import RequirementWorkspace from '@/features/requirements/RequirementWorkspace.vue'
import { useWorkspace } from '@/composables/useWorkspace'

const { activeId, space, settings, navigate, changeSpace, returnToWorkspace } = useWorkspace()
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
      :settings="settings"
      :space-id="space.id"
      :dark="dark"
      @navigate="navigate"
      @search="search?.openSearch()"
      @return-to-workspace="returnToWorkspace"
      @toggle-theme="dark = !dark"
    />
    <SidebarInset class="workspace-main">
      <WorkspaceTopbar
        :space="space"
        :settings="settings"
        :dark="dark"
        @navigate="navigate"
        @change-space="changeSpace"
        @toggle-theme="dark = !dark"
      />
      <DashboardPage v-show="activeId === 'M01'" :space="space" @navigate="navigate" />
      <div v-show="activeId === 'M02-01'">
        <KeepAlive :max="4">
          <RequirementWorkspace :key="space.id" :space="space" />
        </KeepAlive>
      </div>
      <ModulePreviewPage
        v-if="activeId !== 'M01' && activeId !== 'M02-01'"
        :menu-id="activeId"
        :key="`${space.id}-${activeId}`"
        @navigate="navigate"
      />
    </SidebarInset>
    <WorkspaceSearch ref="search" @navigate="navigate" />
  </SidebarProvider>
</template>
