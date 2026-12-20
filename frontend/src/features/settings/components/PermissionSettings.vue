<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { Plus, ShieldCheck } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import SettingItemsTable from './SettingItemsTable.vue'
import ConfigCreateDialog from './ConfigCreateDialog.vue'
import ConfigHistorySheet from './ConfigHistorySheet.vue'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { SettingItem } from '@/types/workspace'

const store = useWorkspaceData()
const items = computed(() => store.settings.filter((s) => s.section === 'permission'))
const roles = computed(() => items.value.filter((s) => s.kind === 'role'))
const sods = computed(() => items.value.filter((s) => s.kind === 'sod'))
const temps = computed(() => items.value.filter((s) => s.kind === 'temp'))
const selected = ref<SettingItem | null>(null)
const addOpen = ref(false)
const addTempOpen = ref(false)

// 权限预演
const previewUser = ref('u-lin')
const previewAction = ref('version.scope')
const actionOptions = [
  { value: 'version.scope', label: 'version.scope 正式范围维护' },
  { value: 'version.itsm', label: 'version.itsm 登记 ITSM 授权' },
  { value: 'req.review', label: 'req.review 需求评审/立项/计划批准' },
  { value: 'dev.fix', label: 'dev.fix 提交 Review 整改' },
  { value: 'review.verify', label: 'review.verify 独立复核/裁决' },
  { value: 'uat.confirm', label: 'uat.confirm UAT 业务确认' },
  { value: 'question.answer', label: 'question.answer 业务答复疑问' },
  { value: 'maintenance.execute', label: 'maintenance.execute 维护执行登记' },
  { value: 'settings.manage', label: 'settings.manage 系统设置管理' },
  { value: 'audit.view', label: 'audit.view 审计与授权更正' },
]
const previewUserObj = computed(() => store.users.find((u) => u.id === previewUser.value)!)
const previewAllowed = computed(() => store.canAs(previewUser.value, previewAction.value))
const actionLabel = computed(
  () => actionOptions.find((a) => a.value === previewAction.value)?.label ?? previewAction.value,
)

// 临时授权
const tempForm = reactive({ userId: 'u-tang', scope: '', actions: '', expires: '2026-12-31 18:00' })
function applyTemp() {
  if (!tempForm.scope.trim() || !tempForm.expires.trim()) {
    report({ ok: false, message: '临时授权必须填写范围与期限' })
    return
  }
  const res = store.saveSetting({
    section: 'permission',
    kind: 'temp',
    name: `临时授权：${store.userName(tempForm.userId)} ${tempForm.scope.slice(0, 12)}`,
    code: `TMP-2026-${String(Date.now()).slice(-3)}`,
    note: `临时授权（待审批发布）；到期 ${tempForm.expires}；不改变正式角色`,
    status: '待审核',
    data: {
      userId: tempForm.userId,
      userName: store.userName(tempForm.userId),
      scope: tempForm.scope.trim(),
      actions: tempForm.actions
        .split(/[,，]/)
        .map((s) => s.trim())
        .filter(Boolean),
      expires: tempForm.expires,
      approvedBy: '待审批',
    },
  })
  if (report(res)) {
    addTempOpen.value = false
    tempForm.scope = ''
    tempForm.actions = ''
  }
}
function revokeTemp(i: SettingItem) {
  report(
    store.updateSetting(
      i.id,
      {
        status: '停用',
        data: { revokedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') },
      },
      '撤销临时授权',
    ),
  )
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="grid gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="flex items-center gap-2 text-sm"
            ><ShieldCheck class="size-4" /> 权限预演</CardTitle
          ><CardDescription
            >按模拟人员当前角色、对象与条件解释有效授权；模拟角色切换与真实身份分离</CardDescription
          ></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div class="grid gap-2 sm:grid-cols-2">
            <Select v-model="previewUser"
              ><SelectTrigger><SelectValue /></SelectTrigger
              ><SelectContent
                ><SelectItem v-for="u in store.users" :key="u.id" :value="u.id"
                  >{{ u.name }} · {{ u.roleLabel }}</SelectItem
                ></SelectContent
              ></Select
            >
            <Select v-model="previewAction"
              ><SelectTrigger><SelectValue /></SelectTrigger
              ><SelectContent
                ><SelectItem v-for="a in actionOptions" :key="a.value" :value="a.value">{{
                  a.label
                }}</SelectItem></SelectContent
              ></Select
            >
          </div>
          <div class="rounded-md border p-3" :class="previewAllowed ? '' : 'border-destructive/40'">
            <div class="flex flex-wrap items-center gap-2">
              <Badge :variant="previewAllowed ? 'default' : 'destructive'">{{
                previewAllowed ? '允许（模拟）' : '拒绝（模拟）'
              }}</Badge><span class="font-medium"
                >{{ previewUserObj.name }} · {{ previewUserObj.roleLabel }}</span
              >
            </div>
            <div class="mt-2 text-xs text-muted-foreground">动作：{{ actionLabel }}</div>
            <div class="mt-1 text-xs">
              依据：角色 {{ previewUserObj.roleLabel }} 的功能动作集合 + 当前系统范围（{{
                previewUserObj.systems.map((s) => store.systemName(s)).join('、')
              }}）；{{
                previewAllowed
                  ? '满足模拟条件，可按源流程办理。'
                  : '当前角色不具备该动作资格，切换角色后重新预演；管理员不自动拥有业务角色。'
              }}
            </div>
          </div>
          <p class="text-xs text-muted-foreground">
            实际身份与授权不由空间选择决定；职责分离规则在办理时另行校验（整改人不可复核、申请人与复核人分离等）。
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader class="pb-3"
          ><CardTitle class="text-sm">职责分离（SoD）与角色授权范围</CardTitle
          ><CardDescription>功能、对象、范围、条件与字段独立配置</CardDescription></CardHeader
        >
        <CardContent class="flex flex-col gap-3 text-sm">
          <div v-for="s in sods" :key="s.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ s.name }}</span><Badge
                variant="outline"
                >{{ s.code }}</Badge
              ><Badge variant="secondary">{{ s.version }}</Badge>
            </div>
            <div class="mt-1">{{ s.data?.rule }}</div>
            <div class="mt-1 text-muted-foreground">适用对象：{{ s.data?.objects }}</div>
          </div>
          <div v-for="r in roles" :key="r.id" class="rounded-md border p-3 text-xs">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium text-foreground">{{ r.name }}</span><Badge
                variant="outline"
                >{{ r.version }}</Badge
              ><Badge variant="secondary">{{ r.status }}</Badge>
            </div>
            <div class="mt-1">
              授权对象/范围：{{ r.data?.scope }}；条件：{{ r.data?.condition }}；字段限制：{{
                r.data?.fieldMask
              }}
            </div>
            <div class="mt-1 flex flex-wrap gap-1">
              <Badge v-for="a in r.data?.actions ?? []" :key="a" variant="secondary">{{ a }}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">临时授权及审批代理（{{ temps.length }}）</CardTitle
        ><CardDescription
          >明确时限、来源与撤销；到期自动失效，不改变正式角色</CardDescription
        ></CardHeader
      >
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end gap-2">
          <Button
            size="sm"
            variant="outline"
            :disabled="!store.can('settings.manage')"
            @click="addTempOpen = true"
            ><Plus class="size-4" /> 创建临时授权</Button
          >
        </div>
        <div
          v-for="t in temps"
          :key="t.id"
          class="flex flex-wrap items-center gap-2 rounded-md border p-3 text-sm"
        >
          <span class="font-mono text-xs">{{ t.code }}</span><span class="font-medium">{{
            t.name
          }}</span>
          <span class="text-xs text-muted-foreground"
            >授权人 {{ t.data?.userName }} · 范围 {{ t.data?.scope }} · 到期
            {{ t.data?.expires }}</span
          >
          <Badge class="ml-auto" variant="outline">{{ t.status }}</Badge>
          <Button
            v-if="t.status === '启用'"
            size="sm"
            variant="outline"
            class="h-7 text-xs"
            :disabled="!store.can('settings.manage')"
            @click="revokeTemp(t)"
            >撤销</Button
          >
          <Button
            v-if="t.status === '待审核'"
            size="sm"
            class="h-7 text-xs"
            :disabled="!store.can('settings.manage')"
            @click="report(store.publishSetting(t.id))"
            >审批发布</Button
          >
        </div>
        <div v-if="!temps.length" class="text-xs text-muted-foreground">暂无临时授权</div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader class="pb-3"
        ><CardTitle class="text-sm">角色、职责分离与临时授权配置项</CardTitle
        ><CardDescription
          >角色授权与能力等级独立；授权变更记录历史，不覆盖原记录</CardDescription
        ></CardHeader
      >
      <CardContent class="flex flex-col gap-3">
        <div class="flex justify-end">
          <Button size="sm" :disabled="!store.can('settings.manage')" @click="addOpen = true"
            ><Plus class="size-4" /> 新增角色/规则</Button
          >
        </div>
        <SettingItemsTable :items="items" @select="(i) => (selected = i)" />
      </CardContent>
    </Card>

    <ConfigCreateDialog
      v-model:open="addOpen"
      section="permission"
      kind="role"
      title="新增角色/职责分离配置"
      :extra-fields="[
        { key: 'scope', label: '授权对象与范围' },
        { key: 'condition', label: '动态条件' },
        { key: 'actions', label: '功能动作（逗号分隔）' },
      ]"
    />
    <ConfigHistorySheet :item="selected" @close="selected = null" />

    <Dialog v-model:open="addTempOpen">
      <DialogContent class="flex max-h-[90vh] max-w-md flex-col overflow-hidden">
        <DialogHeader
          ><DialogTitle>创建临时授权（待审批）</DialogTitle
          ><DialogDescription
            >临时授权需审批发布，明确范围与到期时间；不改变正式角色。</DialogDescription
          ></DialogHeader
        >
        <ScrollArea class="min-h-0 flex-1 pr-2">
          <div class="grid gap-3 text-sm">
            <Select v-model="tempForm.userId"
              ><SelectTrigger><SelectValue /></SelectTrigger
              ><SelectContent
                ><SelectItem v-for="u in store.users" :key="u.id" :value="u.id"
                  >{{ u.name }} · {{ u.roleLabel }}</SelectItem
                ></SelectContent
              ></Select
            >
            <div class="grid gap-1.5">
              <Label>授权范围</Label
              ><Input v-model="tempForm.scope" placeholder="例如：应用系统 B 需求只读" />
            </div>
            <div class="grid gap-1.5">
              <Label>允许动作（逗号分隔）</Label
              ><Input v-model="tempForm.actions" placeholder="查看需求" />
            </div>
            <div class="grid gap-1.5">
              <Label>到期时间</Label><Input v-model="tempForm.expires" />
            </div>
            <div class="rounded-md border border-dashed p-2 text-xs text-muted-foreground">
              代理审批需单独记录授权人与期限；临时授权到期自动失效。
            </div>
          </div>
        </ScrollArea>
        <DialogFooter
          ><Button variant="outline" @click="addTempOpen = false">取消</Button
          ><Button :disabled="!store.can('settings.manage')" @click="applyTemp"
            >提交审批</Button
          ></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
