import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import './styles/main.css'
import StatusPage from './app/StatusPage.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/', component: StatusPage }],
})

createApp(RouterView).use(createPinia()).use(router).use(VueQueryPlugin).mount('#app')
