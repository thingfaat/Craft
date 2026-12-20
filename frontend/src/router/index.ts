import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/health',
      name: 'health',
      component: () => import('@/features/system/StatusPage.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: import.meta.env.DEV || import.meta.env.MODE === 'verification' ? '/' : '/health',
    },
  ],
})
