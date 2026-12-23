#!/usr/bin/env node
/**
 * Public-tree leak scanner (fails closed).
 *
 * The npm package, the public source tree and the GitHub mirror must not carry
 * private development context. This scans the package and product files for
 * developer-specific home paths, SSH paths, credential literals, private keys
 * and obviously tracked private knowledge.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const TARGETS = [
  'lib',
  'src',
  'test',
  'scripts',
  'bin',
  'locale',
  'docs',
  'LICENSES',
  '.forgejo/workflows',
  'cordis.patch.yml',
  'icon.svg',
  'package.json',
  'package-lock.json',
  'README.md',
  'AGENTS.md',
  'LICENSE',
  'CHANGELOG.md',
  'THIRD_PARTY_NOTICES.md',
]
const TEXT_EXTENSIONS = new Set([
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.ts',
  '.tsx',
  '.json',
  '.yml',
  '.yaml',
  '.md',
  '.txt',
  '.css',
  '.sh',
  '.svg',
])

const checks = [
  { name: 'developer home path', pattern: /\/home\/(?!user\b)[A-Za-z0-9._-]+\//u },
  { name: 'macOS home path', pattern: /\/Users\/[A-Za-z0-9._-]+\//u },
  { name: 'Windows home path', pattern: /[A-Za-z]:\\Users\\[^\\\s]+\\/u },
  { name: 'SSH path', pattern: /~\/\.ssh\//u },
  { name: 'private key block', pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/u },
  { name: 'GitHub token literal', pattern: /\bgh[pousr]_[A-Za-z0-9]{30,}/u },
  { name: 'GitLab token literal', pattern: /\bglpat-[A-Za-z0-9_-]{20,}/u },
  { name: 'npm token literal', pattern: /\bnpm_[A-Za-z0-9]{30,}/u },
  { name: 'AWS access key literal', pattern: /\bAKIA[0-9A-Z]{16}\b/u },
]

function walk(target) {
  const absolute = join(root, target)
  let stat
  try { stat = statSync(absolute) } catch { return [] }
  if (stat.isFile()) return [absolute]
  if (!stat.isDirectory()) return []
  return readdirSync(absolute).flatMap((entry) => {
    if (entry === 'node_modules' || entry.startsWith('.')) return []
    return walk(join(target, entry))
  })
}

const findings = []

const tracked = execFileSync('git', ['ls-files', 'AGENTS.d'], { cwd: root, encoding: 'utf8' }).trim()
if (tracked) {
  findings.push(`AGENTS.d is tracked in the product repository: ${tracked.split('\n').join(', ')}`)
}

for (const target of TARGETS) {
  for (const file of walk(target)) {
    if (!TEXT_EXTENSIONS.has(extname(file))) continue
    const relativePath = relative(root, file)
    const lines = readFileSync(file, 'utf8').split('\n')
    lines.forEach((line, index) => {
      for (const check of checks) {
        if (check.pattern.test(line)) {
          findings.push(`${relativePath}:${index + 1}: ${check.name}`)
        }
      }
    })
  }
}

if (findings.length === 0) {
  console.log('leak-scan: clean')
  process.exit(0)
}

console.error('leak-scan: potential leaks found in the public tree:')
for (const finding of findings) console.error(`  ${finding}`)
process.exit(1)
