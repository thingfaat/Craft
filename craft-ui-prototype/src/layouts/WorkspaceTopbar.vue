<script setup lang="ts">
import { ref } from 'vue'
import { Bell, Moon, Sun } from '@lucide/vue'
import { SidebarTrigger } from '@/components/ui/sidebar'
import WorkspaceSwitcher from './WorkspaceSwitcher.vue'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { MenuId } from '@/shared/menus'
import type { Workspace, WorkspaceId } from '@/shared/workspaces'
defineProps<{ space: Workspace; settings: boolean; dark: boolean }>()
const emit = defineEmits<{
  navigate: [id: MenuId]
  changeSpace: [space: WorkspaceId]
  toggleTheme: []
}>()
const unread = ref(true)
</script>
<template>
  <header class="workspace-topbar">
    <div class="topbar-left">
      <SidebarTrigger class="sidebar-toggle" />
      <WorkspaceSwitcher
        :space="space"
        :settings="settings"
        @change-space="emit('changeSpace', $event)"
      />
    </div>
    <div class="topbar-actions">
      <button
        class="icon-button theme-button"
        type="button"
        :aria-label="dark ? '切换浅色模式' : '切换深色模式'"
        @click="emit('toggleTheme')"
      >
        <component :is="dark ? Sun : Moon" :size="19" /></button
      ><DropdownMenu
        @update:open="
          (value) => {
            if (value) unread = false
          }
        "
        ><DropdownMenuTrigger as-child
          ><button class="icon-button notification-button" type="button" aria-label="通知">
            <Bell :size="19" /><i v-if="unread"></i></button></DropdownMenuTrigger
        ><DropdownMenuContent align="end" class="min-w-64"
          ><DropdownMenuLabel>示例通知</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem
            @select="emit('navigate', 'M03-01')"
            >任务列表有 2 条待处理事项</DropdownMenuItem
          ><DropdownMenuItem @select="emit('navigate', 'M05-02')"
            >质量门禁待核验 4 项</DropdownMenuItem
          ></DropdownMenuContent
        ></DropdownMenu
      >
    </div>
  </header>
</template>
