import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCreateRole, useGetPermissions, useGetRoleById, useUpdateRole } from '@/modules/rolesAndPermissions/composables/useRoles'
import { roleSchema } from '@/modules/rolesAndPermissions/validations'
import { useZodForm } from '@/lib/validation'
import { useBackNavigation } from '@/composables/navigation'

export const useRoleForm = () => {
  const route = useRoute()
  const { goBack } = useBackNavigation()
  const id = computed(() => (route.params.id ? String(route.params.id) : null))
  const editing = computed(() => !!id.value)
  const { role, isLoading: loadingRole } = useGetRoleById(id)
  const { groups, isLoading: loadingPermissions } = useGetPermissions()
  const { create, isPending: creating, errors: createErrors } = useCreateRole()
  const { update, isPending: updating, errors: updateErrors } = useUpdateRole()
  const form = useZodForm(roleSchema, () => ({ name: '', permission_ids: [] }))

  watch(role, (value) => {
    if (!value) return
    form.reset({ name: value.name, permission_ids: (value.permissions ?? []).map((item) => item.id) })
  }, { immediate: true })
  watch(createErrors, (value) => { form.apiErrors.value = value }, { deep: true })
  watch(updateErrors, (value) => { form.apiErrors.value = value }, { deep: true })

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
  const selectionLabel = computed(() => `${selected.value.size} de ${totalPermissions.value} permisos`)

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

  const error = (key) => form.fieldError(key) || ''
  const saving = computed(() => creating.value || updating.value)
  const title = computed(() => (editing.value ? 'Editar rol' : 'Nuevo rol'))
  const description = computed(() => (editing.value
    ? 'Ajusta qué puede hacer quien tenga este rol.'
    : 'Un rol agrupa permisos. Luego lo asignas a los usuarios.'))
  const submitLabel = computed(() => (editing.value ? 'Guardar cambios' : 'Crear rol'))

  const save = () => form.submit((values) => {
    if (editing.value) update({ id: id.value, ...values })
    else create(values)
  })

  return {
    loading: computed(() => loadingPermissions.value || (editing.value && loadingRole.value)),
    title,
    description,
    submitLabel,
    name,
    permissionGroups,
    selectionLabel,
    toggle,
    toggleGroup,
    error,
    saving,
    save,
    cancel: goBack,
  }
}
