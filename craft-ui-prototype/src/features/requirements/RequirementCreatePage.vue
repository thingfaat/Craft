<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { ArrowLeft, CheckCircle2, CircleAlert } from '@lucide/vue'
import WorkspaceBreadcrumb from '@/components/craft/WorkspaceBreadcrumb.vue'
import type { Requirement } from './fixtures'
import type { Workspace } from '@/shared/workspaces'
const props = defineProps<{ space: Workspace; items: readonly Requirement[] }>()
const emit = defineEmits<{
  cancel: []
  save: [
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
  ]
}>()
const form = reactive({
  upstream: '',
  name: '',
  system: props.space.id === 'system' ? '应用系统 A' : '',
  category: '功能新增',
  source: '上游需求',
  requester: '',
  owner: '',
  plannedDate: '',
  summary: '',
})
const checked = ref(false)
const duplicate = computed(() =>
  props.items.find(
    (item) =>
      item.system === form.system &&
      ((form.upstream.trim() && item.upstream === form.upstream.trim()) ||
        (form.name.trim() && item.name === form.name.trim())),
  ),
)
const valid = computed(
  () =>
    !!form.name.trim() &&
    !!form.system &&
    !!form.requester.trim() &&
    !!form.owner.trim() &&
    !!form.summary.trim() &&
    !duplicate.value,
)
function save() {
  if (!valid.value) return
  emit('save', {
    ...form,
    upstream: form.upstream.trim(),
    name: form.name.trim(),
    requester: form.requester.trim(),
    owner: form.owner.trim(),
    summary: form.summary.trim(),
  })
}
</script>
<template>
  <section class="dashboard-page req-page req-create-page">
    <header class="page-heading">
      <div>
        <WorkspaceBreadcrumb :items="['研发管理', '需求管理', '需求列表', '需求登记']" />
        <h1>需求登记</h1>
        <p>记录来源、上游编号、系统归属及业务诉求</p>
      </div>
      <button type="button" class="secondary-button" @click="emit('cancel')">
        <ArrowLeft :size="16" />返回列表
      </button>
    </header>
    <form class="surface req-detail-panel req-registration" @submit.prevent="save">
      <div class="req-section-heading">
        <div>
          <h2>基础信息</h2>
          <p>必填项用于本地草稿验证</p>
        </div>
        <span class="muted-tag">原型草稿</span>
      </div>
      <div class="req-form-grid">
        <label class="req-form-wide"
          ><span>需求名称 <strong>*</strong></span
          ><input
            v-model="form.name"
            required
            class="req-control"
            placeholder="输入需求名称"
            @input="checked = false" /></label
        ><label
          ><span>系统归属 <strong>*</strong></span
          ><select v-model="form.system" required class="req-control" @change="checked = false">
            <option value="">请选择示例系统</option>
            <option>应用系统 A</option>
            <option v-if="space.id !== 'system'">应用系统 B</option>
          </select></label
        ><label
          >上游编号<input
            v-model="form.upstream"
            class="req-control"
            placeholder="输入上游需求编号"
            @input="checked = false" /></label
        ><label
          >需求分类<select v-model="form.category" class="req-control">
            <option>功能新增</option>
            <option>功能优化</option>
            <option>集成改造</option>
            <option>内部治理</option>
          </select></label
        ><label
          >需求来源<select v-model="form.source" class="req-control">
            <option>上游需求</option>
            <option>内部提出</option>
            <option>管理关注</option>
          </select></label
        ><label
          ><span>提出方 <strong>*</strong></span
          ><input
            v-model="form.requester"
            required
            class="req-control"
            placeholder="示例提出部门" /></label
        ><label
          ><span>责任人 <strong>*</strong></span
          ><input
            v-model="form.owner"
            required
            class="req-control"
            placeholder="示例责任人" /></label
        ><label
          >计划完成日期<input v-model="form.plannedDate" type="date" class="req-control" /></label
        ><label class="req-form-wide"
          ><span>业务诉求 <strong>*</strong></span
          ><textarea
            v-model="form.summary"
            required
            class="req-control"
            rows="5"
            placeholder="描述业务目标、范围及当前已知信息"
          ></textarea>
        </label>
      </div>
      <div class="req-duplicate-check">
        <button
          class="secondary-button"
          type="button"
          :disabled="!form.name || !form.system"
          @click="checked = true"
        >
          核验重复</button
        ><span v-if="checked && duplicate" class="req-error"
          ><CircleAlert :size="16" />疑似重复：{{ duplicate.id }} {{ duplicate.name }}</span
        ><span v-else-if="checked" class="req-success"
          ><CheckCircle2 :size="16" />当前模拟数据中未发现同名或同上游编号记录。</span
        ><span v-else>按示例系统、名称和上游编号进行本地核验。</span>
      </div>
      <footer class="req-registration-footer">
        <span>仅保存到当前原型会话，接收、转交及拒绝后续按业务契约设计。</span
        ><button class="secondary-button" type="button" @click="emit('cancel')">取消</button
        ><button class="primary-button" type="submit" :disabled="!valid">保存原型草稿</button>
      </footer>
    </form>
  </section>
</template>
