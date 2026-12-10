import { fileURLToPath } from 'node:url'
import { checkArchitecture, formatViolations } from './checkArchitecture.mjs'

const srcDir = fileURLToPath(new URL('../../src', import.meta.url))
const violations = checkArchitecture(srcDir)

if (violations.length) {
  console.error(`Arquitectura: ${violations.length} regla(s) rota(s). Ver docs/ARQUITECTURA_FRONTEND.md\n`)
  console.error(formatViolations(violations))
  process.exit(1)
}

console.log('Arquitectura en regla.')
