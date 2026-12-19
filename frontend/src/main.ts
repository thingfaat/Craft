import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import AppRoot from './app/AppRoot.vue'
import './styles/main.css'
import { router } from './app/router'
import { queries } from './app/query'

createApp(AppRoot)
  .use(createPinia())
  .use(router)
  .use(VueQueryPlugin, { queryClient: queries })
  .mount('#app')
