import { computed, ref, toValue, watch } from 'vue'
import { initials, money } from '@/lib/format'

let nextKey = 0

/**
 * Cómo pagó: uno o varios medios en el mismo cobro (p. ej. una parte en efectivo y otra en Nequi). El medio principal se
 * lleva lo que falta del total; las otras partes llevan su valor. De cada medio que no es efectivo muestra la cuenta, el
 * titular y el QR para que el cliente pague ahí mismo. `context`: ref del contexto de cobro · `amount`: ref del total.
 */
export const usePaymentSplitForm = (context, amount) => {
  const methodId = ref('')
  const parts = ref([])

  const all = computed(() => toValue(context)?.payment_methods ?? [])
  const byId = computed(() => new Map(all.value.map((method) => [method.id, method])))

  watch(all, (methods) => {
    if (!methodId.value && methods.length) methodId.value = (methods.find((method) => method.is_system) ?? methods[0]).id
  }, { immediate: true })

  const extrasTotal = computed(() => parts.value.reduce((sum, part) => sum + (Number(part.amount) || 0), 0))
  const remainder = computed(() => (toValue(amount) || 0) - extrasTotal.value)
  const used = computed(() => [methodId.value, ...parts.value.map((part) => part.methodId)].filter(Boolean))

  // `value`: lo que va por ese medio (el QR ampliado se lo muestra al cliente).
  const info = (id, value) => {
    const method = byId.value.get(id)
    if (!method || method.is_system) return null
    return {
      id: method.id,
      name: method.name,
      short: initials(method.name).slice(0, 2),
      logo: method.logo_url,
      account: method.account_number,
      holder: method.account_holder,
      qr: method.qr_url,
      proof: !!method.require_proof,
      amount: value > 0 ? money(value) : '',
    }
  }

  return {
    methodId,
    methods: computed(() => all.value.map((method) => ({
      id: method.id,
      label: method.name,
      short: method.is_system ? '$' : initials(method.name).slice(0, 2),
      bg: method.is_system ? 'var(--primary-soft)' : 'var(--muted)',
      fg: method.is_system ? 'var(--primary-soft-foreground)' : 'var(--foreground)',
    }))),
    parts,
    splitting: computed(() => parts.value.length > 0),
    canAddPart: computed(() => all.value.some((method) => !used.value.includes(method.id))),
    addPart: () => {
      const free = all.value.find((method) => !used.value.includes(method.id))
      if (free) parts.value.push({ key: ++nextKey, methodId: free.id, amount: 0 })
    },
    removePart: (key) => { parts.value = parts.value.filter((part) => part.key !== key) },
    partOptions: (part) => all.value.filter((method) => method.id === part.methodId || !used.value.includes(method.id)).map((method) => ({ label: method.name, value: method.id })),
    mainLabel: computed(() => (parts.value.length ? `${byId.value.get(methodId.value)?.name ?? 'Principal'}: ${money(Math.max(0, remainder.value))}` : '')),
    // Datos para pagar de cada medio elegido que no es efectivo.
    infos: computed(() => [
      info(methodId.value, remainder.value),
      ...parts.value.map((part) => info(part.methodId, Number(part.amount) || 0)),
    ].filter(Boolean)),
    splitError: computed(() => {
      if (!parts.value.length) return ''
      if (parts.value.some((part) => !(Number(part.amount) > 0))) return 'Escribe cuánto va en cada medio.'
      if (remainder.value <= 0) return `Las otras partes suman ${money(extrasTotal.value)}: no queda nada para ${byId.value.get(methodId.value)?.name ?? 'el principal'}.`
      return ''
    }),
    proofNeeded: computed(() => used.value.some((id) => byId.value.get(id)?.require_proof)),
    /** Las partes para el comando: el principal con lo que falta y luego las demás. */
    payloadParts: () => [
      { methodId: methodId.value, amount: remainder.value, isCash: !!byId.value.get(methodId.value)?.is_system },
      ...parts.value.map((part) => ({ methodId: part.methodId, amount: Number(part.amount) || 0, isCash: !!byId.value.get(part.methodId)?.is_system })),
    ],
  }
}
