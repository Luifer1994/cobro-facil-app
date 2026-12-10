import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { VueQueryPlugin } from '@tanstack/vue-query'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import '@fontsource-variable/inter'
import 'primeicons/primeicons.css'
import '@/assets/styles/main.css'
import App from '@/App.vue'
import { router } from '@/router'
import { vueQueryConfig } from '@/config/query'
import { appPreset } from '@/config/theme'
import { PermissionPlugin } from '@/plugins/permissions'
import { useTheme } from '@/composables/ui'
import { hideNativeSplash, hideSplash, initNativeShell } from '@/lib/native'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

const app = createApp(App)
app.use(pinia)
app.use(router)
app.use(VueQueryPlugin, vueQueryConfig)
app.use(PrimeVue, { theme: { preset: appPreset, options: { darkModeSelector: '.dark', cssLayer: false } } })
app.use(ToastService)
app.use(PermissionPlugin)
useTheme()
hideNativeSplash()
app.mount('#app')
initNativeShell(router)
router.isReady().then(() => hideSplash())
