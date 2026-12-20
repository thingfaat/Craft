<script setup lang="ts">
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'

const props = defineProps<{ status: string }>()

const tone = computed(() => {
  const s = props.status
  if (
    [
      '通过',
      '已完成',
      '已批准',
      '启用',
      '已发布',
      '已恢复',
      '已关闭',
      '已验证',
      '已交付',
      '已授权',
      '已确认',
      '已审核',
      '全部成功',
      '执行成功',
      '已采纳',
      'adopted',
      '成功',
      '已更正',
      '已归档',
      '已覆盖',
      '已验收',
    ].includes(s)
  )
    return 'success'
  if (
    [
      '阻断',
      '已阻断',
      '失败',
      '执行失败',
      '回退失败',
      '已拒绝',
      '拒绝',
      '已失效',
      '失效',
      '已退回',
      '高',
      '严重',
      '待授权',
      '需重定版',
    ].includes(s)
  )
    return 'danger'
  if (
    [
      '待检查',
      '待复核',
      '待确认',
      '待确认恢复',
      '待审核',
      '待审批',
      '待正式批准',
      '待授权',
      '待验证',
      '待投产',
      '待办',
      '草稿',
      '未就绪',
      '计划中',
      '部分交付',
      '进行中',
      '部分成功',
      '部分覆盖',
      '调查中',
      '待执行',
      '待受理',
      '已登记',
      '响应中',
      '阻塞',
      '待答复',
      '候选验证',
      '待恢复',
      '已回退',
      '假设待确认',
      '延迟验证',
    ].includes(s)
  )
    return 'warning'
  if (['合法不适用'].includes(s)) return 'secondary'
  if (['中', '待处理', '待办理'].includes(s)) return 'info'
  return 'secondary'
})
</script>

<template>
  <Badge
    :variant="tone === 'success' ? 'default' : tone === 'danger' ? 'destructive' : 'secondary'"
    :class="
      tone === 'success'
        ? 'bg-primary text-primary-foreground'
        : tone === 'warning'
          ? 'bg-muted text-foreground border-border'
          : ''
    "
  >
    {{ status }}
  </Badge>
</template>
