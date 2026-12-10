import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useUiStore } from '@/store'
import { syncNativeStatusBar } from '@/lib/native'

const THEME_COLOR = { light: '#f2f4f1', dark: '#08110d' }
const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
const systemDark = ref(media ? media.matches : false)
media?.addEventListener?.('change', (event) => { systemDark.value = event.matches })

let applied = false

export function useTheme() {
  const ui = useUiStore()
  const { themeMode: mode } = storeToRefs(ui)
  const isDark = computed(() => mode.value === 'dark' || (mode.value === 'system' && systemDark.value))

  if (!applied) {
    applied = true
    watch(isDark, (dark) => {
      const root = document.documentElement
      root.classList.toggle('dark', dark)
      root.dataset.theme = dark ? 'dark' : 'light'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? THEME_COLOR.dark : THEME_COLOR.light)
      syncNativeStatusBar(dark)
    }, { immediate: true })
  }

  const toggle = () => ui.setThemeMode(isDark.value ? 'light' : 'dark')

  return { mode, isDark, setMode: ui.setThemeMode, toggle }
}
