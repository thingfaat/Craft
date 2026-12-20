import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    searchOpen: false,
    todoOpen: false,
    approvalsOpen: false,
    notificationsOpen: false,
    aiOpen: false,
    theme: (localStorage.getItem('craft-proto-theme') as 'light' | 'dark') || 'light',
  }),
  actions: {
    openSearch() {
      this.searchOpen = true
    },
    initTheme() {
      document.documentElement.classList.toggle('dark', this.theme === 'dark')
      localStorage.setItem('craft-proto-theme', this.theme)
    },
    setTheme(theme: 'light' | 'dark') {
      this.theme = theme
      this.initTheme()
    },
    toggleTheme() {
      this.setTheme(this.theme === 'dark' ? 'light' : 'dark')
    },
  },
})
