<script setup lang="ts">
import { ChevronsUpDown, UsersRound, UserRound, Check } from '@lucide/vue'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

defineProps<{ space: string }>()
const emit = defineEmits<{ changeSpace: [space: string] }>()
const spaces = [
  { name: '个人工作空间', icon: UserRound, color: 'personal' },
  { name: '团队工作空间', icon: UsersRound, color: 'team' },
] as const
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <button type="button" class="workspace-switcher" aria-label="切换工作空间">
        <span
          class="workspace-indicator"
          :data-space="space === '团队工作空间' ? 'team' : 'personal'"
        ></span>
        <span class="workspace-switcher-label">{{ space }}</span>
        <ChevronsUpDown :size="14" class="workspace-chevron" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent class="min-w-48" align="start" :side-offset="6">
      <DropdownMenuLabel>切换工作空间</DropdownMenuLabel>
      <DropdownMenuItem
        v-for="item in spaces"
        :key="item.name"
        @select="emit('changeSpace', item.name)"
      >
        <component :is="item.icon" />{{ item.name }}
        <Check v-if="space === item.name" class="ml-auto" />
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
