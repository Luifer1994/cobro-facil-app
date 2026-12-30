import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, sep } from 'node:path'

const SOURCE = /\.(js|vue)$/
const STATIC_IMPORT = /^\s*(?:import|export)\s[^'"`;]*?\sfrom\s*['"]([^'"]+)['"]/gm
const SIDE_EFFECT_IMPORT = /^\s*import\s*['"]([^'"]+)['"]/gm
const DYNAMIC_IMPORT = /import\(\s*['"]([^'"]+)['"]\s*\)/g

const PRESENTATIONAL_FORBIDDEN = [
  [/^vue$/, 'una vista no importa vue: el estado va en un composable'],
  [/^vue-router$/, 'una vista no usa el router: la navegación va en un composable (RouterLink ya es global)'],
  [/^pinia$/, 'una vista no lee stores: pásalo por un composable'],
  [/^@tanstack\/vue-query$/, 'una vista no consulta: usa el composable del módulo'],
  [/^axios$/, 'una vista no llama HTTP: usa el composable del módulo'],
  [/^zod$/, 'una vista no valida: el esquema va en validations y el formulario en un composable'],
  [/^@\/lib\/(http|validation)$/, 'una vista no usa HTTP ni Zod: eso va en el composable'],
  [/^@\/modules\/[^/]+\/(repositories|store|validations)$/, 'una vista solo habla con composables'],
  [/^@\/plugins\//, 'los permisos se resuelven en el composable (canCreate, canUpdate…)'],
  [/^@\/sync\/(db|outbox|engine|network)$/, 'una vista no toca la base del celular ni la bandeja: eso va en el composable'],
  [/^@\/modules\/[^/]+\/(local|commands)$/, 'una vista no lee la base local ni guarda comandos: usa el composable del módulo'],
]

/** Un componente recibe props y pinta. Si observa, espera, escucha o toca el DOM, eso va en un composable use* de su carpeta. */
const COMPONENT_EFFECTS = /\b(watch|watchEffect|onMounted|onBeforeUnmount|onUnmounted|setTimeout|setInterval|requestAnimationFrame|addEventListener|fetch)\(|\basync\b|\bawait\b/g

const NAMING = [
  [/^components\/ui\/.+\.vue$/, /^App[A-Z]\w*\.vue$/, 'un componente del design system se llama App{Nombre}.vue'],
  [/^components\/ui\/.+\.js$/, /^(index|use[A-Z]\w*|[a-z][A-Za-z]*)\.js$/, 'en el design system solo hay componentes App*, barrels, composables use* y catálogos en camelCase (buttonPresets.js)'],
  [/^modules\/[^/]+\/components\/.+\.vue$/, /^(?!App)[A-Z]\w*\.vue$/, 'un componente de módulo es de negocio: {Entidad}{Propósito}.vue, sin el prefijo App'],
  [/^layout\/nav\/.+\.vue$/, /^App[A-Z]\w*\.vue$/, 'un componente de navegación se llama App{Nombre}.vue'],
  [/^layout\/shells\/.+\.vue$/, /^[A-Z]\w*Layout\.vue$/, 'un shell se llama {Nombre}Layout.vue'],
  [/(^|\/)views\/.+\.vue$/, /^[A-Z]\w*View\.vue$/, 'una vista se llama {Entidad}{Acción}View.vue'],
  [/(^|\/)composables\/.+\.js$/, /^(index|use[A-Z]\w*)\.js$/, 'un composable se llama use{Verbo}{Sustantivo}.js'],
  [/\/repositories\/.+\.js$/, /^(index|[a-z]\w*Repository)\.js$/, 'un repository se llama {entidad}Repository.js'],
  [/\/validations\/.+\.js$/, /^(index|[a-z]\w*Validation)\.js$/, 'una validación se llama {entidad}Validation.js'],
  [/\/store\/.+\.js$/, /^(index|[a-z]\w*Store)\.js$/, 'un store se llama {nombre}Store.js'],
  [/^modules\/[^/]+\/cache\/.+\.js$/, /^(index|[a-z]\w*Keys)\.js$/, 'las query keys de un módulo van en cache/{entidad}Keys.js'],
  [/^modules\/[^/]+\/composables\/queries\/.+\.js$/, /^(index|useGet[A-Z]\w*)\.js$/, 'una consulta se llama useGet{Algo}.js (useGetAllUsers, useGetUserById)'],
  [/^modules\/[^/]+\/composables\/mutations\/.+\.js$/, /^(index|use(?!Get)[A-Z]\w*)\.js$/, 'una mutación se llama use{Verbo}{Entidad}.js (useCreateUser) y no empieza por useGet'],
  [/^modules\/[^/]+\/composables\/forms\/.+\.js$/, /^(index|use[A-Z]\w*Form)\.js$/, 'un formulario se llama use{Entidad}Form.js'],
  [/^modules\/[^/]+\/local\/.+\.js$/, /^(index|[a-z]\w*Local)\.js$/, 'la lectura local de un módulo se llama {entidad}Local.js'],
  [/^modules\/[^/]+\/commands\/.+\.js$/, /^(index|[a-z][A-Za-z]*)\.js$/, 'un comando se llama {verbo}{Entidad}.js (createPayment)'],
  [/^modules\/[^/]+\/offline\/.+\.js$/, /^(index|[a-z]\w*Offline)\.js$/, 'el manifiesto sin señal de un módulo se llama {módulo}Offline.js (src/sync/registry)'],
]

const COMPOSABLE_KINDS = ['queries', 'mutations', 'forms', 'ui']
const EXPORTED_NAME = /^\s*export\s+(?:const|function|async\s+function)\s+(\w+)/gm

const toPosix = (path) => path.split(sep).join('/')

const COMMENTS = /\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm
const REEXPORT = /export\s+(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s+from\s+['"][^'"]+['"]\s*;?/g

function primeVueTags(srcDir) {
  const tags = new Set(['form', 'formfield'])
  const dir = join(srcDir, '..', 'node_modules', 'primevue')
  if (!existsSync(dir)) return tags
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory() && /^[a-z]+$/.test(entry.name)) tags.add(entry.name)
  }
  return tags
}

function templateOf(source) {
  const start = source.indexOf('<template')
  const end = source.lastIndexOf('</template>')
  return start === -1 || end === -1 ? null : { body: source.slice(start, end), offset: start }
}

function walk(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) walk(path, files)
    else if (SOURCE.test(entry.name)) files.push(path)
  }
  return files
}

function lineOf(source, index) {
  return source.slice(0, index).split('\n').length
}

function collectImports(source) {
  const found = []
  for (const [pattern, kind] of [[STATIC_IMPORT, 'static'], [SIDE_EFFECT_IMPORT, 'static'], [DYNAMIC_IMPORT, 'dynamic']]) {
    pattern.lastIndex = 0
    let match
    while ((match = pattern.exec(source))) found.push({ spec: match[1], kind, line: lineOf(source, match.index) })
  }
  return found
}

function resolveAlias(srcDir, spec) {
  const base = join(srcDir, spec.slice(2))
  if (existsSync(base) && statSync(base).isDirectory()) return { type: 'dir', path: base }
  for (const candidate of [base, `${base}.js`, `${base}.vue`]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return { type: 'file', path: candidate }
  }
  return { type: 'missing', path: base }
}

const isRouterFile = (rel) => /(^|\/)router\/index\.js$/.test(rel)
const isPresentational = (rel) => /(^|\/)views\/.+\.vue$/.test(rel) || /^layout\/.+\.vue$/.test(rel) || /^modules\/[^/]+\/components\/.+\.vue$/.test(rel)

export function checkArchitecture(srcDir) {
  const violations = []
  const add = (file, line, message) => violations.push({ file: toPosix(relative(srcDir, file)), line, message })
  const files = walk(srcDir).filter((file) => !toPosix(relative(srcDir, file)).startsWith('assets/'))
  const primeTags = primeVueTags(srcDir)

  const byDir = new Map()
  for (const file of files) {
    const dir = dirname(file)
    if (!byDir.has(dir)) byDir.set(dir, [])
    byDir.get(dir).push(file)
  }

  for (const [dir, dirFiles] of byDir) {
    const relDir = toPosix(relative(srcDir, dir))
    if (relDir === '') continue
    const indexPath = join(dir, 'index.js')
    if (!existsSync(indexPath)) {
      add(dir, 1, `la carpeta ${relDir}/ no tiene index.js: cada carpeta exporta todo por su barrel`)
      continue
    }
    if (isRouterFile(toPosix(relative(srcDir, indexPath)))) continue
    const index = readFileSync(indexPath, 'utf8')
    const leftover = index.replace(COMMENTS, '').replace(REEXPORT, '').trim()
    if (leftover) add(indexPath, lineOf(index, index.indexOf(leftover.split('\n')[0])), 'un index.js solo reexporta: nada de lógica en el barrel')
    for (const file of dirFiles) {
      if (file === indexPath) continue
      const name = basename(file)
      const stem = name.replace(/\.(js|vue)$/, '')
      if (!index.includes(`/${name}'`) && !index.includes(`/${stem}'`)) add(indexPath, 1, `${relDir}/index.js no exporta ${name}`)
    }
  }

  for (const file of files) {
    const rel = toPosix(relative(srcDir, file))
    const name = basename(file)
    const source = readFileSync(file, 'utf8')

    for (const [scope, pattern, message] of NAMING) {
      if (scope.test(rel) && !pattern.test(name)) add(file, 1, message)
    }

    const moduleComposable = rel.match(/^modules\/[^/]+\/composables\/(.+)$/)
    if (moduleComposable && name !== 'index.js') {
      const [kind, ...rest] = moduleComposable[1].split('/')
      if (!rest.length || !COMPOSABLE_KINDS.includes(kind)) {
        add(file, 1, `un composable de módulo va en composables/${COMPOSABLE_KINDS.join('|')}/, uno por acción`)
      } else {
        const exported = [...source.matchAll(EXPORTED_NAME)].map((match) => match[1])
        const stem = name.replace(/\.js$/, '')
        if (exported.length !== 1 || exported[0] !== stem) {
          add(file, 1, `${name} exporta [${exported.join(', ')}]: un archivo, un composable, con el mismo nombre (${stem})`)
        }
      }
    }

    // La zona segura la mide lib/native (en Android env() vale 0 con la barra de estado encima): se usa var(--safe-*).
    if (name.endsWith('.vue')) {
      const raw = /env\(safe-area-inset-(top|bottom|left|right)/g
      let found
      while ((found = raw.exec(source))) add(file, lineOf(source, found.index), `"${found[0]})": usa var(--safe-${found[1]}) (la mide lib/native; en Android env() da 0)`)
    }

    if (/^components\/.+\.vue$/.test(rel)) {
      const script = (source.match(/<script setup[^>]*>[\s\S]*?<\/script>/)?.[0] ?? '').replace(/^\s*\/\/.*$/gm, (line) => ' '.repeat(line.length))
      for (const match of script.matchAll(COMPONENT_EFFECTS)) add(file, lineOf(source, source.indexOf(script.slice(0, 14)) + match.index), `"${match[0]}" en un componente: la lógica va en un composable use* de su carpeta`)
    }

    const command = rel.match(/^modules\/[^/]+\/commands\/(.+)\.js$/)
    if (command && name !== 'index.js') {
      const exported = [...source.matchAll(EXPORTED_NAME)].map((match) => match[1]).filter((exportName) => /^[a-z]/.test(exportName))
      if (exported.length !== 1 || exported[0] !== command[1]) add(file, 1, `${name} exporta [${exported.join(', ')}]: un comando por archivo, con el mismo nombre (${command[1]})`)
    }

    const template = name.endsWith('.vue') && !rel.startsWith('components/ui/') ? templateOf(source) : null
    if (template) {
      const tag = /<([A-Z][A-Za-z0-9]*|[a-z]+(?:-[a-z]+)+)[\s/>]/g
      let match
      while ((match = tag.exec(template.body))) {
        const key = match[1].replace(/-/g, '').toLowerCase()
        if (primeTags.has(key)) add(file, lineOf(source, template.offset + match.index), `<${match[1]}> es PrimeVue: usa su App* de src/components/ui`)
      }
      if (isPresentational(rel)) {
        const color = /\bdark:[a-z!-]|#[0-9a-fA-F]{3,8}\b/g
        while ((match = color.exec(template.body))) {
          add(file, lineOf(source, template.offset + match.index), `"${match[0]}": solo tokens (bg-card, text-primary…), nunca un hex ni dark:`)
        }
      }
    }

    for (const { spec, kind, line } of collectImports(source)) {
      if (spec.startsWith('.')) {
        add(file, line, `ruta relativa "${spec}": usa el alias @/`)
        continue
      }

      if (/^(primevue|@primevue)\//.test(spec) && !rel.startsWith('components/ui/') && rel !== 'main.js') {
        add(file, line, `"${spec}" fuera del design system: envuélvelo en un componente App* de src/components/ui`)
      }

      if (isPresentational(rel)) {
        for (const [pattern, message] of PRESENTATIONAL_FORBIDDEN) {
          if (pattern.test(spec)) add(file, line, `"${spec}": ${message}`)
        }
      }

      if (/\/composables\//.test(`/${rel}`) && (spec === 'axios' || spec === '@/lib/http')) {
        add(file, line, `"${spec}": un composable llama al repository, nunca al cliente HTTP`)
      }
      if (/^modules\/[^/]+\/offline\/(?!index\.js$)/.test(rel) && spec.startsWith('@/') && spec !== '@/sync/registry') {
        add(file, line, `"${spec}": un manifiesto sin señal solo declara (tablas y comandos) con defineOfflineModule de @/sync/registry`)
      }
      if (/^sync\/(db|engine|outbox|registry|projection|files|network|tracking)\//.test(rel) && spec.startsWith('@/modules/')) {
        add(file, line, `"${spec}": el motor sin señal no conoce módulos: cada módulo se declara en su manifiesto (src/config/offline)`)
      }
      if (/^modules\/[^/]+\/(local|commands)\//.test(rel) && (/^(vue|vue-router|pinia|@tanstack\/vue-query|axios)$/.test(spec) || spec === '@/lib/http' || /\/(store|composables|repositories)$/.test(spec))) {
        add(file, line, `"${spec}": local/ y commands/ son lógica pura sobre la base del celular (sin Vue, stores ni HTTP): así se prueban solos`)
      }
      if (/\/repositories\//.test(rel) && /^(vue|vue-router|pinia|@tanstack\/vue-query)$/.test(spec)) {
        add(file, line, `"${spec}": un repository solo hace HTTP`)
      }
      if (rel.startsWith('components/ui/') && spec.startsWith('@/modules/')) {
        add(file, line, `"${spec}": el design system no conoce módulos de negocio`)
      }

      if (!spec.startsWith('@/')) continue

      if (spec.endsWith('.css')) {
        if (rel !== 'main.js') add(file, line, 'los estilos globales se cargan solo en main.js')
        continue
      }

      const target = resolveAlias(srcDir, spec)

      if (kind === 'dynamic') {
        const allowed = isRouterFile(rel) && target.type === 'file' && /\/(views|layout\/shells)\/[^/]+\.vue$/.test(toPosix(target.path))
        if (!allowed) add(file, line, `import("${spec}"): la carga diferida solo existe en router/index.js y apunta a una vista o a un shell`)
        continue
      }

      if (target.type === 'missing') {
        add(file, line, `"${spec}" no existe`)
        continue
      }

      if (target.type === 'dir') {
        if (!existsSync(join(target.path, 'index.js'))) add(file, line, `"${spec}" no tiene index.js`)
        else if (target.path === dirname(file) && name !== 'index.js') add(file, line, `"${spec}" es el barrel de tu propia carpeta (ciclo): importa el archivo vecino`)
        continue
      }

      const sameDir = dirname(target.path) === dirname(file)
      if (sameDir) continue
      if (rel === 'main.js' && spec === '@/App.vue') continue
      add(file, line, `"${spec}" entra a un archivo: importa desde el barrel "@/${toPosix(relative(srcDir, dirname(target.path)))}"`)
    }
  }

  return violations.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)
}

export function formatViolations(violations) {
  return violations.map((v) => `  src/${v.file}:${v.line}  ${v.message}`).join('\n')
}
