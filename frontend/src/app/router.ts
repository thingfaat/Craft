import { createRouter, createWebHistory } from 'vue-router'
import { menus } from '../shared/menus'
import { spaceById } from '../stores/workspace'
export const preview = import.meta.env.DEV || import.meta.env.MODE === 'verification'
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/health',
      name: 'health',
      component: () => import('../features/system/StatusPage.vue'),
    },
    { path: '/', redirect: preview ? '/w/personal/m/M01' : '/health' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
if (preview) {
  for (const menu of menus) {
    router.addRoute({
      path: menu.path,
      name: 'menu.' + menu.id,
      meta: { menu: menu.id },
      component: () => import('../layouts/WorkspaceShell.vue'),
    })
  }
  router.beforeEach((to) => {
    if (!to.meta.menu) return true
    const setting = String(to.meta.menu).startsWith('M10')
    if ((!setting && !spaceById(String(to.params.spaceKey))) || to.params.spaceKey === 'settings')
      return '/'
    if (to.hash || Object.keys(to.query).length) return to.path
  })
}
