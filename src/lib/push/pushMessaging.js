import { Capacitor } from '@capacitor/core'
import { FirebaseMessaging } from '@capacitor-firebase/messaging'
import { inPermissionTurn } from '@/lib/native'

/**
 * Notificaciones nativas (push) con Firebase Cloud Messaging. Todo lo de push pasa por aquí: el resto de la app no conoce
 * el plugin. Solo en el celular y en las plataformas de `VITE_PUSH_PLATFORMS` (p. ej. «android,ios»): una plataforma entra
 * cuando su build ya trae la configuración de Firebase (en iOS además la llave de APNs). Sin eso queda apagado.
 */
const enabledPlatforms = String(import.meta.env.VITE_PUSH_PLATFORMS ?? '')
  .split(',')
  .map((platform) => platform.trim())
  .filter(Boolean)

// El JS nuevo llega por Live Update también a builds viejas sin el plugin: ahí queda apagado.
export const isPushAvailable =
  Capacitor.isNativePlatform() &&
  enabledPlatforms.includes(Capacitor.getPlatform()) &&
  Capacitor.isPluginAvailable('FirebaseMessaging')

export const pushPlatform = () => Capacitor.getPlatform()

let registeredToken = null

/** El token que este celular dejó registrado en el API (para olvidarlo al cerrar sesión). */
export const rememberPushToken = (token) => { registeredToken = token || null }
export const takePushToken = () => {
  const token = registeredToken
  registeredToken = null
  return token
}

/** El cuadro del sistema. iOS lo muestra una sola vez: después solo se cambia en Ajustes. */
export async function askPushPermission() {
  if (!isPushAvailable) return 'denied'
  const { receive } = await inPermissionTurn(() => FirebaseMessaging.requestPermissions())
  return receive === 'granted' ? 'granted' : 'denied'
}

export async function readPushToken() {
  const { token } = await FirebaseMessaging.getToken()
  return token || null
}

export const forgetPushToken = () => (isPushAvailable ? FirebaseMessaging.deleteToken() : Promise.resolve())

/** El token cambia de vez en cuando (Firebase lo rota): hay que volver a registrarlo. */
export const onPushToken = (callback) =>
  FirebaseMessaging.addListener('tokenReceived', (event) => callback(event.token))

/** Llegó con la app abierta. iOS la muestra igual (presentationOptions); Android no: la app avisa. */
export const onPushReceived = (callback) =>
  FirebaseMessaging.addListener('notificationReceived', (event) => callback(event.notification ?? {}))

/** La persona tocó una notificación: llega lo que mandó el backend en `data` (la ruta). */
export const onPushOpened = (callback) =>
  FirebaseMessaging.addListener('notificationActionPerformed', (event) => callback(event.notification?.data ?? {}))
