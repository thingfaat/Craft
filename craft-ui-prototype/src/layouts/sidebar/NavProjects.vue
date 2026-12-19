<script setup lang="ts">
import type { LucideIcon } from '@lucide/vue'
import type { MenuId } from '@/shared/menus'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
defineProps<{
  projects: readonly { id: MenuId; name: string; icon: LucideIcon }[]
  activeId: MenuId
}>()
const emit = defineEmits<{ navigate: [id: MenuId] }>()
</script>
<template>
  <SidebarGroup class="group-data-[collapsible=icon]:hidden"
    ><SidebarGroupLabel>快捷入口</SidebarGroupLabel
    ><SidebarMenu
      ><SidebarMenuItem v-for="item in projects" :key="item.id"
        ><SidebarMenuButton :is-active="item.id === activeId" @click="emit('navigate', item.id)"
          ><component :is="item.icon" /><span>{{ item.name }}</span></SidebarMenuButton
        ></SidebarMenuItem
      ></SidebarMenu
    ></SidebarGroup
  >
</template>
