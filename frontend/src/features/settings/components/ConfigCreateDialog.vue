<script setup lang="ts">
import { reactive, watch } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'

interface ExtraField {
  key: string
  label: string
  placeholder?: string
  type?: 'text' | 'textarea'
}
const props = withDefaults(
  defineProps<{
    open: boolean
    section: string
    kind: string
    title: string
    description?: string
    extraFields?: ExtraField[]
    codePlaceholder?: string
  }>(),
  {
    description: '新配置保存为草稿，需校验与审核发布后生效（模拟）。',
    extraFields: () => [],
    codePlaceholder: '唯一编码',
  },
)
const emit = defineEmits<{ (e: 'update:open', v: boolean): void; (e: 'created'): void }>()
const store = useWorkspaceData()
const form = reactive<{ name: string; code: string; note: string; extra: Record<string, string> }>({
  name: '',
  code: '',
  note: '',
  extra: {},
})
watch(
  () => props.open,
  (o) => {
    if (o) {
      form.name = ''
      form.code = ''
      form.note = ''
      form.extra = {}
      for (const f of props.extraFields) form.extra[f.key] = ''
    }
  },
)
function submit() {
  const data: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(form.extra)) {
    if (v.trim()) data[k] = f2arr(k, v.trim())
  }
  const res = store.saveSetting({
    section: props.section,
    kind: props.kind,
    name: form.name,
    code: form.code,
    note: form.note,
    status: '草稿',
    data: Object.keys(data).length ? data : undefined,
  })
  if (report(res)) {
    emit('update:open', false)
    emit('created')
  }
}
function f2arr(key: string, value: string) {
  if (['items', 'actions', 'checks', 'nodes', 'samples', 'modules', 'components'].includes(key))
    return value
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
  return value
}
</script>

<template>
  <Dialog :open="props.open" @update:open="(v) => emit('update:open', v)">
    <DialogContent class="flex max-h-[90vh] max-w-lg flex-col overflow-hidden">
      <DialogHeader
        ><DialogTitle>{{ props.title }}</DialogTitle
        ><DialogDescription>{{ props.description }}</DialogDescription></DialogHeader
      >
      <ScrollArea class="min-h-0 flex-1 pr-2">
        <div class="grid gap-3">
          <div class="grid gap-1.5">
            <Label>名称</Label><Input v-model="form.name" placeholder="配置项名称" />
          </div>
          <div class="grid gap-1.5">
            <Label>编码</Label><Input v-model="form.code" :placeholder="props.codePlaceholder" />
          </div>
          <div class="grid gap-1.5">
            <Label>说明</Label
            ><Textarea v-model="form.note" rows="2" placeholder="适用范围、口径或说明（合成）" />
          </div>
          <div v-for="f in props.extraFields" :key="f.key" class="grid gap-1.5">
            <Label>{{ f.label }}</Label>
            <Textarea
              v-if="f.type === 'textarea'"
              v-model="form.extra[f.key]"
              rows="2"
              :placeholder="f.placeholder"
            />
            <Input v-else v-model="form.extra[f.key]" :placeholder="f.placeholder" />
          </div>
        </div>
      </ScrollArea>
      <DialogFooter
        ><Button variant="outline" @click="emit('update:open', false)">取消</Button
        ><Button :disabled="!store.can('settings.manage')" @click="submit"
          >保存草稿</Button
        ></DialogFooter
      >
    </DialogContent>
  </Dialog>
</template>
