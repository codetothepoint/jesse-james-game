// Keeps the repository navigable one README at a time (CLAUDE.md, "Layout rules"):
//   1. every folder has a README.md (except the few listed in EXEMPT, with the reason);
//   2. every README.md is linked from the README of the nearest folder above it;
//   3. every relative link in every Markdown file points at something that exists.
// Usage: node tools/check-docs.mjs   (from anywhere; exits 1 on any problem)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// Not walked at all: tool output, dependencies, hidden folders, files that ship as they are.
const SKIP = new Set([
  'node_modules',
  'app/dist',
  'app/coverage',
  'app/playwright-report',
  'app/test-results',
  // Everything in public/ is copied into the build, so a README there would ship (app/README.md).
  'app/public',
])

// Walked, but need no README of their own: the parent README describes them.
const EXEMPT = new Set([
  'app/tests/unit', // app/tests/README.md
  'app/tests/e2e', // app/tests/README.md
  'docs/prior-art/spike/src', // docs/prior-art/spike/README.md (frozen copy)
  'docs/prior-art/spike/tools', // ditto
  'docs/prior-art/spike/stills', // ditto
])

const rel = (p) => relative(ROOT, p).split(sep).join('/')
const problems = []
const folders = []
const markdown = []

function walk(dir) {
  const r = rel(dir)
  if (SKIP.has(r)) return
  folders.push(dir)
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
    const full = join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (entry.name.endsWith('.md')) markdown.push(full)
  }
}
walk(ROOT)

// Relative link targets in a Markdown file, outside fenced code blocks and inline code.
function links(file) {
  const text = readFileSync(file, 'utf8')
    .replace(/^```[\s\S]*?^```/gm, '')
    .replace(/`[^`\n]*`/g, '')
  const found = []
  for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = match[1]
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#')) continue
    found.push(target.split('#')[0])
  }
  return found
}

// 3. Links resolve.
const linkTargets = new Map()
for (const file of markdown) {
  const targets = links(file).map((t) => resolve(dirname(file), decodeURIComponent(t)))
  linkTargets.set(file, targets)
  for (const target of targets) {
    if (!existsSync(target)) problems.push(`${rel(file)}: broken link to ${rel(target)}`)
  }
}

// 1. Every folder has a README.
for (const dir of folders) {
  if (dir === ROOT || EXEMPT.has(rel(dir))) continue
  if (!existsSync(join(dir, 'README.md'))) problems.push(`${rel(dir)}/: no README.md`)
}

// 2. Every README is linked from the nearest README above it.
for (const dir of folders) {
  const readme = join(dir, 'README.md')
  if (dir === ROOT || !existsSync(readme)) continue
  let parent = dirname(dir)
  while (parent !== ROOT && !existsSync(join(parent, 'README.md'))) parent = dirname(parent)
  const parentReadme = join(parent, 'README.md')
  const targets = linkTargets.get(parentReadme) ?? []
  const linked = targets.some((t) => t === readme || (t === dir && statSync(t).isDirectory()))
  if (!linked) problems.push(`${rel(parentReadme)}: does not link to ${rel(readme)}`)
}

if (problems.length > 0) {
  console.error(problems.map((p) => `- ${p}`).join('\n'))
  console.error(`\ncheck-docs: ${String(problems.length)} problem(s)`)
  process.exit(1)
}
console.log(`check-docs: ${String(folders.length)} folders, ${String(markdown.length)} Markdown files, all good`)
