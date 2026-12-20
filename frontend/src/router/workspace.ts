import type { Router } from 'vue-router'
import { consumeBypass, hasUnsaved, openGuardPrompt } from '@/composables/unsavedGuard'
import { menus } from './verificationMenus'
import { spaceById } from '@/stores/workspace'

export function registerWorkspace(router: Router) {
  router.addRoute({
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    children: [
      {
        path: '',
        name: 'overview',
        component: () => import('@/features/dashboard/pages/OverviewPage.vue'),
      },
      {
        path: '/requirements',
        name: 'requirements',
        component: () => import('@/features/requirement/pages/RequirementsPage.vue'),
      },
      {
        path: '/requirements/:id',
        name: 'requirement-detail',
        component: () => import('@/features/requirement/pages/RequirementDetailPage.vue'),
      },
      {
        path: '/versions',
        name: 'versions',
        component: () => import('@/features/release/pages/VersionsPage.vue'),
      },
      {
        path: '/versions/:id',
        name: 'version-detail',
        component: () => import('@/features/release/pages/VersionDetailPage.vue'),
      },
      {
        path: '/calendar',
        name: 'calendar',
        component: () => import('@/features/release/pages/CalendarPage.vue'),
      },
      {
        path: '/team',
        name: 'team',
        component: () => import('@/features/team/pages/TeamPage.vue'),
      },
      {
        path: '/planning',
        name: 'planning',
        component: () => import('@/features/planning/pages/PlanningPage.vue'),
      },
      {
        path: '/resources',
        name: 'resources',
        component: () => import('@/features/resource/pages/ResourcesPage.vue'),
      },
      {
        path: '/quality',
        name: 'quality',
        component: () => import('@/features/quality/pages/QualityPage.vue'),
      },
      {
        path: '/code-review',
        name: 'code-review',
        component: () => import('@/features/code-review/pages/CodeReviewPage.vue'),
      },
      {
        path: '/production/incidents',
        name: 'incidents',
        component: () => import('@/features/production/pages/IncidentsPage.vue'),
      },
      {
        path: '/production/problems',
        name: 'problems',
        component: () => import('@/features/production/pages/ProblemsPage.vue'),
      },
      {
        path: '/production/maintenance',
        name: 'maintenance',
        component: () => import('@/features/production/pages/MaintenancePage.vue'),
      },
      {
        path: '/production/retro',
        name: 'retro',
        component: () => import('@/features/production/pages/RetroPage.vue'),
      },
      {
        path: '/analytics',
        name: 'analytics',
        component: () => import('@/features/analytics/pages/AnalyticsPage.vue'),
      },
      {
        path: '/reports',
        name: 'reports',
        component: () => import('@/features/report/pages/ReportsPage.vue'),
      },
      {
        path: '/settings/:section?',
        name: 'settings',
        component: () => import('@/features/settings/pages/SettingsPage.vue'),
      },
      {
        path: '/collaboration/:tab?',
        name: 'collaboration',
        component: () => import('@/features/collaboration/pages/CollaborationPage.vue'),
      },
      { path: '/production', redirect: '/production/incidents' },
    ],
  })
  router.addRoute({
    path: '/verification',
    redirect: '/w/personal/m/M01',
    component: () => import('@/layouts/VerificationLayout.vue'),
    children: menus.map((menu) => ({
      path: menu.path,
      name: 'menu.' + menu.id,
      meta: { menu: menu.id },
      component: () => import('@/layouts/WorkspaceShell.vue'),
    })),
  })
  router.beforeEach((to, from) => {
    if (to.fullPath !== from.fullPath && !consumeBypass() && hasUnsaved()) {
      openGuardPrompt({ to: to.fullPath })
      return false
    }

    if (!to.meta.menu) return true
    const setting = String(to.meta.menu).startsWith('M10')
    if ((!setting && !spaceById(String(to.params.spaceKey))) || to.params.spaceKey === 'settings')
      return '/'
    if (to.hash || Object.keys(to.query).length) return to.path
  })
}
