<script setup lang="ts">
import { ref, computed, reactive, nextTick } from 'vue'
import {
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElDatePicker,
  ElButton,
  ElMessageBox,
} from 'element-plus'
import 'element-plus/es/components/dialog/style/css'
import 'element-plus/es/components/date-picker/style/css'
import 'element-plus/es/components/form/style/css'
import 'element-plus/es/components/form-item/style/css'
const visible = ref(false)
const form = ref<InstanceType<typeof ElForm>>()
const data = reactive({ title: '', date: '' })
const dirty = computed(() => visible.value && !!(data.title || data.date))
const emit = defineEmits<{ save: [value: { title: string; date: string }] }>()
const title = ref<InstanceType<typeof ElInput>>()
function discard() {
  visible.value = false
  Object.assign(data, { title: '', date: '' })
  form.value?.clearValidate()
}
async function save() {
  if (!(await form.value?.validate().catch(() => false))) {
    await nextTick()
    if (!data.title.trim()) title.value?.focus()
    else document.querySelector<HTMLInputElement>('.is-error input')?.focus()
    return false
  }
  emit('save', { ...data })
  discard()
  return true
}
async function close() {
  if (!dirty.value) return discard()
  try {
    await ElMessageBox.confirm(
      '保存后仅在当前模拟空间可见。关闭提示可继续编辑。',
      '保留本次输入？',
      { confirmButtonText: '保存', cancelButtonText: '放弃', distinguishCancelAndClose: true },
    )
    await save()
  } catch (action) {
    if (action === 'cancel') discard()
  }
}
defineExpose({ dirty, save, discard, show: () => (visible.value = true) })
</script>
<template>
  <ElDialog
    v-model="visible"
    title="新增模拟记录"
    width="min(460px,94vw)"
    :before-close="close"
    :close-on-click-modal="false"
    @opened="title?.focus()"
  >
    <ElForm ref="form" :model="data" label-position="top" @submit.prevent="save">
      <ElFormItem
        prop="title"
        label="标题"
        :rules="[{ required: true, whitespace: true, message: '请输入标题' }]"
        ><ElInput ref="title" v-model="data.title" maxlength="50" placeholder="请输入标题"
      /></ElFormItem>
      <ElFormItem
        prop="date"
        label="计划日期"
        :rules="[{ required: true, message: '请选择计划日期' }]"
        ><ElDatePicker
          v-model="data.date"
          format="YYYY 年 MM 月 DD 日"
          value-format="YYYY-MM-DD"
          placeholder="选择日期"
      /></ElFormItem>
    </ElForm>
    <template #footer
      ><ElButton @click="close">取消</ElButton
      ><ElButton type="primary" @click="save">保存</ElButton></template
    >
  </ElDialog>
</template>
