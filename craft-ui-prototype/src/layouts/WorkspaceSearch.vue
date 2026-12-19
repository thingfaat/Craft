<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { Search, ArrowUpRight, X } from '@lucide/vue'
import { useSidebar } from '@/components/ui/sidebar'
import { menus, type MenuId } from '@/shared/menus'

const emit = defineEmits<{ navigate: [id: MenuId] }>()
const { isMobile, setOpenMobile } = useSidebar()
const searchDialog = ref<HTMLDialogElement | null>(null)
const searchInput = ref<HTMLInputElement | null>(null)
const query = ref('')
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
  if (searchDialog.value?.open) return
  query.value = ''
  if (isMobile.value) setOpenMobile(false)
  await nextTick()
  searchDialog.value?.showModal()
  searchInput.value?.focus()
}

function choose(id: MenuId) {
  searchDialog.value?.close()
  emit('navigate', id)
}

useEventListener('keydown', (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    void openSearch()
  }
})

defineExpose({ openSearch })
</script>

<template>
  <dialog ref="searchDialog" class="command-dialog" aria-label="全局菜单搜索">
    <div class="command-head">
      <Search :size="20" />
      <input
        ref="searchInput"
        v-model="query"
        placeholder="搜索 Craft 菜单、模块或编号"
        @keydown.enter.prevent="results[0] && choose(results[0].id)"
      />
      <button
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
        >
        <ArrowUpRight :size="15" />
      </button>
      <p v-if="!results.length">暂无符合条件的菜单</p>
    </div>
    <footer>Enter 打开首项 · Esc 关闭</footer>
  </dialog>
</template>
