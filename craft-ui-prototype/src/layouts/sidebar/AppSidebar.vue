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
  ArrowLeft,
  Building2,
  KeyRound,
  Workflow,
  BookOpen,
  Database,
  Bot,
  Files,
  Bell,
  Plug,
  ClipboardCheck,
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
import type { WorkspaceId } from '@/shared/workspaces'
import NavMain from './NavMain.vue'
import NavUser from './NavUser.vue'
defineProps<{ activeId: MenuId; dark: boolean; settings: boolean; spaceId: WorkspaceId }>()
const emit = defineEmits<{
  navigate: [id: MenuId]
  search: []
  returnToWorkspace: []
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
  [
    ...new Set(
      menus
        .filter((item) => item.id !== 'M01' && item.group !== '独立设置')
        .map((item) => item.group),
    ),
  ].map((group) => ({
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
  })),
)
const settingsMenus = menus.filter((item) => item.group === '独立设置')
const settingsIcons = [
  Building2,
  KeyRound,
  Workflow,
  BookOpen,
  Database,
  Bot,
  Files,
  Bell,
  Plug,
  ClipboardCheck,
]
function returnToWorkspace() {
  emit('returnToWorkspace')
  if (isMobile.value) setOpenMobile(false)
}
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
          <SidebarMenuButton
            class="brand-link"
            size="lg"
            tooltip="Craft"
            aria-label="Craft"
            @click="navigate('M01')"
          >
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
      <template v-if="settings">
        <SidebarGroup>
          <SidebarGroupLabel>系统设置</SidebarGroupLabel>
          <SidebarMenu>
            <SidebarMenuItem v-for="(menu, index) in settingsMenus" :key="menu.id">
              <SidebarMenuButton
                :tooltip="menu.name"
                :aria-label="menu.name"
                :is-active="activeId === menu.id"
                @click="navigate(menu.id)"
              >
                <component :is="settingsIcons[index]" /><span>{{ menu.name }}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </template>
      <div v-show="!settings">
        <SidebarGroup>
          <SidebarMenu
            ><SidebarMenuItem
              ><SidebarMenuButton
                tooltip="概览"
                aria-label="概览"
                :is-active="activeId === 'M01'"
                @click="navigate('M01')"
                ><ChartPie /><span>概览</span></SidebarMenuButton
              ></SidebarMenuItem
            ></SidebarMenu
          >
        </SidebarGroup>
        <NavMain
          v-for="group in groups"
          :key="group.title"
          :space-id="spaceId"
          :label="group.title"
          :items="group.items"
          :active-id="activeId"
          @navigate="navigate"
        />
      </div>
    </SidebarContent>
    <SidebarFooter class="sidebar-footer">
      <SidebarMenu
        ><SidebarMenuItem>
          <SidebarMenuButton
            v-if="settings"
            tooltip="返回工作空间"
            aria-label="返回工作空间"
            @click="returnToWorkspace"
            ><ArrowLeft /><span class="sidebar-settings-label"
              >返回工作空间</span
            ></SidebarMenuButton
          >
          <SidebarMenuButton
            v-else
            tooltip="系统设置"
            aria-label="系统设置"
            @click="navigate('M10-01')"
            ><Settings /><span class="sidebar-settings-label">系统设置</span></SidebarMenuButton
          >
        </SidebarMenuItem></SidebarMenu
      >
      <NavUser :dark="dark" @toggle-theme="emit('toggleTheme')" @navigate="navigate" />
    </SidebarFooter>
  </Sidebar>
</template>
