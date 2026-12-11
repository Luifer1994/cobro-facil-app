import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGetPaymentContext } from '@/modules/payments/composables/queries'
import { useCreateNoPay, useCreateVisitNote } from '@/modules/payments/composables/mutations'
import { useCurrentPosition } from '@/composables/device'
import { money } from '@/lib/format'
import { uuidv7 } from '@/sync/outbox'
import { useReturnTo } from '@/composables/navigation'

/**
 * "No pagó" desde la pantalla de cobrar: el motivo, una nota rápida de un toque ("No estaba", "No tenía para la cuota"…)
 * o escrita, y crear una nota rápida nueva ahí mismo para la próxima vez. Todo funciona sin señal.
 */
export const useNoPayForm = () => {
  const route = useRoute()
  const loanId = computed(() => String(route.params.loanId))
  const { context } = useGetPaymentContext(loanId)
  const { saveNoPay, isPending, errors } = useCreateNoPay()
  const { position, denied, locate } = useCurrentPosition({ immediate: false })
  let visitId = uuidv7()
  const { from } = useReturnTo()

  const open = ref(false)
  const reason = ref('')
  const note = ref('')
  const noteId = ref(null)
  const adding = ref(false)
  const newNote = ref('')

  // Al pasar a otro crédito en la misma pantalla: id nuevo y la visita vacía.
  watch(loanId, () => {
    visitId = uuidv7()
    open.value = false
    reason.value = ''
    note.value = ''
    noteId.value = null
  })

  const select = (quick) => {
    noteId.value = quick.id
    note.value = quick.text
  }
  // Desde el mapa ("No pagó" en la hoja de la parada) llega con ?nopay=1: abre directo.
  if (route.query.nopay) {
    open.value = true
    locate()
  }

  const { createNote, isPending: creatingNote, errors: noteErrors } = useCreateVisitNote({
    onSaved: (quick) => {
      select(quick)
      adding.value = false
      newNote.value = ''
    },
  })

  return {
    noPayOpen: open,
    openNoPay: () => {
      open.value = true
      locate()
    },
    closeNoPay: () => { open.value = false },
    reasonOptions: computed(() => context.value?.no_pay_reasons ?? []),
    reason,
    noPayNote: computed({
      get: () => note.value,
      set: (value) => {
        note.value = value
        // Si la cambia a mano ya no es la nota rápida.
        if (noteId.value && value !== context.value?.quick_notes?.find((quick) => quick.id === noteId.value)?.text) noteId.value = null
      },
    }),
    quickNotes: computed(() => (context.value?.quick_notes ?? []).map((quick) => ({ ...quick, selected: quick.id === noteId.value, pending: quick._sync === 'pending' }))),
    toggleQuickNote: (quick) => {
      if (noteId.value === quick.id) {
        noteId.value = null
        note.value = ''
        return
      }
      select(quick)
    },
    addingNote: adding,
    newNote,
    newNoteError: computed(() => [noteErrors.value?.text].flat().filter(Boolean)[0] ?? ''),
    startNewNote: () => {
      adding.value = true
      newNote.value = note.value && !noteId.value ? note.value : ''
    },
    cancelNewNote: () => {
      adding.value = false
      newNote.value = ''
    },
    saveNewNote: () => createNote({ id: uuidv7(), text: newNote.value }),
    creatingNote,
    nextVisitLabel: computed(() => {
      const loan = context.value?.loan
      if (!loan) return ''
      const owed = Math.min(loan.to_collect_today + loan.installment_amount, loan.balance)
      const count = loan.overdue_count + (loan.due_today > 0 ? 1 : 0) + 1
      return `En la próxima visita se le cobran ${money(owed)} (${count} ${count === 1 ? 'cuota' : 'cuotas'}).`
    }),
    noPayError: computed(() => [errors.value?.reason, errors.value?.note].flat().filter(Boolean)[0] ?? ''),
    canSaveNoPay: computed(() => !!reason.value && (reason.value !== 'other' || note.value.trim().length > 0)),
    savingNoPay: isPending,
    saveNoPay: () => saveNoPay({
      returnTo: from.value,
      id: visitId,
      loanId: loanId.value,
      reason: reason.value,
      note: note.value.trim() || null,
      visitNoteId: noteId.value,
      position: position.value && !denied.value ? position.value : null,
    }),
  }
}
