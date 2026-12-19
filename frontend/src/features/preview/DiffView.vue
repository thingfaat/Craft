<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { editor } from 'monaco-editor/editor/editor.api.js'
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker'
const root = ref<HTMLDivElement>()
let view: editor.IStandaloneDiffEditor | undefined
const left = editor.createModel('const limit = 10\nreturn rows.slice(0, limit)', 'plaintext')
const right = editor.createModel('const limit = 20\nreturn rows.slice(0, limit)', 'plaintext')
onMounted(() => {
  Object.assign(window, { MonacoEnvironment: { getWorker: () => new EditorWorker() } })
  view = editor.createDiffEditor(root.value!, {
    automaticLayout: true,
    readOnly: true,
    minimap: { enabled: false },
    renderSideBySide: true,
    scrollBeyondLastLine: false,
  })
  view.setModel({ original: left, modified: right })
})
onBeforeUnmount(() => {
  view?.dispose()
  left.dispose()
  right.dispose()
})
</script>
<template><div ref="root" class="h-72" aria-label="模拟代码差异" /></template>
