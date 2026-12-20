<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Check, Sparkles } from '@lucide/vue'
import PageHeader from '@/components/shared/PageHeader.vue'
import StatusBadge from '@/components/shared/StatusBadge.vue'
import AiWorkbench from '@/features/ai/components/AiWorkbench.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { useWorkspaceData } from '@/composables/useWorkspaceData'
import { report } from '@/utils/feedback'
import type { AiType } from '@/types/workspace'

const router = useRouter()
const store = useWorkspaceData()
const quick: { type: AiType; label: string }[] = [{ type: 'retro', label: '生成复盘行动候选' }]
function submitOrPublish(retroId: string, actionId: string) {
  report(store.publishRetroAction(retroId, actionId))
}
const edits = reactive<Record<string, { gaps: string; effect: string }>>({})
function editOf(id: string, gaps: string[], effect: string) {
  if (!edits[id]) edits[id] = { gaps: gaps.join('\n'), effect }
  return edits[id]
}
function saveRetro(id: string, gaps: string[], effect: string) {
  const e = editOf(id, gaps, effect)
  report(store.updateRetro(id, e.gaps, e.effect))
}
function setEditField(
  id: string,
  gaps: string[],
  effect: string,
  key: 'gaps' | 'effect',
  value: unknown,
) {
  editOf(id, gaps, effect)[key] = String(value)
}
</script>

<template>
  <div>
    <PageHeader
      title="复盘与改进"
      description="关联事件/问题/版本、确认根因、研发过程缺口、行动与验收、复发效果；候选规则经审核发布前不产生强制约束。"
    >
      <template #actions
        ><Button variant="outline" size="sm" @click="router.push('/production/incidents')"
          >生产事件</Button
        ><Button variant="outline" size="sm" @click="router.push('/production/problems')"
          >生产问题</Button
        ></template
      >
    </PageHeader>
    <div class="flex flex-col gap-4 p-4 lg:p-6">
      <div
        v-for="r in store.retros"
        :key="r.id"
        class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]"
      >
        <div class="flex flex-col gap-4">
          <Card>
            <CardHeader class="pb-3">
              <div class="flex flex-wrap items-center gap-2">
                <CardTitle class="text-base">{{ r.id }} · {{ r.title }}</CardTitle
                ><StatusBadge :status="r.status === '草稿' ? '草稿' : '已审核'" />
              </div>
              <CardDescription
                >关联事件 {{ r.incidentIds.join('、') }} · 关联问题 {{ r.problemIds.join('、') }} ·
                复发/效果：{{ r.effect }}</CardDescription
              >
            </CardHeader>
            <CardContent class="flex flex-col gap-4 text-sm">
              <div class="rounded-md border p-3">
                <div class="text-xs text-muted-foreground">确认根因</div>
                {{ r.confirmedRootCause }}
                <div class="mt-1 text-xs text-destructive">
                  根因尚未最终确认前，行动项保持草稿并标注缺证，不自动固化为强制规则。
                </div>
              </div>
              <div class="rounded-md border p-3">
                <div class="mb-2 font-medium">研发过程缺口与效果跟踪（可编辑）</div>
                <div class="grid gap-2 md:grid-cols-2">
                  <Textarea
                    :model-value="editOf(r.id, r.processGaps, r.effect).gaps"
                    rows="3"
                    class="text-xs"
                    @update:model-value="
                      (v) => setEditField(r.id, r.processGaps, r.effect, 'gaps', v)
                    "
                  />
                  <Textarea
                    :model-value="editOf(r.id, r.processGaps, r.effect).effect"
                    rows="3"
                    class="text-xs"
                    placeholder="复发与效果跟踪"
                    @update:model-value="
                      (v) => setEditField(r.id, r.processGaps, r.effect, 'effect', v)
                    "
                  />
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  class="mt-2"
                  :disabled="!store.can('retro.review') && !store.can('retro.publish')"
                  @click="saveRetro(r.id, r.processGaps, r.effect)"
                  >保存复盘记录</Button
                >
              </div>
              <div>
                <div class="mb-2 font-medium">行动事项与候选（{{ r.actions.length }}）</div>
                <div class="rounded-md border">
                  <Table>
                    <TableHeader
                      ><TableRow
                        ><TableHead>编号</TableHead><TableHead>类别</TableHead
                        ><TableHead>候选行动</TableHead><TableHead>责任 / 期限</TableHead
                        ><TableHead>状态</TableHead
                        ><TableHead class="text-right">办理</TableHead></TableRow
                      ></TableHeader
                    >
                    <TableBody>
                      <TableRow v-for="a in r.actions" :key="a.id">
                        <TableCell class="font-mono text-xs">{{ a.id }}</TableCell>
                        <TableCell
                          ><Badge variant="outline">{{ a.category }}</Badge></TableCell
                        >
                        <TableCell class="text-sm">{{ a.title }}</TableCell>
                        <TableCell class="text-xs"
                          >{{ store.userName(a.ownerId) }}<br />{{ a.due }}</TableCell
                        >
                        <TableCell
                          ><StatusBadge
                            :status="
                              a.status === '草稿'
                                ? '草稿'
                                : a.status === '待审核'
                                  ? '待审核'
                                  : '已发布'
                            "
                        /></TableCell>
                        <TableCell class="text-right">
                          <Button
                            v-if="a.status === '草稿'"
                            size="sm"
                            variant="outline"
                            :disabled="!store.can('retro.publish') && !store.can('retro.review')"
                            @click="submitOrPublish(r.id, a.id)"
                            >提交审核</Button
                          >
                          <Button
                            v-else-if="a.status === '待审核'"
                            size="sm"
                            :disabled="!store.can('retro.publish') && !store.can('retro.review')"
                            @click="submitOrPublish(r.id, a.id)"
                            ><Check class="size-4" /> 审核发布</Button
                          >
                          <span v-else class="text-xs text-muted-foreground">已发布至源配置</span>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                <p class="mt-2 text-xs text-muted-foreground">
                  「Review规则」发布后进入代码审查专业规则（已发布）；「检查规则」发布后进入质量规则配置（启用）；「测试用例」发布后进入测试候选库（候选不算通过）；「知识」发布后进入
                  AI
                  与知识配置工程知识；「培养」发布后同步到成员培养目标。发布后仍继续跟踪复发与效果。审核发布需质量负责人（许工）或管理员（方舟），批准前仅作为建议。
                </p>
              </div>
              <div class="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  @click="router.push('/code-review?section=rules')"
                  >查看专业规则</Button
                >
                <Button size="sm" variant="outline" @click="router.push('/settings/quality-rules')"
                  >查看质量规则配置</Button
                >
                <Button
                  size="sm"
                  variant="outline"
                  @click="router.push('/production/problems?focus=PRB-001')"
                  >前往根因工作区</Button
                >
              </div>
            </CardContent>
          </Card>
        </div>
        <aside class="flex flex-col gap-4">
          <Card>
            <CardHeader class="pb-3"
              ><CardTitle class="flex items-center gap-2 text-sm"
                ><Sparkles class="size-4" /> AI 复盘行动候选</CardTitle
              ><CardDescription>采纳后仅进入行动草稿；发布仍走审核。</CardDescription></CardHeader
            >
            <CardContent
              ><AiWorkbench target-type="production" target-id="PRB-001" :quick-types="quick"
            /></CardContent>
          </Card>
        </aside>
      </div>
    </div>
  </div>
</template>
