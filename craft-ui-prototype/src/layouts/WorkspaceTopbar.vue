<script setup lang="ts">
import { computed, ref, nextTick } from 'vue'
import { useEventListener } from '@vueuse/core'
import { Search, Bell, Moon, Sun, ChevronRight, ArrowUpRight, Command, X } from '@lucide/vue'
import { SidebarTrigger } from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { menus, type MenuId } from '@/shared/menus'
defineProps<{ current: (typeof menus)[number]; dark: boolean }>()
const emit = defineEmits<{ navigate: [id: MenuId]; toggleTheme: [] }>()
const searchDialog = ref<HTMLDialogElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const query = ref('')
const unread = ref(true)
const results = computed(() =>
  menus
    .filter((menu) =>
      `${menu.name} ${menu.parent} ${menu.group} ${menu.id}`
        .toLowerCase()
        .includes(query.value.toLowerCase().trim()),
    )
    .slice(0, 12),
)
async function openSearch() {
  query.value = ''
  searchDialog.value?.showModal()
  await nextTick()
  searchInput.value?.focus()
}
function choose(id: MenuId) {
  searchDialog.value?.close()
  emit('navigate', id)
}
useEventListener('keydown', (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    if (!searchDialog.value?.open) void openSearch()
  }
})
</script>
<template>
  <header class="workspace-topbar">
    <div class="topbar-left">
      <SidebarTrigger class="sidebar-toggle" /><span class="topbar-divider"></span>
      <div class="crumb">
        <span>{{ current.group }}</span><ChevronRight :size="15" /><strong>{{
          current.name
        }}</strong>
      </div>
    </div>
    <div class="topbar-actions">
      <button type="button" class="global-search" aria-label="全局搜索" @click="openSearch">
        <Search :size="17" /><span>搜索菜单或操作</span><kbd><Command :size="12" /> K</kbd></button
      ><button
        class="icon-button theme-button"
        type="button"
        :aria-label="dark ? '切换浅色模式' : '切换深色模式'"
        @click="emit('toggleTheme')"
      >
        <component :is="dark ? Sun : Moon" :size="19" /></button
      ><DropdownMenu
        @update:open="
          (value) => {
            if (value) unread = false
          }
        "
        ><DropdownMenuTrigger as-child
          ><button class="icon-button notification-button" type="button" aria-label="通知">
            <Bell :size="19" /><i v-if="unread"></i></button></DropdownMenuTrigger
        ><DropdownMenuContent align="end" class="min-w-64"
          ><DropdownMenuLabel>示例通知</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem
            @select="emit('navigate', 'M03-01')"
            >任务列表有 2 条待处理事项</DropdownMenuItem
          ><DropdownMenuItem @select="emit('navigate', 'M05-02')"
            >质量门禁待核验 4 项</DropdownMenuItem
          ></DropdownMenuContent
        ></DropdownMenu
      ><span class="header-avatar">林</span>
    </div>
  </header>
  <dialog ref="searchDialog" class="command-dialog" aria-label="全局菜单搜索">
    <div class="command-head">
      <Search :size="20" /><input
        ref="searchInput"
        v-model="query"
        placeholder="搜索 Craft 菜单、模块或编号"
        @keydown.enter="results[0] && choose(results[0].id)"
      /><button
        type="button"
        class="icon-button"
        aria-label="关闭搜索"
        @click="searchDialog?.close()"
      >
        <X :size="18" />
      </button>
    </div>
    <div class="command-results">
      <button v-for="result in results" :key="result.id" type="button" @click="choose(result.id)">
        <span
          ><strong>{{ result.name }}</strong
          ><small>{{ result.group }} / {{ result.parent }}</small></span
        ><ArrowUpRight :size="15" />
      </button>
      <p v-if="!results.length">暂无符合条件的菜单</p>
    </div>
    <footer>Enter 打开首项 · Esc 关闭</footer>
  </dialog>
</template>
