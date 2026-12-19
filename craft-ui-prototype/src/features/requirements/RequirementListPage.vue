<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  Plus,
  Search,
  SlidersHorizontal,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  X,
  CalendarDays,
  ArrowDownUp,
} from '@lucide/vue'
import WorkspaceBreadcrumb from '@/components/craft/WorkspaceBreadcrumb.vue'
import { stages, type Requirement } from './fixtures'

const props = defineProps<{ items: readonly Requirement[]; spaceName: string }>()
const emit = defineEmits<{ open: [id: string]; create: [] }>()
const emptyFilters = () => ({
  query: '',
  system: '',
  stage: '',
  role: '',
  risk: '',
  version: '',
  from: '',
  to: '',
})
const filters = ref(emptyFilters())
const advanced = ref(false)
const savedViews = ref<{ name: string; filters: ReturnType<typeof emptyFilters> }[]>([])
const saveDialog = ref(false)
const viewName = ref('')
const page = ref(1)
const pageSize = ref(8)
const newest = ref(true)
const systems = computed(() => [...new Set(props.items.map((item) => item.system))])
const roles = computed(() => [...new Set(props.items.map((item) => item.role))])
const versions = computed(() => [...new Set(props.items.map((item) => item.version))])
const filtered = computed(() => {
  const f = filters.value
  const query = f.query.trim().toLowerCase()
  return props.items
    .filter(
      (item) =>
        (!query ||
          `${item.id} ${item.upstream} ${item.name} ${item.owner}`.toLowerCase().includes(query)) &&
        (!f.system || item.system === f.system) &&
        (!f.stage || item.stage === f.stage) &&
        (!f.role || item.role === f.role) &&
        (!f.risk || item.risk === f.risk) &&
        (!f.version || item.version === f.version) &&
        (!f.from || item.plannedDate >= f.from) &&
        (!f.to || item.plannedDate <= f.to),
    )
    .slice()
    .sort((a, b) =>
      newest.value ? b.updated.localeCompare(a.updated) : a.updated.localeCompare(b.updated),
    )
})
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize.value)))
const rows = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value),
)
const highRisk = computed(() => props.items.filter((item) => item.risk === '高').length)
const pending = computed(() => props.items.filter((item) => item.approval === '待评审').length)
const activeFilters = computed(() => Object.values(filters.value).filter(Boolean).length)
watch(
  [filters, pageSize, newest],
  () => {
    page.value = 1
  },
  { deep: true },
)
watch(pages, (value) => {
  if (page.value > value) page.value = value
})
function reset() {
  filters.value = emptyFilters()
}
function saveView() {
  const name = viewName.value.trim()
  if (!name) return
  savedViews.value = savedViews.value.filter((item) => item.name !== name)
  savedViews.value.push({ name, filters: { ...filters.value } })
  viewName.value = ''
  saveDialog.value = false
}
function applyView(name: string) {
  const view = savedViews.value.find((item) => item.name === name)
  filters.value = view ? { ...view.filters } : emptyFilters()
}
</script>
<template>
  <section class="dashboard-page req-page">
    <header class="page-heading req-page-heading">
      <div>
        <WorkspaceBreadcrumb :items="['研发管理', '需求管理', '需求列表']" />
        <h1>需求列表</h1>
        <p>{{ spaceName }} · 管理需求生命周期、范围及交付计划</p>
      </div>
      <button type="button" class="primary-button" @click="emit('create')">
        <Plus :size="16" />登记需求
      </button>
    </header>
    <div class="req-snapshot">
      <span><i></i>本地模拟数据</span
      ><span
        >全部 <strong>{{ items.length }}</strong></span
      ><span
        >待评审 <strong>{{ pending }}</strong></span
      ><span class="req-snapshot-risk"
        >高风险 <strong>{{ highRisk }}</strong></span
      ><span class="req-snapshot-date"><CalendarDays :size="14" /> 快照 2026-12-19</span>
    </div>
    <article class="surface req-list-surface">
      <div class="req-list-top">
        <div>
          <h2>需求台账</h2>
          <p>根据系统、阶段、职责、风险、版本和计划日期筛选</p>
        </div>
        <span class="muted-tag">{{ filtered.length }} 项需求</span>
      </div>
      <div class="req-filters">
        <label class="req-search"
          ><Search :size="16" /><input
            v-model="filters.query"
            placeholder="搜索需求编号、名称或负责人"
            aria-label="搜索需求" /><button
            v-if="filters.query"
            type="button"
            class="icon-button"
            aria-label="清除搜索"
            @click="filters.query = ''"
          >
            <X :size="14" /></button
        ></label>
        <select v-model="filters.system" aria-label="系统" class="req-control">
          <option value="">全部系统</option>
          <option v-for="item in systems" :key="item">{{ item }}</option>
        </select>
        <select v-model="filters.stage" aria-label="阶段" class="req-control">
          <option value="">全部阶段</option>
          <option v-for="item in stages" :key="item">{{ item }}</option>
        </select>
        <select v-model="filters.risk" aria-label="风险" class="req-control">
          <option value="">风险等级</option>
          <option v-for="item in ['低', '中', '高', '待核验']" :key="item">{{ item }}</option>
        </select>
        <button
          class="secondary-button"
          type="button"
          :aria-expanded="advanced"
          @click="advanced = !advanced"
        >
          <SlidersHorizontal :size="15" />高级筛选
        </button>
        <button class="secondary-button" type="button" @click="reset">重置</button>
      </div>
      <div v-if="advanced" class="req-advanced">
        <label
          >实际职责<select v-model="filters.role" class="req-control">
            <option value="">全部职责</option>
            <option v-for="item in roles" :key="item">{{ item }}</option>
          </select></label
        >
        <label
          >候选版本<select v-model="filters.version" class="req-control">
            <option value="">全部版本</option>
            <option v-for="item in versions" :key="item">{{ item }}</option>
          </select></label
        >
        <label>计划日期起<input v-model="filters.from" type="date" class="req-control" /></label>
        <label>计划日期止<input v-model="filters.to" type="date" class="req-control" /></label>
      </div>
      <div class="req-table-tools">
        <div class="req-saved-views">
          <span>视图</span
          ><select
            class="req-control"
            aria-label="已保存视图"
            @change="applyView(($event.target as HTMLSelectElement).value)"
          >
            <option value="">全部需求</option>
            <option v-for="view in savedViews" :key="view.name" :value="view.name">
              {{ view.name }}
            </option></select
          ><button class="secondary-button" type="button" @click="saveDialog = !saveDialog">
            <Bookmark :size="14" />保存视图
          </button>
        </div>
        <div class="req-active-filters">
          {{ activeFilters ? `${activeFilters} 个筛选条件` : '全部结果' }}
        </div>
      </div>
      <form v-if="saveDialog" class="req-save-view" @submit.prevent="saveView">
        <label
          >视图名称<input
            v-model="viewName"
            class="req-control"
            placeholder="输入视图名称"
            required /></label
        ><button type="submit" class="primary-button" :disabled="!viewName.trim()">保存</button
        ><button type="button" class="secondary-button" @click="saveDialog = false">取消</button>
      </form>
      <div class="req-table-scroll">
        <table class="req-table">
          <thead>
            <tr>
              <th class="req-fixed-id">需求编号</th>
              <th class="req-fixed-name">需求名称</th>
              <th>系统 / 分类</th>
              <th>当前阶段</th>
              <th>执行状态</th>
              <th>质量</th>
              <th>审批</th>
              <th>交付</th>
              <th>风险</th>
              <th>责任人</th>
              <th>候选版本</th>
              <th>计划完成</th>
              <th>
                <button type="button" class="req-sort-button" @click="newest = !newest">
                  更新日期 <ArrowDownUp :size="13" />
                </button>
              </th>
              <th class="req-fixed-action">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in rows" :key="item.id">
              <td class="req-fixed-id">
                {{ item.id }}<small>{{ item.upstream }}</small>
              </td>
              <td class="req-fixed-name">
                <button type="button" class="req-name" @click="emit('open', item.id)">
                  {{ item.name }}</button><small>{{ item.source }} · {{ item.requester }}</small>
              </td>
              <td>
                {{ item.system }}<small>{{ item.category }}</small>
              </td>
              <td>
                <span class="req-badge current">{{ item.stage }}</span>
              </td>
              <td>{{ item.execution }}</td>
              <td>
                <span class="req-badge" :data-status="item.quality">{{ item.quality }}</span>
              </td>
              <td>{{ item.approval }}</td>
              <td>{{ item.delivery }}</td>
              <td>
                <span class="req-badge" :data-status="item.risk">{{ item.risk }}</span>
              </td>
              <td>{{ item.owner }}</td>
              <td>{{ item.version }}</td>
              <td>{{ item.plannedDate }}</td>
              <td>{{ item.updated }}</td>
              <td class="req-fixed-action">
                <button
                  type="button"
                  class="secondary-button req-open"
                  :aria-label="`查看${item.name}`"
                  @click="emit('open', item.id)"
                >
                  详情 <ArrowUpRight :size="13" />
                </button>
              </td>
            </tr>
            <tr v-if="!rows.length">
              <td colspan="14" class="req-empty">没有符合当前筛选条件的模拟需求</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="req-pagination">
        <span
          >共 {{ filtered.length }} 项 · 当前显示
          {{ filtered.length ? (page - 1) * pageSize + 1 : 0 }}–{{
            Math.min(page * pageSize, filtered.length)
          }}</span
        >
        <div>
          <label
            >每页
            <select v-model.number="pageSize" class="req-control" aria-label="每页数量">
              <option :value="5">5</option>
              <option :value="8">8</option>
              <option :value="20">20</option>
            </select></label
          ><button
            class="icon-button"
            type="button"
            aria-label="上一页"
            :disabled="page === 1"
            @click="page--"
          >
            <ChevronLeft :size="17" /></button
          ><span>{{ page }} / {{ pages }}</span
          ><button
            class="icon-button"
            type="button"
            aria-label="下一页"
            :disabled="page === pages"
            @click="page++"
          >
            <ChevronRight :size="17" />
          </button>
        </div>
      </footer>
    </article>
  </section>
</template>
