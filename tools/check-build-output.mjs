// Checks a built app/dist before it is published (ADR-0002): it must hold an index page and a
// service worker, no source maps, and only the file types the game ships (SHIPPED_EXTENSIONS in
// app/src/app.ts, the one list; Node 22.18+ imports the .ts file directly).
// Usage: node tools/check-build-output.mjs <dist folder>   (exits 1 on any problem)
import { existsSync, readdirSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { SHIPPED_EXTENSIONS } from '../app/src/app.ts'

const ALLOWED = new Set(SHIPPED_EXTENSIONS.map((ext) => `.${ext}`))
const ALLOWED_NAMES = new Set(['.nojekyll'])

const dist = process.argv[2]
if (!dist || !existsSync(dist)) {
  console.error('usage: node tools/check-build-output.mjs <dist folder>')
  process.exit(1)
}

const problems = []
const files = []
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else files.push(relative(dist, full))
  }
}
walk(dist)

for (const file of files) {
  const name = file.split(/[\\/]/).pop() ?? file
  if (ALLOWED_NAMES.has(name)) continue
  if (file.endsWith('.map')) problems.push(`${file}: source map`)
  else if (!ALLOWED.has(extname(file))) problems.push(`${file}: file type not shipped`)
}
for (const required of ['index.html', 'sw.js', 'manifest.webmanifest']) {
  if (!files.includes(required)) problems.push(`${required}: missing`)
}

if (problems.length > 0) {
  console.error(problems.map((p) => `- ${p}`).join('\n'))
  process.exit(1)
}
console.log(`check-build-output: ${String(files.length)} files, all good`)
