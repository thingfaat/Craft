<script setup lang="ts">
import { ArrowUpRight, UsersRound } from '@lucide/vue'
import { team } from '../fixtures'
defineEmits<{ navigate: [] }>()
</script>

<template>
  <article class="surface team-card">
    <header class="panel-heading">
      <div>
        <h2>协作团队</h2>
        <p>当前空间的示例成员</p>
      </div>
      <UsersRound :size="20" class="muted-icon" />
    </header>
    <div class="team-members">
      <div v-for="member in team" :key="member.name" class="team-member">
        <span class="member-avatar" :style="{ background: member.color }">{{
          member.initials
        }}</span>
        <div class="team-name">
          <strong>{{ member.name }}</strong><span>{{ member.role }}</span>
        </div>
        <span class="team-count">{{ member.count }} 项</span>
      </div>
    </div>
    <button class="secondary-button full-width" type="button" @click="$emit('navigate')">
      查看团队 <ArrowUpRight :size="15" />
    </button>
  </article>
</template>
