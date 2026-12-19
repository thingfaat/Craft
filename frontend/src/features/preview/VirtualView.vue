<script setup lang="ts">
import { ElAutoResizer, ElTableV2 } from 'element-plus'
import 'element-plus/es/components/table-v2/style/css'
const rows = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, title: '模拟行 ' + (i + 1) }))
</script>
<template>
  <div class="h-72" aria-label="虚拟列表">
    <ElAutoResizer v-slot="{ width, height }"
      ><ElTableV2
        :width="width"
        :height="height"
        :data="rows"
        :columns="[
          { key: 'id', dataKey: 'id', title: '序号', width: 90 },
          { key: 'title', dataKey: 'title', title: '记录', width: Math.max(160, width - 90) },
        ]"
    /></ElAutoResizer>
  </div>
</template>
