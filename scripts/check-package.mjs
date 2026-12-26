#!/usr/bin/env node
/** Verify the packed artifact, its executable bits and the pinned binaries. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { readFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const manifest = JSON.parse(readFileSync(join(root, 'bin', 'lazygit', 'manifest.json'), 'utf8'))
const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const cache = join(tmpdir(), 'dsh-lazygit-npm-cache')
mkdirSync(cache, { recursive: true })

const raw = execFileSync(
  process.platform === 'win32' ? 'npm.cmd' : 'npm',
  ['pack', '--dry-run', '--json', '--ignore-scripts'],
  {
    cwd: root,
    env: { ...process.env, npm_config_cache: cache, npm_config_update_notifier: 'false' },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  },
)
const parsed = JSON.parse(raw)
const packed = Array.isArray(parsed) ? parsed[0] : Object.values(parsed)[0]
assert.equal(packed.name, 'dsh-lazygit')
assert.equal(packed.version, packageJson.version)
assert.ok(packed.unpackedSize < 60 * 1024 * 1024, 'unexpected package growth')

const files = new Map(packed.files.map(file => [file.path, file]))
for (const required of [
  'package.json',
  'README.md',
  'LICENSE',
  'CHANGELOG.md',
  'THIRD_PARTY_NOTICES.md',
  'cordis.patch.yml',
  'assets/lazygit.png',
  'assets/lazygit-icon.png',
  'assets/lazygit-mark.png',
  'assets/lazygit_hero.jpeg',
  'assets/lazygit-screenshot.png',
  'icon.svg',
  'locale/en.json',
  'locale/de.json',
  'docs/DETAIL.md',
  'docs/DETAIL.de.md',
  'lib/index.js',
  'lib/client.js',
  'bin/lazygit/manifest.json',
  'bin/lazygit/lazygit-override.yml',
  `bin/lazygit/${manifest.version}/LICENSE`,
  `bin/lazygit/${manifest.version}/linux-x64/lazygit`,
  `bin/lazygit/${manifest.version}/linux-arm64/lazygit`,
  'LICENSES/lazygit-MIT.txt',
]) {
  assert.ok(files.has(required), `missing from package: ${required}`)
}
for (const path of files.keys()) {
  assert.ok(!path.startsWith('AGENTS.d/'), 'private knowledge leaked into package')
  assert.ok(!path.startsWith('node_modules/'), 'node_modules leaked into package')
}

const expectedMachine = { 'linux-x64': 62, 'linux-arm64': 183 }
for (const [key, entry] of Object.entries(manifest.assets)) {
  const packedFile = files.get(`bin/lazygit/${manifest.version}/${key}/lazygit`)
  assert.ok(packedFile, `missing binary ${key}`)
  assert.equal(packedFile.mode & 0o111, 0o111, `${key} lost its executable bit`)
  assert.equal(packedFile.size, entry.size, `${key} size differs from the manifest`)

  const binary = readFileSync(join(root, 'bin', 'lazygit', manifest.version, key, 'lazygit'))
  assert.match(binary.subarray(0, 4).toString('hex'), /^7f454c46$/u, `${key} is not ELF`)
  assert.equal(binary.readUInt16LE(18), expectedMachine[key], `${key} has the wrong ELF machine`)
  assert.equal(createHash('sha256').update(binary).digest('hex'), entry.sha256, `${key} checksum differs`)
}

assert.equal(packageJson.exports?.['./icon'], packageJson.icon, 'the ./icon export must match the package icon')
const iconFile = readFileSync(join(root, packageJson.icon.replace(/^\.\//u, '')))
assert.ok(iconFile.length <= 256 * 1024, 'the package icon must stay within the DSH 256 KiB limit')

assert.equal(
  packageJson.repository?.url,
  'git+https://github.com/pvlb-dev/dsh-lazygit.git',
  'the npm repository must resolve to the GitHub mirror',
)
assert.ok(
  Array.isArray(packageJson.keywords) && packageJson.keywords.includes('dsh-plugin'),
  'the dsh-plugin keyword is required',
)
const readme = readFileSync(join(root, 'README.md'), 'utf8')
assert.match(
  readme,
  /This project authorizes \[DSH Plugin\]\(https:\/\/dsh-plugin\.org\/\) to list this repository and display its plugin information\./u,
  'the README listing statement is required',
)

const client = readFileSync(join(root, 'lib', 'client.js'), 'utf8')
assert.match(client, /window\.__ModuleLoader__\.load\(\{/u)
assert.match(client, /id: "dsh-lazygit"/u)
assert.match(client, /factory: \(require\) => \{/u)
assert.doesNotMatch(client, /require\("@deepseek-ai\//u, 'the Client must not require a DSH package')
assert.ok(client.includes(packageJson.version), 'the Client must carry the delivered plugin version')
assert.ok(client.includes(manifest.version), 'the Client must carry the delivered lazygit version')
assert.doesNotMatch(client, /__DSH_LAZYGIT_(?:BUNDLED_)?VERSION__/u, 'version defines must be substituted')

const host = readFileSync(join(root, 'lib', 'index.js'), 'utf8')
assert.match(host, /export \{[\s\S]*\bapply\b/u)
assert.match(host, /PACKAGE_ROOT = fileURLToPath\(new URL\("\.\.\/", import\.meta\.url\)\)/u)

console.log(`verified ${packed.filename}: ${packed.files.length} files, ${packed.size} bytes packed, ${packed.unpackedSize} bytes unpacked`)
