import { isNative } from '@/lib/native/nativeShell'
import { storageGet } from '@/lib/storage'
export const STORE_PREVIEW_KEY = 'cf:store-preview'
export const isStoreApp = () => isNative() || import.meta.env.VITE_STORE_BUILD === 'true' || (import.meta.env.DEV && storageGet(STORE_PREVIEW_KEY) === '1')
/** Registro de cuentas nuevas: solo en la web. En la app de las tiendas solo se inicia sesión. */
export const allowsBusinessSignup = () => !isStoreApp()
/** Cobros del software: solo en la web, nunca dentro de la app de las tiendas. */
export const showsSoftwareBilling = () => !isStoreApp()
