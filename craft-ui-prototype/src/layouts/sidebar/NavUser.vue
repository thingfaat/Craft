<script setup lang="ts">
import { ChevronsUpDown, Bell, Moon, Sun, Settings } from '@lucide/vue'
import type { MenuId } from '@/shared/menus'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
defineProps<{ dark: boolean }>()
const emit = defineEmits<{ navigate: [id: MenuId]; toggleTheme: [] }>()
const { isMobile, state } = useSidebar()
</script>
<template>
  <SidebarMenu
    ><SidebarMenuItem
      ><DropdownMenu
        ><DropdownMenuTrigger as-child
          ><SidebarMenuButton size="lg" tooltip="个人设置" aria-label="个人设置"
            ><Avatar class="size-8 rounded-lg"
              ><AvatarFallback class="user-avatar rounded-lg">林</AvatarFallback></Avatar
            >
            <div class="sidebar-user-info grid flex-1 text-left leading-tight">
              <span class="truncate font-medium">林晓</span
              ><span class="truncate text-xs text-muted-foreground">原型体验用户</span>
            </div>
            <ChevronsUpDown
              class="sidebar-user-chevron ml-auto size-4" /></SidebarMenuButton></DropdownMenuTrigger
        ><DropdownMenuContent
          class="min-w-56"
          :side="isMobile || state === 'expanded' ? 'top' : 'right'"
          :align="isMobile || state === 'expanded' ? 'start' : 'end'"
          :side-offset="6"
          ><DropdownMenuLabel>个人偏好</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem
            @select="emit('toggleTheme')"
            ><component :is="dark ? Sun : Moon" />{{
              dark ? '浅色模式' : '深色模式'
            }}</DropdownMenuItem
          ><DropdownMenuItem @select="emit('navigate', 'M10-08')"><Bell />通知配置</DropdownMenuItem
          ><DropdownMenuItem @select="emit('navigate', 'M10-05')"
            ><Settings />基础配置</DropdownMenuItem
          ></DropdownMenuContent
        ></DropdownMenu
      ></SidebarMenuItem
    ></SidebarMenu
  >
</template>
