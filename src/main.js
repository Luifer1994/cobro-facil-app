import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { VueQueryPlugin } from '@tanstack/vue-query'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import Tooltip from 'primevue/tooltip'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/sora'
import '@/assets/styles/main.css'
// Los módulos que funcionan sin señal, antes de abrir la base del celular.
import '@/config/offline'
import App from '@/App.vue'
import { router } from '@/router'
import { vueQueryConfig } from '@/config/query'
import { cobroFacilPreset, primeLocale } from '@/config/theme'
import { PermissionPlugin } from '@/plugins/permissions'
import { useTheme } from '@/composables/ui'
import { hideNativeSplash, hideSplash, initNativeShell } from '@/lib/native'

hideNativeSplash()

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

const app = createApp(App)
app.use(pinia)
app.use(router)
app.use(VueQueryPlugin, vueQueryConfig)
app.use(PrimeVue, {
  theme: {
    preset: cobroFacilPreset,
    options: { darkModeSelector: '.dark', cssLayer: { name: 'primevue', order: 'theme, base, primevue' } },
  },
  locale: primeLocale,
})
app.use(ToastService)
app.use(ConfirmationService)
app.directive('tooltip', Tooltip)
app.use(PermissionPlugin)
useTheme()
app.mount('#app')
initNativeShell(router)
router.isReady().then(() => hideSplash())
