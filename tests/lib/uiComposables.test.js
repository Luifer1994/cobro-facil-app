import { effectScope, nextTick, reactive, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { useClickGuard } from '@/components/ui/buttons/useClickGuard'
import { useHoldPress } from '@/components/ui/buttons/useHoldPress'
import { useMoneyKeypad } from '@/components/ui/cobro/useMoneyKeypad'
import { useFormValidation } from '@/components/ui/forms/useFormValidation'
import { useCountdown } from '@/composables/ui/useTimers'
import { setCountry } from '@/lib/country'

const nbsp = (text) => text.replace(/ /g, '\u00a0')
let scope
const run = (fn) => scope.run(fn)

beforeEach(() => { scope = effectScope() })
afterEach(() => {
  scope.stop()
  setCountry('CO')
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('teclado de plata', () => {
  it('en Colombia escribe pesos y borra de a uno', () => {
    const model = ref(0)
    const { keys, label, press } = run(() => useMoneyKeypad(model))
    expect(keys.value).toContain('000');
    ['5', '0', '000', 'del'].forEach(press)
    expect(model.value).toBe(5000)
    expect(label.value).toBe(nbsp('$ 5.000'))
  })

  it('en Perú acepta centavos, y un atajo reemplaza lo escrito', async () => {
    setCountry('PE')
    const model = ref(0)
    const { keys, label, press } = run(() => useMoneyKeypad(model))
    expect(keys.value).toContain('decimal');
    ['1', '2', 'decimal'].forEach(press)
    expect(label.value).toBe(nbsp('S/ 12.'));
    ['5'].forEach(press)
    expect(model.value).toBe(1250)
    model.value = 20000
    await nextTick()
    expect(label.value).toBe(nbsp('S/ 200'))
  })
})

describe('botones', () => {
  it('un doble clic cuenta una vez, y al terminar de cargar se puede volver a tocar', async () => {
    vi.useFakeTimers()
    const props = reactive({ loading: false, disabled: false, guardMs: 1000 })
    const onClick = vi.fn()
    const click = run(() => useClickGuard(props, onClick))
    const event = { preventDefault: vi.fn() }
    click(event); click(event)
    expect([onClick.mock.calls.length, event.preventDefault.mock.calls.length]).toEqual([1, 1])
    vi.advanceTimersByTime(1000)
    click(event)
    expect(onClick).toHaveBeenCalledTimes(2)
    props.loading = true; await nextTick(); props.loading = false; await nextTick()
    click(event)
    expect(onClick).toHaveBeenCalledTimes(3)
  })

  it('mantener presionado solo termina si se aguanta todo el tiempo', () => {
    let frame
    vi.stubGlobal('requestAnimationFrame', (fn) => { frame = fn; return 1 })
    vi.stubGlobal('cancelAnimationFrame', () => { frame = null })
    vi.spyOn(performance, 'now').mockReturnValue(0)
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const [onComplete, onCancel] = [vi.fn(), vi.fn()]
    const { progress, press, release } = run(() => useHoldPress({ duration: 3000, done: false }, { onComplete, onCancel }))
    const event = { currentTarget: {}, pointerId: 1 }
    press(event); frame(1500)
    expect(progress.value).toBe(50)
    release()
    expect([progress.value, onCancel.mock.calls.length, onComplete.mock.calls.length]).toEqual([0, 1, 0])
    press(event); frame(3000)
    expect(onComplete).toHaveBeenCalledOnce()
  })
})

it('la cuenta regresiva avisa una sola vez al llegar a cero', () => {
  vi.useFakeTimers()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  const onDone = vi.fn()
  const { remaining } = run(() => useCountdown(3, { onDone }))
  vi.advanceTimersByTime(2000)
  expect([remaining.value, onDone.mock.calls.length]).toEqual([1, 0])
  vi.advanceTimersByTime(5000)
  expect([remaining.value, onDone.mock.calls.length]).toEqual([0, 1])
})

it('el formulario suma los errores de lo que no es un campo de PrimeVue', () => {
  const values = reactive({ photo: null })
  const onSubmit = vi.fn()
  const { merge, submit } = run(() => useFormValidation({ schema: z.object({ name: z.string().min(1, 'Escribe el nombre'), photo: z.string('Falta la foto') }), values }, onSubmit))
  submit({ valid: true, values: { name: 'Ana' } })
  expect(onSubmit.mock.calls[0][0].valid).toBe(false)
  expect(merge({ name: { invalid: false } })).toEqual({ name: { invalid: false }, photo: { invalid: true, error: { message: 'Falta la foto' } } })
  values.photo = 'foto.png'
  submit({ valid: true, values: { name: 'Ana' } })
  expect(onSubmit.mock.calls[1][0]).toMatchObject({ valid: true, values: { name: 'Ana', photo: 'foto.png' } })
})
