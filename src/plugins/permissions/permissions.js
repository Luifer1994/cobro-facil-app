import { useAuthStore } from '@/modules/auth/store'

/** Ocultar en la interfaz no es seguridad: el backend vuelve a validar el permiso. */
export const validatePermissions = (permissions) => {
  const auth = useAuthStore()
  const list = Array.isArray(permissions) ? permissions : [permissions]
  return list.some((permission) => auth.hasPermission(permission))
}

export const PermissionPlugin = {
  install(app) {
    app.config.globalProperties.$validatePermissions = validatePermissions
    app.provide('validatePermissions', validatePermissions)
  },
}
