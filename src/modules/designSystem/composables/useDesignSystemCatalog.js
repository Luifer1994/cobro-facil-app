import { computed, ref } from 'vue'
import { buttonPresets, buttonVariants, iconButtonPresets } from '@/components/ui/buttons'
import { loanStatus } from '@/components/ui/cobro'
import { emptyPresets } from '@/components/ui/feedback'
import { useConfirmDialog, useNotify } from '@/composables/feedback'
import { schedule } from '@/lib/loan'
import { CATALOG_TODAY } from '@/modules/designSystem/constants'

const buildPlan = () => {
  const plan = schedule({ monto: 500000, tasa: 20, cuotas: 24, inicio: '2026-11-30', offDays: [0] })
  plan.cuotas.forEach((cuota, index) => { if (index < 6) cuota.pagado = cuota.valor })
  return plan
}

export const useDesignSystemCatalog = () => {
  const notify = useNotify()
  const { confirm } = useConfirmDialog()

  const tab = ref('brand')
  const plan = buildPlan()
  const form = ref({
    name: '',
    money: 1250000,
    document: null,
    phone: '',
    email: '',
    password: '',
    search: '',
    range: 'hoy',
    offDays: [0],
    skipHolidays: true,
    collector: null,
    routes: ['centro'],
    overpay: 'next',
    note: '',
    quantity: 1,
    installments: 24,
    otp: '',
    date: null,
    time: null,
    radius: 300,
    role: 'collector',
    remember: true,
  })
  const amount = ref(50000)
  const method = ref('efectivo')
  const cash = ref({})
  const layout = ref('table')
  const modalOpen = ref(false)
  const drawerOpen = ref(false)

  const variants = computed(() => Object.keys(buttonVariants))
  const presets = computed(() => Object.entries(buttonPresets).map(([key, preset]) => ({ key, ...preset })))
  const iconPresets = computed(() => Object.entries(iconButtonPresets).map(([key, preset]) => ({ key, ...preset })))
  const statuses = computed(() => Object.keys(loanStatus))
  const emptyNames = computed(() => Object.keys(emptyPresets))

  const actionsMenu = [
    { label: 'Ver detalle', icon: 'icon-[solar--eye-linear]', command: () => notify.info('Abrir detalle') },
    { label: 'Imprimir recibo', icon: 'icon-[solar--printer-linear]', command: () => notify.info('Imprimiendo') },
    { label: 'Anular pago', icon: 'icon-[solar--trash-bin-trash-linear]', danger: true, command: () => notify.warn('Pago anulado') },
  ]

  const toast = (severity) => notify[severity]({ success: 'Pago guardado', info: 'Ruta actualizada', warn: 'Sin señal: queda en la cola', error: 'No se pudo guardar' }[severity])
  const askConfirm = async () => {
    const accepted = await confirm({ header: '¿Marcar como incobrable?', message: 'El crédito sale de la cartera activa.', acceptLabel: 'Marcar incobrable', danger: true })
    notify[accepted ? 'success' : 'info'](accepted ? 'Crédito marcado' : 'No se hizo nada')
  }
  const openModal = () => { modalOpen.value = true }
  const openDrawer = () => { drawerOpen.value = true }
  const onHoldComplete = () => notify.success('Pago anulado')

  return {
    today: CATALOG_TODAY,
    tab,
    plan,
    form,
    amount,
    method,
    cash,
    layout,
    modalOpen,
    drawerOpen,
    variants,
    presets,
    iconPresets,
    statuses,
    emptyNames,
    actionsMenu,
    toast,
    askConfirm,
    openModal,
    openDrawer,
    onHoldComplete,
  }
}
