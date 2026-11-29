import '@fontsource-variable/jetbrains-mono'
import 'lenis/dist/lenis.css'
import { createApp, watchEffect } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import { useTheme } from './composables/useTheme'
import { reveal } from './directives/reveal'
import './styles/main.css'

const { theme } = useTheme()
// Element Plus 通过 html.dark 切换深色主题，与站点 data-theme 保持同步
watchEffect(() => {
  document.documentElement.classList.toggle('dark', theme.value === 'dark')
})

createApp(App).directive('reveal', reveal).use(ElementPlus).mount('#app')
