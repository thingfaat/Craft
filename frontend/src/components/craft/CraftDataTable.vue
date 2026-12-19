<script
  setup
  lang="ts"
  generic="T extends { id: number; code: string; title: string; state: string }"
>
import { ElTable, ElTableColumn, ElPagination } from 'element-plus'
import 'element-plus/es/components/table/style/css'
import 'element-plus/es/components/pagination/style/css'
import { nextTick, ref, onMounted } from 'vue'
import StateBadge from '../ui/StateBadge.vue'
const props = defineProps<{
  rows: T[]
  total: number
  readable: boolean
  scroll: number
  sort: string
}>()
const page = defineModel<number>('page', { required: true })
const selected = defineModel<number[]>('selected', { required: true })
const emit = defineEmits<{ detail: [id: number]; sort: [value: string]; scroll: [value: number] }>()
const table = ref<{ setScrollTop: (value: number) => void }>()
onMounted(async () => {
  await nextTick()
  table.value?.setScrollTop(props.scroll)
})
function select(id: number, checked: boolean) {
  selected.value = checked ? [...selected.value, id] : selected.value.filter((i) => i !== id)
}
</script>
<template>
  <ElTable
    ref="table"
    :data="rows"
    row-key="id"
    max-height="475"
    :default-sort="
      sort === 'ascending' || sort === 'descending' ? { prop: 'title', order: sort } : undefined
    "
    @sort-change="emit('sort', $event.order || '')"
    @scroll="emit('scroll', $event.scrollTop)"
  >
    <ElTableColumn width="46" fixed
      ><template #default="{ row }"
        ><input
          type="checkbox"
          :aria-label="'选择' + row.code"
          :checked="selected.includes(row.id)"
          @change="select(row.id, ($event.target as HTMLInputElement).checked)" /></template
    ></ElTableColumn>
    <ElTableColumn prop="code" label="编号" fixed width="118" />
    <ElTableColumn prop="title" label="标题" min-width="262" sortable="custom" resizable />
    <ElTableColumn prop="system" label="应用系统" min-width="142" />
    <ElTableColumn prop="owner" label="负责人" width="90" />
    <ElTableColumn label="状态" width="100"
      ><template #default="{ row }"><StateBadge :state="row.state" /></template
    ></ElTableColumn>
    <ElTableColumn prop="date" label="计划日期" width="122" />
    <ElTableColumn label="操作" fixed="right" width="80"
      ><template #default="{ row }"
        ><button v-if="readable" class="link" @click="emit('detail', row.id)">查看</button
        ><span v-else>—</span></template
      ></ElTableColumn
    >
  </ElTable>
  <footer class="flex flex-wrap items-center justify-between gap-3 p-4">
    <span class="muted">共 {{ total }} 条 · 已选 {{ selected.length }} 条</span
    ><ElPagination
      v-model:current-page="page"
      :total="total"
      :page-size="10"
      :pager-count="5"
      layout="prev,pager,next"
    />
  </footer>
</template>
