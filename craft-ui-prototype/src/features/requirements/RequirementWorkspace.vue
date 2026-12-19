<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Workspace } from '@/shared/workspaces'
import { requirements, type Requirement } from './fixtures'
import RequirementListPage from './RequirementListPage.vue'
import RequirementDetailPage from './RequirementDetailPage.vue'
import RequirementCreatePage from './RequirementCreatePage.vue'
import './requirements.css'
const props = defineProps<{ space: Workspace }>()
const drafts = ref<Requirement[]>([])
const selectedId = ref<string | null>(null)
const view = ref<'list' | 'detail' | 'create'>('list')
const items = computed(() =>
  [...drafts.value, ...requirements].filter((item) => item.scopes.includes(props.space.id)),
)
const selected = computed(() => items.value.find((item) => item.id === selectedId.value))
function open(id: string) {
  selectedId.value = id
  view.value = 'detail'
}
function back() {
  view.value = 'list'
  selectedId.value = null
}
function save(
  data: Pick<
    Requirement,
    | 'upstream'
    | 'name'
    | 'system'
    | 'category'
    | 'source'
    | 'requester'
    | 'owner'
    | 'plannedDate'
    | 'summary'
  >,
) {
  const id = `REQ-DRAFT-${String(drafts.value.length + 1).padStart(3, '0')}`
  drafts.value.unshift({
    ...data,
    id,
    role: '需求分析',
    stage: '接收',
    execution: '未开始',
    quality: '待检查',
    approval: '待评审',
    delivery: '未计划',
    risk: '待核验',
    version: '未安排',
    updated: '本地草稿',
    scopes: [props.space.id],
    draft: true,
  })
  open(id)
}
</script>
<template>
  <RequirementListPage
    v-show="view === 'list'"
    :items="items"
    :space-name="space.name"
    @open="open"
    @create="view = 'create'"
  />
  <RequirementDetailPage
    v-if="view === 'detail' && selected"
    :requirement="selected"
    @back="back"
  />
  <RequirementCreatePage
    v-if="view === 'create'"
    :space="space"
    :items="items"
    @cancel="back"
    @save="save"
  />
</template>
