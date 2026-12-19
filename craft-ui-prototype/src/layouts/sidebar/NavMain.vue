<script setup lang="ts">
import type { LucideIcon } from '@lucide/vue'
import { ChevronRight } from '@lucide/vue'
import { computed, ref, watch } from 'vue'
import type { WorkspaceId } from '@/shared/workspaces'
import type { MenuId } from '@/shared/menus'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar'
const props = defineProps<{
  label: string
  spaceId: WorkspaceId
  activeId: MenuId
  items: { title: string; icon: LucideIcon; items: { id: MenuId; title: string }[] }[]
}>()
const emit = defineEmits<{ navigate: [id: MenuId] }>()
const expandedBySpace = ref<Record<WorkspaceId, Record<string, boolean>>>({
  personal: {},
  system: {},
  team: {},
  mixed: {},
})
const expanded = computed(() => expandedBySpace.value[props.spaceId])
const { state, isMobile } = useSidebar()
watch(
  () => [props.spaceId, props.activeId] as const,
  ([, id]) => {
    for (const item of props.items)
      if (item.items.some((sub) => sub.id === id)) expanded.value[item.title] = true
  },
  { immediate: true },
)
</script>
<template>
  <SidebarGroup>
    <SidebarGroupLabel>{{ label }}</SidebarGroupLabel>
    <SidebarMenu>
      <template v-if="state === 'collapsed' && !isMobile">
        <SidebarMenuItem v-for="item in items" :key="item.title">
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <SidebarMenuButton
                :tooltip="item.title"
                :aria-label="item.title"
                :is-active="item.items.some((sub) => sub.id === activeId)"
                ><component :is="item.icon" /><span>{{ item.title }}</span></SidebarMenuButton
              >
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start" :side-offset="6" class="min-w-44">
              <DropdownMenuLabel>{{ item.title }}</DropdownMenuLabel>
              <DropdownMenuItem
                v-for="sub in item.items"
                :key="sub.id"
                @select="emit('navigate', sub.id)"
                >{{ sub.title }}</DropdownMenuItem
              >
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </template>
      <template v-else>
        <Collapsible
          v-for="item in items"
          :key="item.title"
          v-model:open="expanded[item.title]"
          as-child
          class="group/collapsible"
        >
          <SidebarMenuItem>
            <CollapsibleTrigger as-child
              ><SidebarMenuButton
                :tooltip="item.title"
                :aria-label="item.title"
                :is-active="item.items.some((sub) => sub.id === activeId)"
                ><component :is="item.icon" /><span>{{ item.title }}</span
                ><ChevronRight
                  class="sidebar-parent-chevron ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" /></SidebarMenuButton
            ></CollapsibleTrigger>
            <CollapsibleContent
              ><SidebarMenuSub
                ><SidebarMenuSubItem v-for="subItem in item.items" :key="subItem.id"
                  ><SidebarMenuSubButton
                    as="button"
                    :is-active="subItem.id === activeId"
                    @click="emit('navigate', subItem.id)"
                    ><span>{{ subItem.title }}</span></SidebarMenuSubButton
                  ></SidebarMenuSubItem
                ></SidebarMenuSub
              ></CollapsibleContent
            >
          </SidebarMenuItem>
        </Collapsible>
      </template>
    </SidebarMenu>
  </SidebarGroup>
</template>
