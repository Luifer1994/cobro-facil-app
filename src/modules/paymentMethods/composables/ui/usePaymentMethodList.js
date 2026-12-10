import { computed } from 'vue'
import { useListFilters, useListState } from '@/composables/data'
import { useGetAllPaymentMethods, useGetPaymentMethodImages } from '@/modules/paymentMethods/composables/queries'
import { PAYMENT_METHOD_COLUMNS, PAYMENT_METHOD_STATUS, PAYMENT_METHOD_STATUS_OPTIONS } from '@/modules/paymentMethods/constants'
import { phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const accountLabel = (method) => {
  if (method.is_system) return 'Lo crea el sistema · no se edita'
  const account = /^\d{10}$/.test(method.account_number ?? '') ? phone(method.account_number) : method.account_number
  return [account, method.account_holder].filter(Boolean).join(' · ') || 'Sin datos de la cuenta'
}

/** Listado de medios de pago listo para AppPageHeader + AppDataView: búsqueda, filtro de estado, logos y QR. */
export const usePaymentMethodList = () => {
  const { filters, search, filtered, clearFilters } = useListFilters({ active: null })
  const { page, isLoading, isFetching } = useGetAllPaymentMethods(filters)
  const state = useListState(filters, page)
  const items = computed(() => page.value?.items ?? [])
  const { imageUrls: logoUrls } = useGetPaymentMethodImages(items, 'logo')
  const { imageUrls: qrUrls } = useGetPaymentMethodImages(items, 'qr')
  const canCreate = computed(() => validatePermissions('payment-methods-create'))
  const canUpdate = computed(() => validatePermissions('payment-methods-update'))

  const rows = computed(() => items.value.map((method) => ({
    ...method,
    detail: accountLabel(method),
    logoUrl: logoUrls.value[method.id] ?? null,
    qrUrl: qrUrls.value[method.id] ?? null,
    qrLabel: method.has_qr ? 'Con QR' : 'Sin QR',
    proofLabel: method.require_proof ? 'Pide captura' : 'Sin captura',
    status: method.is_active ? PAYMENT_METHOD_STATUS.active : PAYMENT_METHOD_STATUS.inactive,
    editable: canUpdate.value && !method.is_system,
    editTo: { name: 'payment-methods-edit', params: { id: method.id } },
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
