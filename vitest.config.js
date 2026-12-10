import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// Pruebas de lógica (motor de sincronización, cálculos): sin el guardián ni Tailwind, con IndexedDB en memoria.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node', setupFiles: ['./tests/setup.js'], include: ['tests/**/*.test.js'] },
})
