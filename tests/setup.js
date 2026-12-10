import 'fake-indexeddb/auto'
import { vi } from 'vitest'

// El motor importa piezas nativas y el cliente HTTP: en las pruebas no hacen falta.
vi.mock('@/lib/native', () => ({ onAppReturn: () => () => {}, isNative: () => false }))
vi.mock('@capacitor/network', () => ({ Network: { getStatus: async () => ({ connected: true }), addListener: () => {} } }))
