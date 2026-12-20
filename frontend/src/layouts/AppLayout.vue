<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppSidebar from '@/layouts/AppSidebar.vue'
import SiteHeader from '@/layouts/SiteHeader.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Toaster } from '@/components/ui/sonner'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import {
  cancelGuardPrompt,
  discardAndProceed,
  guardState,
  hasUnsaved,
  saveAndProceed,
} from '@/composables/unsavedGuard'

import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
ui.initTheme()
onBeforeUnmount(() => document.documentElement.classList.remove('dark'))
const route = useRoute()
const router = useRouter()

function saveAll() {
  saveAndProceed((to) => router.push(to))
}
function discardAll() {
  discardAndProceed((to) => router.push(to))
}
function onBeforeUnload(e: BeforeUnloadEvent) {
  if (hasUnsaved()) {
    e.preventDefault()
    e.returnValue = ''
  }
}
onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))
const mainRef = ref<HTMLElement | null>(null)
const positions = new Map<string, number>()
let prevKey = ''

function getScrollEl(): HTMLElement | null {
  return (
    (mainRef.value?.querySelector('[data-slot="scroll-area-viewport"]') as HTMLElement | null) ??
    null
  )
}

watch(
  () => route.fullPath,
  async (key) => {
    const el = getScrollEl()
    if (el && prevKey) positions.set(prevKey, el.scrollTop)
    prevKey = key
    await nextTick()
    await nextTick()
    const nextEl = getScrollEl()
    if (nextEl) nextEl.scrollTop = positions.get(key) ?? 0
  },
  { immediate: true },
)
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset class="h-svh min-w-0 overflow-hidden">
      <SiteHeader />
      <main ref="mainRef" class="min-h-0 flex-1 overflow-hidden">
        <ScrollArea class="h-full w-full" orientation="vertical">
          <div>
            <RouterView v-slot="{ Component }">
              <component :is="Component" :key="route.path" />
            </RouterView>
            <footer class="border-t px-4 py-4 text-xs text-muted-foreground lg:px-6">
              Craft 原型 ·
              全部数据为合成模拟，仅用于演示交互，不代表正式验收、生产许可或真实业务授权。
            </footer>
          </div>
        </ScrollArea>
      </main>
    </SidebarInset>
    <Toaster position="top-center" rich-colors />
  </SidebarProvider>

  <Dialog
    :open="guardState.open"
    @update:open="
      (v) => {
        if (!v) cancelGuardPrompt()
      }
    "
  >
    <DialogContent class="max-w-md" :show-close-button="false">
      <DialogHeader>
        <DialogTitle>存在未保存的编辑内容</DialogTitle>
        <DialogDescription
          >离开前请选择保存、放弃或取消。未保存内容：{{
            guardState.labels.join('、')
          }}。</DialogDescription
        >
      </DialogHeader>
      <div class="rounded-md border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
        保存将写入原型本地模拟草稿（不改变已批准基线）；放弃将丢失本次未保存编辑；取消停留在当前页面继续编辑。刷新或关闭页面时浏览器会提示离开确认。
      </div>
      <DialogFooter class="flex flex-wrap gap-2 sm:justify-end">
        <Button variant="outline" @click="cancelGuardPrompt()">取消</Button>
        <Button variant="outline" @click="discardAll">放弃更改</Button>
        <Button @click="saveAll">保存并继续</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
