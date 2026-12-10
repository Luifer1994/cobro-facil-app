import { computed, ref, watch } from 'vue'
import { storageGet, storageSet } from '@/lib/storage'
import { syncNativeStatusBar } from '@/lib/native'

const STORAGE_KEY = 'cf:theme'
const MODES = ['light', 'dark', 'system']
const THEME_COLOR = { light: '#f6f7f9', dark: '#0b1012' }
const saved = storageGet(STORAGE_KEY)
const mode = ref(MODES.includes(saved) ? saved : 'system')
const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null
const systemDark = ref(media ? media.matches : false)
if (media) media.addEventListener?.('change', (event) => { systemDark.value = event.matches })

const isDarkTheme = computed(() => mode.value === 'dark' || (mode.value === 'system' && systemDark.value))

function apply(dark) {
  const root = document.documentElement
  root.classList.toggle('dark', dark)
  root.classList.toggle('light', !dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? THEME_COLOR.dark : THEME_COLOR.light)
  syncNativeStatusBar(dark)
}

watch(isDarkTheme, apply, { immediate: true })

function setMode(next) {
  if (!MODES.includes(next)) return
  mode.value = next
  storageSet(STORAGE_KEY, next)
}

function toggleTheme() {
  setMode(isDarkTheme.value ? 'light' : 'dark')
}

export function useTheme() {
  const themeIcon = computed(() => (isDarkTheme.value ? 'pi pi-sun' : 'pi pi-moon'))
  const themeLabel = computed(() => (isDarkTheme.value ? 'Tema claro' : 'Tema oscuro'))
  return { mode, isDarkTheme, themeIcon, themeLabel, setMode, toggleTheme, modes: MODES }
}
