<script setup lang="ts">
import type { Component } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Activity,
  ChartColumn,
  Check,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Moon,
  RefreshCw,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Users,
} from '@lucide/vue'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { useUiStore } from '@/stores/ui'
import { report } from '@/utils/feedback'

interface NavChild {
  title: string
  url: string
}
interface NavItem {
  title: string
  icon: Component
  url?: string
  children?: NavChild[]
}
interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  { label: '', items: [{ title: '概览', icon: LayoutDashboard, url: '/' }] },
  {
    label: '研发管理',
    items: [
      { title: '需求管理', icon: FileText, url: '/requirements' },
      {
        title: '版本管理',
        icon: Rocket,
        children: [
          { title: '版本列表', url: '/versions' },
          { title: '投产日历', url: '/calendar' },
        ],
      },
      {
        title: '团队与资源',
        icon: Users,
        children: [
          { title: '团队成员', url: '/team' },
          { title: '综合研发计划', url: '/planning' },
          { title: '资源调度', url: '/resources' },
        ],
      },
    ],
  },
  {
    label: '质量与生产',
    items: [
      {
        title: '质量治理',
        icon: ShieldCheck,
        children: [
          { title: '质量中心', url: '/quality' },
          { title: '代码审查', url: '/code-review' },
        ],
      },
      {
        title: '生产治理',
        icon: Activity,
        children: [
          { title: '生产事件', url: '/production/incidents' },
          { title: '生产问题', url: '/production/problems' },
          { title: '生产维护', url: '/production/maintenance' },
          { title: '复盘与改进', url: '/production/retro' },
        ],
      },
    ],
  },
  {
    label: '管理分析',
    items: [
      {
        title: '统计与报告',
        icon: ChartColumn,
        children: [
          { title: '管理分析', url: '/analytics' },
          { title: '管理报告', url: '/reports' },
        ],
      },
    ],
  },
]

const route = useRoute()
const router = useRouter()
const store = useWorkspaceData()
const ui = useUiStore()
const { state, isMobile } = useSidebar()

function isActive(url: string) {
  if (url === '/') return route.path === '/'
  if (url === '/requirements') return route.path.startsWith('/requirements')
  if (url === '/versions') return route.path.startsWith('/versions')
  return route.path === url || route.path.startsWith(`${url}/`)
}
function isParentActive(item: NavItem) {
  return Boolean(item.children?.some((c) => isActive(c.url)))
}
function go(url: string, event?: Event) {
  if (event) event.preventDefault()
  router.push(url)
}
function switchActor(id: string) {
  store.setActor(id)
}
function reset() {
  store.resetDemo()
  report({ ok: true, message: '已重置示例数据' })
  router.push('/')
}
</script>

<template>
  <Sidebar collapsible="icon" class="border-r">
    <SidebarHeader class="gap-0">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            as-child
            size="lg"
            tooltip="Craft"
            class="data-[slot=sidebar-menu-button]:!p-1.5"
          >
            <RouterLink to="/">
              <div
                class="flex aspect-square size-7 items-center justify-center rounded-md bg-primary text-primary-foreground"
              >
                <span class="text-sm font-bold leading-none">C</span>
              </div>
              <span class="text-base font-semibold">Craft</span>
            </RouterLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <div class="mt-2">
        <button
          type="button"
          class="group/search flex h-8 w-full items-center gap-2 rounded-md border bg-background px-2 text-sm text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:shadow-none"
          title="全局搜索 (⌘K)"
          @click="ui.openSearch()"
        >
          <Search class="size-4 shrink-0" />
          <span class="truncate group-data-[collapsible=icon]:hidden">搜索需求、版本、任务…</span>
          <kbd
            class="ml-auto hidden rounded border px-1 text-[10px] text-muted-foreground md:inline group-data-[collapsible=icon]:hidden"
            >⌘K</kbd
          >
        </button>
        <SidebarInput class="sr-only" aria-label="打开全局搜索" @focus="ui.openSearch()" />
      </div>
    </SidebarHeader>

    <SidebarContent>
      <SidebarGroup v-for="group in navGroups" :key="group.label || 'root'">
        <SidebarGroupLabel v-if="group.label">{{ group.label }}</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem v-for="item in group.items" :key="item.title">
              <template v-if="!item.children">
                <SidebarMenuButton as-child :is-active="isActive(item.url!)" :tooltip="item.title">
                  <RouterLink :to="item.url!">
                    <component :is="item.icon" />
                    <span>{{ item.title }}</span>
                  </RouterLink>
                </SidebarMenuButton>
              </template>

              <template v-else>
                <!-- 折叠状态：图标 + 下拉访问二级入口 -->
                <DropdownMenu v-if="state === 'collapsed' && !isMobile">
                  <DropdownMenuTrigger as-child>
                    <SidebarMenuButton :tooltip="item.title" :is-active="isParentActive(item)">
                      <component :is="item.icon" />
                      <span>{{ item.title }}</span>
                    </SidebarMenuButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right" align="start" class="w-48">
                    <DropdownMenuLabel>{{ item.title }}</DropdownMenuLabel>
                    <DropdownMenuItem
                      v-for="child in item.children"
                      :key="child.url"
                      class="gap-2"
                      @select="go(child.url)"
                    >
                      <span>{{ child.title }}</span>
                      <Check v-if="isActive(child.url)" class="ml-auto size-4" />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                <!-- 展开状态：可折叠子菜单 -->
                <Collapsible v-else default-open class="group/collapsible">
                  <CollapsibleTrigger as-child>
                    <SidebarMenuButton :tooltip="item.title" :is-active="isParentActive(item)">
                      <component :is="item.icon" />
                      <span>{{ item.title }}</span>
                      <ChevronRight
                        class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                      />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem v-for="child in item.children" :key="child.url">
                        <SidebarMenuSubButton
                          as-child
                          :is-active="isActive(child.url)"
                          class="w-full"
                        >
                          <RouterLink :to="child.url">
                            <span>{{ child.title }}</span>
                          </RouterLink>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              </template>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            as-child
            :is-active="route.path.startsWith('/settings')"
            tooltip="系统设置"
          >
            <RouterLink to="/settings/org">
              <Settings />
              <span>系统设置</span>
            </RouterLink>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <SidebarMenuButton
                size="lg"
                tooltip="用户与模拟角色"
                class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar class="size-8 rounded-lg">
                  <AvatarFallback class="rounded-lg text-xs">{{
                    store.currentUser.initials
                  }}</AvatarFallback>
                </Avatar>
                <div class="grid flex-1 text-left text-sm leading-tight">
                  <span class="truncate font-medium">{{ store.currentUser.name }}</span>
                  <span class="truncate text-xs text-muted-foreground"
                    >{{ store.currentUser.roleLabel }} · 模拟角色</span
                  >
                </div>
                <ChevronRight class="-rotate-90" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" :side-offset="6" class="w-64">
              <DropdownMenuLabel class="font-normal">
                <div class="flex items-center gap-2">
                  <Avatar class="size-8 rounded-lg"
                    ><AvatarFallback class="rounded-lg text-xs">{{
                      store.currentUser.initials
                    }}</AvatarFallback></Avatar
                  >
                  <div class="grid text-left text-sm leading-tight">
                    <span class="font-medium"
                      >{{ store.currentUser.name }} · {{ store.currentUser.roleLabel }}</span
                    >
                    <span class="text-xs text-muted-foreground"
                      >{{ store.currentUser.title }}（模拟身份）</span
                    >
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuLabel class="text-xs font-normal text-muted-foreground"
                >切换模拟角色（授权仍由系统模拟校验）</DropdownMenuLabel
              >
              <ScrollArea orientation="vertical" class="h-64">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    v-for="u in store.users"
                    :key="u.id"
                    class="gap-2"
                    @select="switchActor(u.id)"
                  >
                    <Avatar class="size-6 rounded-md"
                      ><AvatarFallback class="rounded-md text-[10px]">{{
                        u.initials
                      }}</AvatarFallback></Avatar
                    >
                    <div class="min-w-0 flex-1">
                      <div class="truncate text-sm">
                        {{ u.name }} <span class="text-muted-foreground">· {{ u.roleLabel }}</span>
                      </div>
                    </div>
                    <Check v-if="u.id === store.actorId" class="size-4" />
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </ScrollArea>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem @select="ui.toggleTheme()">
                  <Sun v-if="ui.theme === 'dark'" />
                  <Moon v-else />
                  <span>切换为{{ ui.theme === 'dark' ? '浅色' : '深色' }}主题</span>
                </DropdownMenuItem>
                <DropdownMenuItem @select="reset">
                  <RefreshCw />
                  <span>重置示例数据</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  </Sidebar>
</template>

<style scoped>
:deep([data-sidebar='menu-button']) {
  overflow: visible;
}
</style>
