import { createRouter, createWebHistory } from 'vue-router'
import { consumeBypass, hasUnsaved, openGuardPrompt } from '@/composables/unsavedGuard'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'overview', component: () => import('@/pages/OverviewPage.vue') },
    { path: '/requirements', name: 'requirements', component: () => import('@/pages/RequirementsPage.vue') },
    { path: '/requirements/:id', name: 'requirement-detail', component: () => import('@/pages/RequirementDetailPage.vue') },
    { path: '/versions', name: 'versions', component: () => import('@/pages/VersionsPage.vue') },
    { path: '/versions/:id', name: 'version-detail', component: () => import('@/pages/VersionDetailPage.vue') },
    { path: '/calendar', name: 'calendar', component: () => import('@/pages/CalendarPage.vue') },
    { path: '/team', name: 'team', component: () => import('@/pages/TeamPage.vue') },
    { path: '/planning', name: 'planning', component: () => import('@/pages/PlanningPage.vue') },
    { path: '/resources', name: 'resources', component: () => import('@/pages/ResourcesPage.vue') },
    { path: '/quality', name: 'quality', component: () => import('@/pages/QualityPage.vue') },
    { path: '/code-review', name: 'code-review', component: () => import('@/pages/CodeReviewPage.vue') },
    { path: '/production/incidents', name: 'incidents', component: () => import('@/pages/IncidentsPage.vue') },
    { path: '/production/problems', name: 'problems', component: () => import('@/pages/ProblemsPage.vue') },
    { path: '/production/maintenance', name: 'maintenance', component: () => import('@/pages/MaintenancePage.vue') },
    { path: '/production/retro', name: 'retro', component: () => import('@/pages/RetroPage.vue') },
    { path: '/analytics', name: 'analytics', component: () => import('@/pages/AnalyticsPage.vue') },
    { path: '/reports', name: 'reports', component: () => import('@/pages/ReportsPage.vue') },
    { path: '/settings/:section?', name: 'settings', component: () => import('@/pages/SettingsPage.vue') },
    { path: '/collaboration/:tab?', name: 'collaboration', component: () => import('@/pages/CollaborationPage.vue') },
    { path: '/production', redirect: '/production/incidents' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to, from) => {
  if (to.fullPath === from.fullPath) return true
  if (consumeBypass()) return true
  if (hasUnsaved()) {
    openGuardPrompt({ to: to.fullPath })
    return false
  }
  return true
})

export default router
