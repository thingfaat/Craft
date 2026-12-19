<script setup lang="ts">
import { computed } from 'vue'
import {
  Blocks,
  Search,
  Command,
  ChartPie,
  ClipboardList,
  ListChecks,
  UsersRound,
  ShieldCheck,
  ScanLine,
  Rocket,
  ServerCog,
  ChartNoAxesCombined,
  Settings,
  Kanban,
  CalendarDays,
  Bell,
} from '@lucide/vue'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  useSidebar,
} from '@/components/ui/sidebar'
import { menus, type MenuId } from '@/shared/menus'
import NavMain from './NavMain.vue'
import NavProjects from './NavProjects.vue'
import NavUser from './NavUser.vue'
defineProps<{ activeId: MenuId; dark: boolean }>()
const emit = defineEmits<{
  navigate: [id: MenuId]
  search: []
  toggleTheme: []
}>()
const { isMobile, setOpenMobile } = useSidebar()
const parentIcons = {
  需求管理: ClipboardList,
  任务管理: ListChecks,
  团队与资源: UsersRound,
  质量管理: ShieldCheck,
  'AI Code Review': ScanLine,
  版本投产: Rocket,
  生产治理: ServerCog,
  统计与报告: ChartNoAxesCombined,
  系统设置: Settings,
}
const groups = computed(() =>
  [...new Set(menus.filter((item) => item.id !== 'M01').map((item) => item.group))].map(
    (group) => ({
      title: group,
      items: [
        ...new Set(menus.filter((item) => item.group === group).map((item) => item.parent)),
      ].map((parent) => ({
        title: parent,
        icon: parentIcons[parent as keyof typeof parentIcons] ?? Settings,
        items: menus
          .filter((item) => item.group === group && item.parent === parent)
          .map((item) => ({ id: item.id, title: item.name })),
      })),
    }),
  ),
)
const projects = [
  { id: 'M03-02', name: '研发看板', icon: Kanban },
  { id: 'M07-02', name: '投产日历', icon: CalendarDays },
  { id: 'M10-08', name: '通知配置', icon: Bell },
] as const
function navigate(id: MenuId) {
  emit('navigate', id)
  if (isMobile.value) setOpenMobile(false)
}
</script>
<template>
  <Sidebar variant="inset" collapsible="icon" class="craft-sidebar">
    <SidebarHeader class="sidebar-header">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton class="brand-link" size="lg" tooltip="Craft" @click="navigate('M01')">
            <span class="brand-mark"><Blocks :size="21" /></span>
            <span class="brand-name">Craft</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            class="sidebar-search"
            variant="outline"
            tooltip="搜索菜单"
            aria-label="全局搜索"
            @click="emit('search')"
          >
            <Search :size="16" />
            <span class="sidebar-search-label">搜索...</span>
            <kbd><Command :size="11" /> K</kbd>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent class="sidebar-content">
      <SidebarGroup
        ><SidebarMenu
          ><SidebarMenuItem
            ><SidebarMenuButton
              tooltip="概览"
              :is-active="activeId === 'M01'"
              @click="navigate('M01')"
              ><ChartPie /><span>概览</span></SidebarMenuButton
            ></SidebarMenuItem
          ></SidebarMenu
        ></SidebarGroup
      >
      <NavMain
        v-for="group in groups"
        :key="group.title"
        :label="group.title"
        :items="group.items"
        :active-id="activeId"
        @navigate="navigate"
      />
      <NavProjects :projects="projects" :active-id="activeId" @navigate="navigate" />
    </SidebarContent>
    <SidebarFooter class="sidebar-footer"
      ><NavUser :dark="dark" @toggle-theme="emit('toggleTheme')" @navigate="navigate"
    /></SidebarFooter>
  </Sidebar>
</template>
