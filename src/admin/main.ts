import { createApp, watchEffect } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { useTheme } from '@/composables/useTheme'
import '@/styles/main.css'
import AdminApp from './AdminApp.vue'

const { theme } = useTheme()
watchEffect(() => {
  document.documentElement.classList.toggle('dark', theme.value === 'dark')
})

createApp(AdminApp).use(ElementPlus).mount('#admin-app')
