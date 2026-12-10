import { computed } from 'vue'
import { useGetAllPaymentMethods, useGetPaymentMethodQrs } from '@/modules/paymentMethods/composables/queries'
import { useTogglePaymentMethod } from '@/modules/paymentMethods/composables/mutations'
import { PAYMENT_METHOD_TYPES } from '@/modules/paymentMethods/constants'
import { phone, shortDate } from '@/lib/format'
import { validatePermissions } from '@/plugins/permissions'

const accountLabel = (method) => {
  const account = /^\d{10}$/.test(method.account_number ?? '') ? phone(method.account_number) : method.account_number
  return [account, method.account_holder].filter(Boolean).join(' · ')
}

/** Tarjetas de medios de pago con sus QR y los interruptores de activo y pedir captura. */
export const usePaymentMethodList = () => {
  const { methods, isLoading } = useGetAllPaymentMethods()
  const { qrUrls } = useGetPaymentMethodQrs(methods)
  const { toggle, isPending } = useTogglePaymentMethod()
  const canCreate = computed(() => validatePermissions('payment-methods-create'))
  const canUpdate = computed(() => validatePermissions('payment-methods-update'))

  const cards = computed(() => methods.value.map((method) => {
    const type = PAYMENT_METHOD_TYPES[method.type] ?? PAYMENT_METHOD_TYPES.other
    return {
      id: method.id,
      isCash: method.is_cash,
      title: method.name || type.label,
      subtitle: method.is_cash ? 'Siempre activo · se cuenta en la liquidación' : accountLabel(method) || (method.breb_key ? `Llave ${method.breb_key}` : 'Sin datos de la cuenta'),
      logo: type,
      isActive: method.is_active,
      requireProof: method.require_proof,
      hasQr: method.has_qr,
      qrUrl: qrUrls.value[method.id] ?? null,
      qrNote: method.qr_uploaded_at ? `Subido el ${shortDate(method.qr_uploaded_at)} · lo ve el cobrador al cobrar` : '',
      editTo: { name: 'payment-methods-edit', params: { id: method.id } },
    }
  }))

  return {
    loading: isLoading,
    cards,
    saving: isPending,
    canUpdate,
    headerAction: computed(() => (canCreate.value ? { label: 'Agregar medio', to: { name: 'payment-methods-create' } } : null)),
    setActive: (card, value) => toggle({ id: card.id, is_active: value }),
    setRequireProof: (card, value) => toggle({ id: card.id, require_proof: value }),
  }
}
