<script setup lang="ts">
import { ElButton } from 'element-plus'
import { useQuery } from '@tanstack/vue-query'
import { checkHealth } from '../../services/health'

const { data, isFetching, isError, refetch } = useQuery({
  queryKey: ['health'],
  queryFn: () => checkHealth(),
  retry: false,
})
</script>

<template>
  <main class="mx-auto max-w-3xl px-6 py-16">
    <header class="flex items-center justify-between border-b border-slate-200 pb-5">
      <strong class="text-2xl tracking-tight">Craft</strong>
      <span class="font-mono text-sm text-slate-600">WP-00 / LOCAL</span>
    </header>
    <h1 class="mt-16 text-3xl font-semibold">工程连接检查</h1>
    <p class="mt-3 text-slate-600">检查后端与 PostgreSQL 的连接状态。</p>
    <section class="mt-8 flex items-center justify-between gap-4 rounded-xl bg-white p-6 shadow-sm">
      <p role="status" class="flex items-center gap-3">
        <span
          class="size-3 rounded-full"
          :class="
            isFetching
              ? 'bg-slate-400'
              : data && !isError
                ? 'bg-[var(--success)]'
                : 'bg-[var(--warning)]'
          "
        />
        {{
          isFetching ? '正在检查' : data && !isError ? '服务已就绪' : '服务未就绪，请检查本地后端'
        }}
      </p>
      <ElButton type="primary" :loading="isFetching" @click="refetch()">重新检查</ElButton>
    </section>
  </main>
</template>
