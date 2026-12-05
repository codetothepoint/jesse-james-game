// Keeps the repository navigable one README at a time (CLAUDE.md, "Layout rules"):
//   1. every folder has a README.md (except the few listed in EXEMPT, with the reason);
//   2. every README.md is linked from the README of the nearest folder above it;
//   3. every other Markdown file is linked from the README of its own folder;
//   4. every relative link in every Markdown file points at something that exists.
// It checks the files git would commit (tracked, or new and not ignored), so ignored output such as
// node_modules/, app/dist/ or __pycache__/ never counts. Hidden folders (.github/, .git/) are not
// checked: the workflows are described in docs/deploy.md and tools/README.md instead.
// Usage: node tools/check-docs.mjs   (from anywhere; exits 1 on any problem)
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// Not checked: files that ship exactly as they are.
const SKIP = [
  // Everything in public/ is copied into the build, so a README there would ship (app/README.md).
  'app/public',
]

// Checked, but need no README of their own: the parent README describes them.
const EXEMPT = new Set([
  'app/tests/unit', // app/tests/README.md
  'app/tests/e2e', // app/tests/README.md
  'docs/prior-art/spike/src', // docs/prior-art/spike/README.md (frozen copy)
  'docs/prior-art/spike/tools', // ditto
  'docs/prior-art/spike/stills', // ditto
])

const skipped = (path) =>
  path.split('/').some((part) => part.startsWith('.')) ||
  SKIP.some((s) => path === s || path.startsWith(`${s}/`))

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
  cwd: ROOT,
  encoding: 'utf8',
})
  .split('\0')
  .filter((f) => f !== '' && existsSync(resolve(ROOT, f)) && !skipped(f))

const fileSet = new Set(files)
const folders = new Set([''])
for (const file of files) {
  for (let dir = posix.dirname(file); dir !== '.'; dir = posix.dirname(dir)) folders.add(dir)
}
const readmeOf = (dir) => (dir === '' ? 'README.md' : `${dir}/README.md`)
const markdown = files.filter((f) => f.endsWith('.md'))
const problems = []

// Relative link targets in a Markdown file (inline and reference-style), as repository paths,
// outside fenced code blocks and inline code.
function links(file) {
  const text = readFileSync(resolve(ROOT, file), 'utf8')
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, '')
    .replace(/`[^`\n]*`/g, '')
  const raw = [
    ...[...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)].map((m) => m[1]),
    ...[...text.matchAll(/^ {0,3}\[[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/gm)].map((m) => m[1]),
  ]
  const found = []
  for (const target of raw) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#')) continue
    const path = decodeURIComponent(target.split('#')[0])
    found.push(posix.normalize(posix.join(posix.dirname(file), path)).replace(/\/$/, ''))
  }
  return found
}

const exists = (path) => fileSet.has(path) || folders.has(path) || existsSync(resolve(ROOT, path))

// 4. Links resolve.
const linkTargets = new Map()
for (const file of markdown) {
  const targets = links(file)
  linkTargets.set(file, targets)
  for (const target of targets) {
    if (!exists(target)) problems.push(`${file}: broken link to ${target}`)
  }
}

const linksTo = (from, path) => {
  const targets = linkTargets.get(from) ?? []
  return targets.includes(path) || (path.endsWith('/README.md') && targets.includes(posix.dirname(path)))
}

// 1. Every folder has a README.
for (const dir of folders) {
  if (dir === '' || EXEMPT.has(dir)) continue
  if (!fileSet.has(readmeOf(dir))) problems.push(`${dir}/: no README.md`)
}

// 2. Every README is linked from the nearest README above it.
for (const dir of folders) {
  if (dir === '' || !fileSet.has(readmeOf(dir))) continue
  let parent = posix.dirname(dir)
  if (parent === '.') parent = ''
  while (parent !== '' && !fileSet.has(readmeOf(parent))) {
    parent = posix.dirname(parent)
    if (parent === '.') parent = ''
  }
  if (!linksTo(readmeOf(parent), readmeOf(dir))) {
    problems.push(`${readmeOf(parent)}: does not link to ${readmeOf(dir)}`)
  }
}

// 3. Every other Markdown file is linked from its own folder's README.
for (const file of markdown) {
  if (posix.basename(file) === 'README.md') continue
  let dir = posix.dirname(file)
  if (dir === '.') dir = ''
  if (!fileSet.has(readmeOf(dir))) continue // reported by rule 1, or an EXEMPT folder
  if (!linksTo(readmeOf(dir), file)) problems.push(`${readmeOf(dir)}: does not link to ${file}`)
}

if (problems.length > 0) {
  console.error(problems.map((p) => `- ${p}`).join('\n'))
  console.error(`\ncheck-docs: ${String(problems.length)} problem(s)`)
  process.exit(1)
}
console.log(
  `check-docs: ${String(folders.size)} folders, ${String(markdown.length)} Markdown files, all good`,
)
