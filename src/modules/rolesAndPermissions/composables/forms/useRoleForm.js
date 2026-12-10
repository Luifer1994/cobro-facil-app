import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetPermissionGroups, useGetRoleById } from '@/modules/rolesAndPermissions/composables/queries'
import { useCreateRole, useUpdateRole } from '@/modules/rolesAndPermissions/composables/mutations'
import { roleSchema } from '@/modules/rolesAndPermissions/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'

/** Crear y editar rol: nombre y permisos marcados por grupo (con "todos" y contador por grupo). */
export const useRoleForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { role, isLoading: loadingRole } = useGetRoleById(id)
  const { groups, isLoading: loadingPermissions } = useGetPermissionGroups()
  const { create, isPending: creating, errors: createErrors } = useCreateRole()
  const { update, isPending: updating, errors: updateErrors } = useUpdateRole()
  const form = useZodForm(roleSchema, () => ({ name: '', permission_ids: [] }))

  watch(role, (value) => {
    if (!value) return
    form.reset({ name: value.name, permission_ids: (value.permissions ?? []).map((item) => item.id) })
  }, { immediate: true })
  watch([createErrors, updateErrors], ([fromCreate, fromUpdate]) => { form.apiErrors.value = { ...fromCreate, ...fromUpdate } }, { deep: true })

  const name = computed({
    get: () => form.values.value.name,
    set: (value) => { form.values.value.name = value },
  })
  const selected = computed(() => new Set(form.values.value.permission_ids))

  const permissionGroups = computed(() => (groups.value ?? []).map((group) => {
    const permissions = group.permissions.map((permission) => ({
      id: permission.id,
      label: permission.label,
      name: permission.name,
      checked: selected.value.has(permission.id),
    }))
    const count = permissions.filter((permission) => permission.checked).length
    return {
      key: group.group,
      label: group.label,
      permissions,
      counter: `${count}/${permissions.length}`,
      all: count > 0 && count === permissions.length,
      some: count > 0 && count < permissions.length,
    }
  }))
  const totalPermissions = computed(() => permissionGroups.value.reduce((sum, group) => sum + group.permissions.length, 0))

  const setIds = (ids) => { form.values.value.permission_ids = [...ids] }
  const toggle = (permissionId, on) => {
    const ids = new Set(selected.value)
    if (on) ids.add(permissionId)
    else ids.delete(permissionId)
    setIds(ids)
  }
  const toggleGroup = (groupKey, on) => {
    const group = permissionGroups.value.find((item) => item.key === groupKey)
    if (!group) return
    const ids = new Set(selected.value)
    group.permissions.forEach((permission) => (on ? ids.add(permission.id) : ids.delete(permission.id)))
    setIds(ids)
  }

  const locked = computed(() => !!role.value?.is_protected)

  const save = () => form.submit((values) => {
    if (locked.value) return
    if (editing.value) update({ id: id.value, ...values })
    else create(values)
  })

  return {
    loading: computed(() => loadingPermissions.value || (editing.value && loadingRole.value)),
    title: computed(() => (editing.value ? 'Editar rol' : 'Nuevo rol')),
    description: computed(() => (editing.value ? 'Ajusta qué puede hacer quien tenga este rol.' : 'Un rol agrupa permisos. Luego lo asignas a los usuarios.')),
    submitLabel: computed(() => (editing.value ? 'Guardar cambios' : 'Crear rol')),
    locked,
    name,
    permissionGroups,
    selectionLabel: computed(() => `${selected.value.size} de ${totalPermissions.value} permisos`),
    toggle,
    toggleGroup,
    error: (key) => form.fieldError(key) || '',
    saving: computed(() => creating.value || updating.value),
    save,
    cancel: goBack,
  }
}
