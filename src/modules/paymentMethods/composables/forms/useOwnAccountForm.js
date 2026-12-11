import { computed, ref, watch } from 'vue'
import { useAuthStore } from '@/modules/auth/store'
import { useSaveOwnPaymentMethod } from '@/modules/paymentMethods/composables/mutations'

/**
 * Agregar o editar una cuenta personal (modal): nombre, número, a nombre de quién, logo y QR (para que el cliente le
 * pague ahí) y si está activa. Guardar necesita señal; al guardar baja al celular y ya se puede usar.
 */
export const useOwnAccountForm = () => {
  const auth = useAuthStore()
  const open = ref(false)
  const editing = ref(null)
  const name = ref('')
  const accountNumber = ref('')
  const holder = ref('')
  const isActive = ref(true)
  const logo = ref(null)
  const qr = ref(null)
  const removeLogo = ref(false)
  const removeQr = ref(false)
  const { save, isPending, errors } = useSaveOwnPaymentMethod({ onSaved: () => { open.value = false } })
  watch(logo, (file) => { if (file) removeLogo.value = false })
  watch(qr, (file) => { if (file) removeQr.value = false })

  const savedUrl = (field) => (editing.value?.[`${field}_url`] ?? null)

  return {
    accountFormVisible: open,
    accountEditing: computed(() => !!editing.value),
    accountName: name,
    accountNumber,
    accountHolder: holder,
    accountActive: isActive,
    accountLogo: logo,
    accountQr: qr,
    accountLogoUrl: computed(() => (removeLogo.value ? null : savedUrl('logo'))),
    accountQrUrl: computed(() => (removeQr.value ? null : savedUrl('qr'))),
    canRemoveLogo: computed(() => !!savedUrl('logo') && !removeLogo.value && !logo.value),
    canRemoveQr: computed(() => !!savedUrl('qr') && !removeQr.value && !qr.value),
    removeAccountLogo: () => { logo.value = null; removeLogo.value = true },
    removeAccountQr: () => { qr.value = null; removeQr.value = true },
    accountError: (key) => (errors.value?.[key] ? [].concat(errors.value[key])[0] : ''),
    startAccount: (method = null) => {
      editing.value = method
      name.value = method?.name ?? ''
      accountNumber.value = method?.account_number ?? ''
      holder.value = method?.account_holder ?? auth.user?.name ?? ''
      isActive.value = method ? !!method.is_active : true
      logo.value = null
      qr.value = null
      removeLogo.value = false
      removeQr.value = false
      open.value = true
    },
    saveAccount: () => save({
      id: editing.value?.id ?? null,
      name: name.value.trim(),
      account_number: accountNumber.value.trim() || '',
      account_holder: holder.value.trim() || '',
      is_active: isActive.value,
      logo: logo.value,
      qr: qr.value,
      ...(editing.value ? { remove_logo: removeLogo.value, remove_qr: removeQr.value } : {}),
    }),
    savingAccount: isPending,
  }
}
