import '@fontsource-variable/geist'
import './style.css'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { useCraftStore } from './stores/craft'
import { useUiStore } from './stores/ui'

const app = createApp(App)
const pinia = createPinia()
app.use(pinia)
app.use(router)

const store = useCraftStore(pinia)
store.recomputeGates()
store.$subscribe(
  (_mutation, state) => {
    localStorage.setItem('craft-ui-prototype-v1', JSON.stringify(state))
  },
  { detached: true },
)

const ui = useUiStore(pinia)
ui.initTheme()

app.mount('#app')
