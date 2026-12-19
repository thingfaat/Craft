<script setup lang="ts">
import { ChevronsUpDown, Blocks, UsersRound, UserRound, Check } from '@lucide/vue'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
defineProps<{ space: string }>()
const emit = defineEmits<{ changeSpace: [space: string] }>()
const { isMobile } = useSidebar()
const spaces = [
  { name: '个人工作空间', icon: UserRound },
  { name: '团队工作空间', icon: UsersRound },
]
</script>
<template>
  <SidebarMenu
    ><SidebarMenuItem
      ><DropdownMenu
        ><DropdownMenuTrigger as-child
          ><SidebarMenuButton size="lg" class="brand-switcher" tooltip="切换工作空间"
            ><div class="brand-mark"><Blocks :size="21" /></div>
            <div class="brand-text">
              <strong>Craft</strong><span>{{ space }}</span>
            </div>
            <ChevronsUpDown class="ml-auto size-4" /></SidebarMenuButton></DropdownMenuTrigger
        ><DropdownMenuContent
          class="min-w-56"
          align="start"
          :side="isMobile ? 'bottom' : 'right'"
          :side-offset="6"
          ><DropdownMenuLabel>切换工作空间</DropdownMenuLabel
          ><DropdownMenuItem
            v-for="item in spaces"
            :key="item.name"
            @select="emit('changeSpace', item.name)"
            ><component :is="item.icon" />{{ item.name
            }}<Check
              v-if="space === item.name"
              class="ml-auto" /></DropdownMenuItem></DropdownMenuContent></DropdownMenu></SidebarMenuItem
  ></SidebarMenu>
</template>
