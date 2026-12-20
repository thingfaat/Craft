import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'
import { queries } from './app/query'
import { router } from './router'
import './styles/main.css'

async function start() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia).use(VueQueryPlugin, { queryClient: queries })
  if (import.meta.env.DEV || import.meta.env.MODE === 'verification') {
    const [{ installWorkspace }, { registerWorkspace }] = await Promise.all([
      import('./mocks/install'),
      import('./router/workspace'),
    ])
    registerWorkspace(router)
    installWorkspace(app, pinia)
  }
  app.use(router).mount('#app')
}
void start()
