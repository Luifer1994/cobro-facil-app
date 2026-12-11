import { computed, ref } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useGetActivePaymentMethods } from '@/modules/paymentMethods/composables/queries'
import { useSaveOwnPaymentMethod } from '@/modules/paymentMethods/composables/mutations'
import { isOnline } from '@/sync/network'

/**
 * Mis cuentas: las cuentas personales de quien usa el celular (su Nequi, su banco), donde le consignan y desde donde
 * presta o paga. Se ven en su caja; agregarlas o cambiarlas necesita señal.
 */
export const useOwnAccountForm = () => {
  const auth = useAuthStore()
  const { data: methods } = useGetActivePaymentMethods()
  const open = ref(false)
  const editing = ref(null)
  const name = ref('')
  const accountNumber = ref('')
  const holder = ref('')
  const { save, isPending, errors } = useSaveOwnPaymentMethod({ onSaved: () => { open.value = false } })

  return {
    ownAccounts: computed(() => (methods.value ?? []).filter((method) => method.owner_id && method.owner_id === auth.user?.id)
      .map((method) => ({ ...method, detail: [method.account_number, method.account_holder].filter(Boolean).join(' · ') || 'Sin número' }))),
    canEditAccounts: computed(() => isOnline.value),
    accountFormVisible: open,
    accountEditing: computed(() => !!editing.value),
    accountName: name,
    accountNumber,
    accountHolder: holder,
    accountError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    startAccount: (method = null) => {
      editing.value = method?.id ?? null
      name.value = method?.name ?? ''
      accountNumber.value = method?.account_number ?? ''
      holder.value = method?.account_holder ?? auth.user?.name ?? ''
      open.value = true
    },
    saveAccount: () => save({ id: editing.value, name: name.value.trim(), account_number: accountNumber.value.trim() || null, account_holder: holder.value.trim() || null }),
    savingAccount: isPending,
  }
}
