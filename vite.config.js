import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import Components from 'unplugin-vue-components/vite'
import { PrimeVueResolver } from '@primevue/auto-import-resolver'
import { architectureGuard } from './scripts/architecture/vitePlugin.mjs'

const APP_BUILD = Date.now().toString(36)

function nativeDevGeneration() {
  let generation = 0
  return {
    name: 'native-dev-generation',
    configureServer(server) {
      server.middlewares.use('/__dev_generation', (_req, res) => {
        res.setHeader('Content-Type', 'text/plain')
        res.setHeader('Cache-Control', 'no-store')
        res.end(String(generation))
      })
    },
    handleHotUpdate() { generation += 1 },
  }
}

export default defineConfig({
  plugins: [
    architectureGuard(),
    vue(),
    tailwindcss(),
    // Solo para los App* de src/components/ui: el guardián rechaza etiquetas de PrimeVue en cualquier otro lado.
    Components({ dirs: [], dts: false, resolvers: [PrimeVueResolver()] }),
    nativeDevGeneration(),
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { 'import.meta.env.VITE_APP_BUILD': JSON.stringify(APP_BUILD) },
  server: {
    host: true,
    port: 3012,
    proxy: { '/api': { target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:8010', changeOrigin: true } },
  },
})
