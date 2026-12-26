import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import { buildRelease } from '../scripts/release-notes.mjs'

const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8')

test('the 0.1.0 changelog produces release notes', () => {
  const release = buildRelease(changelog, '0.1.0')
  assert.equal(release.tag_name, 'v0.1.0')
  assert.equal(release.name, 'v0.1.0 — Initial release')
  assert.equal(release.prerelease, false)
  assert.match(release.body, /A \*\*Lazygit\*\* card/)
  assert.match(release.body, /dsh plugin --profile web add dsh-lazygit@0\.1\.0/)
  assert.doesNotMatch(release.body, /Fork release/)
})

test('the 0.2.2 changelog produces release notes', () => {
  const release = buildRelease(changelog, '0.2.2')
  assert.equal(release.tag_name, 'v0.2.2')
  assert.equal(release.name, 'v0.2.2 — DSH Plugin listing and README polish')
  assert.equal(release.prerelease, false)
  assert.match(release.body, /DSH Plugin Marketplace listing statement/)
  assert.match(release.body, /Point the npm `repository` field at the GitHub mirror/)
  assert.match(release.body, /dsh plugin --profile web add dsh-lazygit@0\.2\.2/)
})

test('the 0.2.1 changelog produces release notes', () => {
  const release = buildRelease(changelog, '0.2.1')
  assert.equal(release.tag_name, 'v0.2.1')
  assert.equal(release.name, 'v0.2.1 — Scaled plugin icon')
  assert.equal(release.prerelease, false)
  assert.match(release.body, /icon metadata error/)
  assert.match(release.body, /dsh plugin --profile web add dsh-lazygit@0\.2\.1/)
})

test('the 0.2.0 changelog produces release notes', () => {
  const release = buildRelease(changelog, '0.2.0')
  assert.equal(release.tag_name, 'v0.2.0')
  assert.equal(release.name, 'v0.2.0 — Info tab, lazygit 0.69.0 and updater guard')
  assert.equal(release.prerelease, false)
  assert.match(release.body, /An \*\*info segment\*\*/)
  assert.match(release.body, /official release checksums/)
  assert.match(release.body, /update checks and status update key/)
  assert.match(release.body, /dsh plugin --profile web add dsh-lazygit@0\.2\.0/)
})

test('a version without a changelog section still produces a release', () => {
  const release = buildRelease(changelog, '9.9.9')
  assert.equal(release.tag_name, 'v9.9.9')
  assert.match(release.body, /Release of dsh-lazygit 9\.9\.9/)
  assert.doesNotMatch(release.name, /Release of/)
})
