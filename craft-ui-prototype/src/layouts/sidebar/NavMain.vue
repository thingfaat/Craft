<script setup lang="ts">
import type { LucideIcon } from '@lucide/vue'
import { ChevronRight } from '@lucide/vue'
import { ref, watch } from 'vue'
import type { MenuId } from '@/shared/menus'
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
  activeId: MenuId
  items: { title: string; icon: LucideIcon; items: { id: MenuId; title: string }[] }[]
}>()
const emit = defineEmits<{ navigate: [id: MenuId] }>()
const expanded = ref<Record<string, boolean>>({})
const { state, setOpen } = useSidebar()
watch(
  () => props.activeId,
  (id) => {
    for (const item of props.items)
      if (item.items.some((sub) => sub.id === id)) expanded.value[item.title] = true
  },
  { immediate: true },
)
function openSidebar(title: string) {
  if (state.value === 'collapsed') {
    setOpen(true)
    expanded.value[title] = true
  }
}
</script>
<template>
  <SidebarGroup>
    <SidebarGroupLabel>{{ label }}</SidebarGroupLabel>
    <SidebarMenu>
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
              :is-active="item.items.some((sub) => sub.id === activeId)"
              @click="openSidebar(item.title)"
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
    </SidebarMenu>
  </SidebarGroup>
</template>
