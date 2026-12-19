<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, Search, ArrowUpRight } from '@lucide/vue'
import StatusPill from '@/components/craft/StatusPill.vue'
import type { WorkItem } from '@/shared/demo-work-items'
const props = withDefaults(defineProps<{ title?: string; items: WorkItem[] }>(), {
  title: '近期工作事项',
})
const query = ref('')
const filter = ref('全部状态')
const page = ref(1)
const pageSize = 5
const selected = ref<WorkItem | null>(null)
const filtered = computed(() =>
  props.items.filter(
    (item) =>
      (filter.value === '全部状态' || item.status === filter.value) &&
      `${item.id} ${item.title} ${item.owner} ${item.category}`
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()),
  ),
)
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const rows = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize),
)
watch([query, filter, () => props.items], () => {
  page.value = 1
  selected.value = null
})
</script>
<template>
  <article class="surface table-card">
    <header class="panel-heading">
      <div>
        <h2>{{ title }}</h2>
        <p>模拟数据 · 可筛选、翻页与查看详情</p>
      </div>
      <span class="muted-tag">{{ filtered.length }} 项</span>
    </header>
    <div class="table-tools">
      <label class="search-field"
        ><Search :size="16" /><input
          v-model="query"
          placeholder="搜索事项、编号或负责人"
          aria-label="搜索事项" /></label
      ><select v-model="filter" class="secondary-button" aria-label="筛选状态">
        <option
          v-for="status in ['全部状态', '进行中', '已完成', '待处理', '需关注']"
          :key="status"
        >
          {{ status }}
        </option>
      </select>
    </div>
    <div v-if="selected" class="item-detail">
      <div>
        <strong>{{ selected.title }}</strong>
        <p>{{ selected.id }} · {{ selected.category }} · {{ selected.owner }}</p>
      </div>
      <StatusPill :status="selected.status" /><button
        class="secondary-button"
        type="button"
        @click="selected = null"
      >
        关闭
      </button>
    </div>
    <div class="table-overflow">
      <table class="work-table">
        <thead>
          <tr>
            <th>事项</th>
            <th>模块</th>
            <th>负责人</th>
            <th>计划日期</th>
            <th>状态</th>
            <th aria-label="详情"></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in rows" :key="item.id">
            <td>
              <strong>{{ item.title }}</strong><small>{{ item.id }}</small>
            </td>
            <td>{{ item.category }}</td>
            <td>{{ item.owner }}</td>
            <td>{{ item.date }}</td>
            <td><StatusPill :status="item.status" /></td>
            <td>
              <button
                class="icon-button"
                type="button"
                :aria-label="`查看${item.title}`"
                @click="selected = item"
              >
                <ArrowUpRight :size="16" />
              </button>
            </td>
          </tr>
          <tr v-if="!rows.length">
            <td colspan="6" class="empty-table">暂无符合条件的事项</td>
          </tr>
        </tbody>
      </table>
    </div>
    <footer class="table-footer">
      <span
        >显示 {{ filtered.length ? (page - 1) * pageSize + 1 : 0 }}–{{
          Math.min(page * pageSize, filtered.length)
        }}
        / {{ filtered.length }}</span
      >
      <div>
        <button
          class="icon-button"
          type="button"
          :disabled="page === 1"
          aria-label="上一页"
          @click="page--"
        >
          <ChevronLeft :size="16" /></button
        ><span>{{ page }} / {{ pages }}</span
        ><button
          class="icon-button"
          type="button"
          :disabled="page === pages"
          aria-label="下一页"
          @click="page++"
        >
          <ChevronRight :size="16" />
        </button>
      </div>
    </footer>
  </article>
</template>
