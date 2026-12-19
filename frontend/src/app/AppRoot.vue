<script setup lang="ts">
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import { RouterView } from 'vue-router'
import { usePreferences } from '../stores/preferences'
const prefs = usePreferences()
</script>
<template>
  <ElConfigProvider :locale="zhCn" :size="prefs.compact ? 'small' : 'default'" :z-index="2000"
    ><RouterView
  /></ElConfigProvider>
</template>
