<script setup lang="ts">
import {
  ChevronsUpDown,
  UsersRound,
  UserRound,
  Check,
  Blocks,
  Layers3,
  Settings,
} from '@lucide/vue'
import { workspaces, type Workspace, type WorkspaceId } from '@/shared/workspaces'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

defineProps<{ space: Workspace; settings: boolean }>()
const emit = defineEmits<{ changeSpace: [space: WorkspaceId] }>()
const icons = { personal: UserRound, system: Blocks, team: UsersRound, mixed: Layers3 }
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <button type="button" class="workspace-switcher" aria-label="切换工作空间">
        <Settings v-if="settings" :size="16" />
        <span v-else class="workspace-indicator" :data-space="space.id"></span>
        <span class="workspace-switcher-label">{{ settings ? '系统设置' : space.name }}</span>
        <ChevronsUpDown :size="14" class="workspace-chevron" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="min-w-56" align="start" :side-offset="6">
      <DropdownMenuLabel>模拟工作空间</DropdownMenuLabel>
      <DropdownMenuItem
        v-for="item in workspaces"
        :key="item.id"
        @select="emit('changeSpace', item.id)"
      >
        <component :is="icons[item.id]" />
        <div class="min-w-0 flex-1">
          <div>{{ item.name }}</div>
          <div class="text-xs text-muted-foreground">{{ item.role }}</div>
        </div>
        <Check v-if="!settings && space.id === item.id" class="ml-auto" />
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
