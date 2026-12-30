import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllPaymentMethods } from '@/modules/paymentMethods/composables/queries'
import { PAYMENT_METHOD_COLUMNS, PAYMENT_METHOD_STATUS, PAYMENT_METHOD_STATUS_OPTIONS } from '@/modules/paymentMethods/constants'
import { isPhone } from '@/lib/country'
import { phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const accountLabel = (method) => {
  if (method.is_system) return 'Lo crea el sistema · no se edita'
  const account = isPhone(method.account_number) ? phone(method.account_number) : method.account_number
  // De quién es: cuenta de una persona (su saldo es de su caja) o del negocio (todos o solo algunas personas).
  const whose = method.owner_id
    ? `Cuenta de ${method.owner ?? 'una persona'}`
    : method.users?.length ? `Del negocio · solo ${method.users.map((user) => user.name.split(' ')[0]).join(', ')}` : 'Del negocio'
  return [whose, account].filter(Boolean).join(' · ') || 'Sin datos de la cuenta'
}

/** Listado de medios de pago listo para AppPageHeader + AppDataView: búsqueda, filtro de estado, logos y QR. */
export const usePaymentMethodList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ active: null })
  const { page, isLoading, isFetching } = useGetAllPaymentMethods(filters)
  const state = useListState(filters, page)
  const canCreate = computed(() => validatePermissions('payment-methods-create'))
  const canUpdate = computed(() => validatePermissions('payment-methods-update'))

  const rows = computed(() => (page.value?.items ?? []).map((method) => ({
    ...method,
    detail: accountLabel(method),
    qrLabel: method.qr_url ? 'Con QR' : 'Sin QR',
    proofLabel: method.require_proof ? 'Pide captura' : 'Sin captura',
    status: method.is_active ? PAYMENT_METHOD_STATUS.active : PAYMENT_METHOD_STATUS.inactive,
    editable: canUpdate.value && !method.is_system,
    editTo: { name: 'payment-methods-edit', params: { id: method.id } },
    // Sin detalle: tocar la fila abre el formulario (los del sistema no se editan).
    openTo: canUpdate.value && !method.is_system ? { name: 'payment-methods-edit', params: { id: method.id } } : null,
  })))

  return {
    ...state,
    filters,
    search,
    filtered,
    clearFilters,
    isLoading,
    isFetching,
    rows,
    columns: PAYMENT_METHOD_COLUMNS,
    statusOptions: PAYMENT_METHOD_STATUS_OPTIONS,
    summary: computed(() => (state.total.value === 1 ? '1 medio de pago' : `${state.total.value} medios de pago`)),
    empty: computed(() => (filtered.value
      ? { title: 'Sin resultados', text: 'Ningún medio coincide con la búsqueda o el filtro.' }
      : { title: 'Aún no hay medios de pago', text: 'Agrega la cuenta y el QR con que te pagan los clientes.' })),
    headerAction: computed(() => (canCreate.value ? { label: 'Agregar medio', to: { name: 'payment-methods-create' } } : null)),
  }
}
