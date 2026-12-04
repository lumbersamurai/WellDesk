import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../src/modules', import.meta.url))

if (!existsSync(root)) {
  console.log('Aún no existe src/modules; no hay nada que revisar.')
  process.exit(0)
}

const modules = readdirSync(root).filter((n) => statSync(join(root, n)).isDirectory())

const importRe =
  /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* walk(p)
    else if (/\.(ts|tsx)$/.test(name)) yield p
  }
}

// A qué módulo apunta un import (o null si no apunta a ninguno)
function targetModule(file, spec) {
  let abs
  if (spec.startsWith('@/modules/')) abs = join(root, spec.slice('@/modules/'.length))
  else if (spec.startsWith('.')) abs = resolve(dirname(file), spec)
  else return null
  const rel = relative(root, abs)
  if (rel.startsWith('..')) return null
  return rel.split(sep)[0]
}

let errors = 0
for (const mod of modules) {
  for (const file of walk(join(root, mod))) {
    const src = readFileSync(file, 'utf8')
    for (const m of src.matchAll(importRe)) {
      const spec = m[1] ?? m[2] ?? m[3]
      const target = targetModule(file, spec)
      if (target && target !== mod && modules.includes(target)) {
        console.error(`✗ ${relative(process.cwd(), file)}: "${mod}" importa de "${target}" (${spec})`)
        errors++
      }
    }
  }
}

if (errors) {
  console.error(`\n${errors} import(s) entre módulos. Usa core/ o el contrato del módulo.`)
  process.exit(1)
}
console.log('✓ Ningún módulo importa a otro.')