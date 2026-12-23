import { beforeEach, describe, expect, it, vi } from 'vitest'
import axios from 'axios'
import { createPinia, setActivePinia } from 'pinia'
import { http } from '@/lib/http'
import { useAuthStore } from '@/modules/auth/store'

const fail = (config, status) => Promise.reject(Object.assign(new Error(`HTTP ${status}`), { config, response: { status, data: {} } }))

/** Un token vencido: el API responde 401 y la app intenta renovar la sesión. */
describe('renovar la sesión', () => {
  let auth
  beforeEach(() => {
    setActivePinia(createPinia())
    auth = useAuthStore()
    auth.token = 'vencido'
    http.defaults.adapter = (config) => fail(config, 401)
  })

  it.each([502, 429])('si el servidor responde %i sigue abierta', async (status) => {
    axios.defaults.adapter = (config) => fail(config, status)
    await expect(http.get('sync/ping')).rejects.toMatchObject({ response: { status } })
    expect(auth.token).toBe('vencido')
  })

  it('sin señal sigue abierta', async () => {
    axios.defaults.adapter = (config) => Promise.reject(Object.assign(new Error('Network Error'), { config, code: 'ERR_NETWORK' }))
    await expect(http.get('sync/ping')).rejects.toMatchObject({ code: 'ERR_NETWORK' })
    expect(auth.token).toBe('vencido')
  })

  it('si el servidor dice que ya no vale, se cierra', async () => {
    const closed = vi.fn()
    vi.stubGlobal('window', Object.assign(new EventTarget(), {}))
    window.addEventListener('auth:unauthorized', closed, { once: true })
    axios.defaults.adapter = (config) => fail(config, 401)
    await expect(http.get('sync/ping')).rejects.toBeTruthy()
    expect(auth.token).toBeFalsy()
    expect(closed).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
