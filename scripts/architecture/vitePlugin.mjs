import { resolve } from 'node:path'
import { checkArchitecture, formatViolations } from './checkArchitecture.mjs'

const TITLE = 'Regla de arquitectura rota. Ver docs/ARQUITECTURA_FRONTEND.md'

export function architectureGuard() {
  let srcDir
  let command
  let last = []

  const overlay = (violations) => ({
    type: 'error',
    err: {
      plugin: 'architecture-guard',
      message: `${TITLE}\n\n${formatViolations(violations)}`,
      stack: '',
      id: violations[0] ? `src/${violations[0].file}` : undefined,
    },
  })

  return {
    name: 'architecture-guard',
    enforce: 'pre',
    configResolved(config) {
      srcDir = resolve(config.root, 'src')
      command = config.command
    },
    buildStart() {
      if (command !== 'build') return
      const violations = checkArchitecture(srcDir)
      if (violations.length) this.error(`${TITLE}\n${formatViolations(violations)}`)
    },
    configureServer(server) {
      let timer = null
      const run = () => {
        let violations
        try {
          violations = checkArchitecture(srcDir)
        } catch (error) {
          // Un archivo borrado o movido a mitad de la revisión: se vuelve a revisar sin tumbar el servidor.
          if (error?.code !== 'ENOENT') throw error
          timer = setTimeout(run, 300)
          return
        }
        const hadErrors = last.length > 0
        last = violations
        if (violations.length) {
          server.config.logger.error(`\n${TITLE}\n${formatViolations(violations)}\n`, { timestamp: true })
          server.ws.send(overlay(violations))
        } else if (hadErrors) {
          server.config.logger.info('Arquitectura en regla.', { timestamp: true })
          server.ws.send({ type: 'full-reload' })
        }
      }
      run()
      server.ws.on('connection', () => {
        if (last.length) server.ws.send(overlay(last))
      })
      server.watcher.on('all', (_event, path) => {
        if (!path.startsWith(srcDir)) return
        clearTimeout(timer)
        timer = setTimeout(run, 120)
      })
    },
  }
}
