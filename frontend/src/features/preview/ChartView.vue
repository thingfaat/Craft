<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { init, use, type ECharts } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent, AriaComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
use([BarChart, GridComponent, SVGRenderer, AriaComponent])
const props = defineProps<{ gantt: boolean }>()
const root = ref<HTMLDivElement>()
let chart: ECharts | undefined
const observer = new ResizeObserver(() => chart?.resize())
onMounted(() => {
  chart = init(root.value!, undefined, { renderer: 'svg' })
  const names = props.gantt
    ? ['验证', '联调', '开发', '设计']
    : ['周一', '周二', '周三', '周四', '周五']
  chart.setOption({
    animation: false,
    aria: { enabled: true },
    grid: { left: 42, right: 24, top: 24, bottom: 34 },
    xAxis: props.gantt
      ? { type: 'value', axisLabel: { formatter: '第 {value} 天' } }
      : { type: 'category', data: names },
    yAxis: props.gantt ? { type: 'category', data: names } : { type: 'value' },
    series: [
      {
        type: 'bar',
        stack: 'range',
        data: props.gantt ? [6, 4, 1, 0] : [],
        silent: true,
        itemStyle: { color: 'transparent' },
      },
      {
        type: 'bar',
        stack: 'range',
        barMaxWidth: 32,
        data: props.gantt ? [2, 3, 4, 2] : [6, 9, 4, 7, 10],
        itemStyle: { color: '#3169b7', borderRadius: 4 },
        label: { show: true, position: 'inside' },
      },
    ],
  })
  observer.observe(root.value!)
})
onBeforeUnmount(() => {
  observer.disconnect()
  chart?.dispose()
})
</script>
<template>
  <div ref="root" class="h-72" :aria-label="gantt ? '模拟甘特图' : '模拟交付图'" />
</template>
