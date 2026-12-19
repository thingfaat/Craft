<script setup lang="ts">
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
defineProps<{ items: readonly string[] }>()
</script>
<template>
  <Breadcrumb class="page-breadcrumb">
    <BreadcrumbList>
      <template v-for="(item, index) in items" :key="`${index}-${item}`">
        <BreadcrumbSeparator v-if="index > 0" />
        <BreadcrumbItem>
          <BreadcrumbPage v-if="index === items.length - 1">{{ item }}</BreadcrumbPage>
          <span v-else>{{ item }}</span>
        </BreadcrumbItem>
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>
