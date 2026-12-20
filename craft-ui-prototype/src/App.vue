<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/AppSidebar.vue'
import SiteHeader from '@/components/SiteHeader.vue'
import { Toaster } from '@/components/ui/sonner'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'

const route = useRoute()
const mainRef = ref<HTMLElement | null>(null)
const positions = new Map<string, number>()
let prevKey = ''

watch(
  () => route.fullPath,
  async (key) => {
    if (mainRef.value && prevKey) positions.set(prevKey, mainRef.value.scrollTop)
    prevKey = key
    await nextTick()
    if (mainRef.value) mainRef.value.scrollTop = positions.get(key) ?? 0
  },
  { immediate: true },
)
watch(
  () => route.path,
  () => {
    // 切换不同对象/页面时回到顶部，但同路径查询参数变化保留筛选
    if (mainRef.value) mainRef.value.scrollTop = 0
  },
)
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset class="h-svh min-w-0 overflow-hidden">
      <SiteHeader />
      <main ref="mainRef" class="min-h-0 flex-1 overflow-y-auto">
        <RouterView v-slot="{ Component }">
          <component :is="Component" :key="route.path" />
        </RouterView>
        <footer class="border-t px-4 py-4 text-xs text-muted-foreground lg:px-6">
          Craft 原型 · 全部数据为合成模拟，仅用于演示交互，不代表正式验收、生产许可或真实业务授权。
        </footer>
      </main>
    </SidebarInset>
    <Toaster position="top-center" rich-colors />
  </SidebarProvider>
</template>
