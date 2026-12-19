<script setup lang="ts">
import { computed, ref } from 'vue'
import { trends, type TrendPeriod } from '../fixtures'
const period = ref<TrendPeriod>('近四周')
const values = computed(() => trends[period.value])
const sum = computed(() => values.value.reduce((total, value) => total + value, 0))
const periods = Object.keys(trends) as TrendPeriod[]
</script>

<template>
  <article class="surface trend-card">
    <header class="panel-heading">
      <div>
        <h2>研发交付趋势</h2>
        <p>交付数量与计划完成情况</p>
      </div>
      <div class="segmented" aria-label="趋势时间范围">
        <button
          v-for="item in periods"
          :key="item"
          type="button"
          :aria-pressed="period === item"
          @click="period = item"
        >
          {{ item }}
        </button>
      </div>
    </header>
    <div class="trend-summary">
      <strong>{{ sum }}</strong><span>累计交付</span><span class="metric-change">+16.2%</span>
    </div>
    <div class="bar-chart" role="img" :aria-label="`${period}交付趋势，累计${sum}项`">
      <div class="chart-labels">
        <span>60</span><span>45</span><span>30</span><span>15</span><span>0</span>
      </div>
      <div class="chart-body">
        <div class="chart-grid"><span v-for="line in 5" :key="line"></span></div>
        <div class="chart-bars">
          <div
            v-for="(value, index) in values"
            :key="index"
            class="bar-group"
            :title="`交付 ${value} 项 / 计划 ${Math.min(value + 8, 60)} 项`"
          >
            <div
              class="chart-bar plan"
              :style="{ height: `${(Math.min(value + 8, 60) / 60) * 100}%` }"
            ></div>
            <div class="chart-bar actual" :style="{ height: `${(value / 60) * 100}%` }"></div>
          </div>
        </div>
        <div class="chart-dates">
          <span>起始</span><span>25%</span><span>50%</span><span>75%</span><span>当前</span>
        </div>
      </div>
    </div>
    <footer class="chart-legend">
      <span><i></i> 实际交付</span><span><i class="plan"></i> 计划交付</span>
    </footer>
  </article>
</template>
