import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useGetClientById } from '@/modules/clients/composables/queries'
import { useGetLoansByClient } from '@/modules/loans/composables/queries'
import { CLIENT_PHOTOS, CLIENT_STATUS } from '@/modules/clients/constants'
import { documentNumber, money, phone } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const since = (iso) => {
  if (!iso) return ''
  const label = new Date(iso).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }).replace(' de ', ' ')
  return `Cliente desde ${label}`
}

/** Ficha del cliente: datos, ubicación, fotos, sus créditos en todas las rutas y acciones (WhatsApp, llamar, editar, prestar). */
export const useClientDetail = () => {
  const route = useRoute()
  const id = computed(() => String(route.params.id))
  const { client, isLoading } = useGetClientById(id)
  const { loans } = useGetLoansByClient(id)

  const data = computed(() => {
    const value = client.value
    if (!value) return []
    return [
      { label: 'Cédula', value: documentNumber(value.document_number, 'CC') },
      { label: 'Celular', value: value.phone ? phone(value.phone) : 'Sin celular' },
      { label: 'Dirección', value: value.address || 'Sin dirección' },
      { label: 'Barrio', value: value.neighborhood || '—' },
      { label: 'Negocio u oficio', value: value.occupation || '—' },
      { label: 'Referencia', value: value.reference_name ? [value.reference_name, value.reference_phone && phone(value.reference_phone)].filter(Boolean).join(' · ') : '—' },
      { label: 'Registrado por', value: value.created_by || '—' },
    ]
  })

  return {
    loading: isLoading,
    notFound: computed(() => !isLoading.value && !client.value),
    client,
    documentLabel: computed(() => documentNumber(client.value?.document_number, 'CC')),
    since: computed(() => since(client.value?.created_at)),
    status: computed(() => (client.value?.is_blocked ? CLIENT_STATUS.blocked : CLIENT_STATUS.active)),
    data,
    location: computed(() => (client.value?.latitude !== null && client.value?.latitude !== undefined
      ? { lat: client.value.latitude, lng: client.value.longitude, accuracy: client.value.location_accuracy }
      : null)),
    photos: computed(() => CLIENT_PHOTOS.map((slot) => ({ ...slot, url: client.value?.[`${slot.field}_url`] ?? null })).filter((slot) => slot.url)),
    canUpdate: computed(() => validatePermissions('clients-update')),
    editTo: computed(() => ({ name: 'clients-edit', params: { id: id.value } })),
    loans: computed(() => loans.value.map((loan) => ({
      id: loan.id,
      state: loan.state,
      title: `${loan.code} · ${loan.route?.name ?? ''}`,
      detail: `${money(loan.amount)} · saldo ${money(loan.balance)}`,
      to: validatePermissions('loans-show') ? { name: 'loans-show', params: { id: loan.id } } : null,
    }))),
    canLend: computed(() => validatePermissions('loans-create') && !client.value?.is_blocked),
    lendTo: computed(() => ({ name: 'loans-create', query: { client: id.value, from: `/clients/${id.value}` } })),
  }
}
