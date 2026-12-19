<script setup lang="ts">
import { computed, ref, watch, nextTick, defineAsyncComponent } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { ElInput, ElButton, ElSelect, ElOption, ElSkeleton, ElEmpty, ElMessage } from 'element-plus'
import { ArrowLeft, Plus, Search, Refresh, Filter } from '@element-plus/icons-vue'
import 'element-plus/es/components/select/style/css'
import 'element-plus/es/components/option/style/css'
import 'element-plus/es/components/skeleton/style/css'
import 'element-plus/es/components/empty/style/css'
import 'element-plus/es/components/message/style/css'
import { useWorkspace } from '../../stores/workspace'
import { menuById, type MenuId } from '../../shared/menus'
import { simulatedProjection } from './projection'
import { queryKey } from '../../services/http'
import { samples, states } from './fixture'
import CraftDataTable from '../../components/craft/CraftDataTable.vue'
import CraftEditDialog from '../../components/craft/CraftEditDialog.vue'
import StateBadge from '../../components/ui/StateBadge.vue'
import WorkbenchView from './WorkbenchView.vue'
import './preview.css'
const ChartView = defineAsyncComponent(() => import('./ChartView.vue'))
const FlowView = defineAsyncComponent(() => import('./FlowView.vue'))
const DiffView = defineAsyncComponent(() => import('./DiffView.vue'))
const VirtualView = defineAsyncComponent(() => import('./VirtualView.vue'))
const emit = defineEmits<{ open: [id: MenuId] }>()
const nav = useWorkspace(),
  tab = nav.tab,
  space = nav.space
const meta = menuById(tab.id)!
const cache = useQueryClient()
const revision = ref(0)
const permission = computed(simulatedProjection(space, tab.id)),
  scenario = ref('正常')
const advanced = ref(false)
const edit = ref<InstanceType<typeof CraftEditDialog>>()
const revoked = computed(() => permission.value === '已撤权')
const readable = computed(() => permission.value !== '仅列表' && !revoked.value)
const key = computed(() =>
  queryKey(
    {
      subject: 'mock',
      space,
      generation: String(revision.value),
      purpose: 'list',
      snapshot: 'sample',
    },
    tab.id,
  ),
)
const { data, isPending } = useQuery({
  queryKey: key,
  enabled: computed(() => !revoked.value),
  queryFn: () => samples(space, tab.id),
  staleTime: Infinity,
  gcTime: Infinity,
})
const rows = computed(() => data.value ?? [])
const result = computed(() => {
  const filtered = rows.value.filter(
    (r) =>
      (!tab.filter || r.title.includes(tab.filter.trim()) || r.code.includes(tab.filter.trim())) &&
      (!tab.status || r.state === tab.status),
  )
  if (tab.sort)
    filtered.sort(
      (a, b) => a.title.localeCompare(b.title, 'zh-CN') * (tab.sort === 'ascending' ? 1 : -1),
    )
  return filtered
})
const row = computed(() => rows.value.find((r) => r.id === tab.stack.at(-1)))
function details(id: number) {
  if (!readable.value) return
  tab.stack.push(id)
  tab.section = '概览'
}
function sortRows(order: string) {
  tab.sort = order
  tab.page = 1
}
function reset() {
  tab.filter = ''
  tab.status = ''
  tab.page = 1
  tab.selection = []
  scenario.value = '正常'
}
function create(value: { title: string; date: string }) {
  if (permission.value !== '读写') return
  const id = rows.value.length + 1
  const added = { ...rows.value[0]!, ...value, id, code: 'DEMO-' + id }
  cache.setQueryData(key.value, [added, ...rows.value])
  reset()
  tab.sort = ''
  ElMessage.success('已保存至当前模拟空间')
}
watch(
  () => [tab.filter, tab.status],
  () => {
    tab.page = 1
    tab.selection = []
  },
)
watch(permission, async () => {
  if (!readable.value) {
    tab.stack = []
    tab.selection = []
  }
  if (permission.value !== '读写') edit.value?.discard()
  if (revoked.value) {
    reset()
    tab.sort = ''
    tab.view = ''
    tab.scroll = 0
    await nextTick()
    cache.removeQueries({ queryKey: key.value, exact: true })
    revision.value++
  }
})
defineExpose({
  dirty: computed(() => edit.value?.dirty ?? false),
  save: () => edit.value?.save() ?? false,
  discard: () => edit.value?.discard(),
})
</script>
<template>
  <section v-if="row && readable" class="panel detail">
    <button class="link" @click="tab.stack.pop()">
      <ArrowLeft />返回{{ tab.stack.length > 1 ? '上一级' : meta.name }}
    </button>
    <div class="heading">
      <h1>{{ row.title }}</h1>
      <StateBadge :state="row.state" />
    </div>
    <p class="muted">{{ row.code }} · {{ row.system }} · 负责人 {{ row.owner }}</p>
    <div class="detail-tabs">
      <button
        v-for="label in ['概览', '关联记录']"
        :key="label"
        :class="{ chosen: tab.section === label }"
        @click="tab.section = label"
      >
        {{ label }}
      </button>
    </div>
    <dl v-if="tab.section === '概览'">
      <dt>计划日期</dt>
      <dd>{{ row.date }}</dd>
      <dt>记录来源</dt>
      <dd>{{ meta.name }} · 模拟数据</dd>
    </dl>
    <button v-else class="link" @click="details((row.id % 36) + 1)">
      {{ rows.find((r) => r.id === (row!.id % 36) + 1)?.title }}
    </button>
  </section>
  <WorkbenchView
    v-else-if="tab.id === 'M01'"
    :rows="rows"
    @open="emit('open', $event)"
    @detail="details"
  />
  <template v-else>
    <div class="heading">
      <h1>{{ meta.name }}</h1>
      <ElButton v-if="permission === '读写'" type="primary" :icon="Plus" @click="edit?.show()"
        >新增模拟记录</ElButton
      >
    </div>
    <section
      v-if="readable && ['M03-03', 'M09-01', 'M10-03', 'M06-03', 'M03-01'].includes(tab.id)"
      class="panel mb-5 overflow-hidden p-4"
    >
      <ChartView v-if="tab.id === 'M03-03' || tab.id === 'M09-01'" :gantt="tab.id === 'M03-03'" />
      <FlowView v-else-if="tab.id === 'M10-03'" />
      <DiffView v-else-if="tab.id === 'M06-03'" />
      <VirtualView v-else />
    </section>
    <section class="panel listing">
      <div class="toolbar">
        <ElInput
          v-model="tab.filter"
          aria-label="查询"
          :prefix-icon="Search"
          clearable
          placeholder="搜索标题或编号"
          style="max-width: 260px"
        />
        <ElButton :icon="Filter" @click="advanced = !advanced">高级筛选</ElButton>
        <ElButton :icon="Refresh" @click="reset">重置</ElButton>
        <ElButton v-if="tab.view" @click="Object.assign(tab, JSON.parse(tab.view))"
          >我的视图</ElButton
        >
      </div>
      <div v-if="advanced" class="toolbar">
        <ElSelect
          v-model="tab.status"
          clearable
          aria-label="状态筛选"
          placeholder="全部状态"
          style="max-width: 176px"
          ><ElOption v-for="s in states" :key="s" :value="s"
        /></ElSelect>
        <ElButton
          @click="
            tab.view = JSON.stringify({ filter: tab.filter, status: tab.status, sort: tab.sort })
          "
          >保存视图</ElButton
        >
      </div>
      <ElEmpty v-if="revoked" description="访问权限已撤销，已清理缓存" />
      <ElSkeleton v-else-if="isPending || scenario === '加载'" animated :rows="6" class="p-6" />
      <ElEmpty v-else-if="scenario === '失败'" description="加载失败"
        ><ElButton @click="scenario = '正常'">重试</ElButton></ElEmpty
      >
      <ElEmpty v-else-if="scenario === '空态' || !result.length" description="暂无匹配记录" />
      <CraftDataTable
        v-else
        v-model:page="tab.page"
        v-model:selected="tab.selection"
        :readable="readable"
        :rows="result.slice((tab.page - 1) * 10, tab.page * 10)"
        :total="result.length"
        :scroll="tab.scroll"
        :sort="tab.sort"
        @scroll="tab.scroll = $event"
        @detail="details"
        @sort="sortRows"
      />
    </section>
    <div class="demo-controls">
      <span>模拟投影</span
      ><ElSelect v-model="permission" aria-label="访问范围"
        ><ElOption v-for="s in ['读写', '只读', '仅列表', '已撤权']" :key="s" :value="s"
      /></ElSelect>
      <ElSelect v-if="!revoked" v-model="scenario" aria-label="加载状态"
        ><ElOption v-for="s in ['正常', '加载', '空态', '失败']" :key="s" :value="s"
      /></ElSelect>
    </div>
    <CraftEditDialog ref="edit" @save="create" />
  </template>
</template>
