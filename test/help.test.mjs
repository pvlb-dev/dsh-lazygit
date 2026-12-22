import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ACTIONS, SHORTCUTS, STRIP_IDS } from '../src/client/help.js'
import { de, en } from '../src/client/locales.js'

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..')

test('both UI locales have identical, non-empty keys', () => {
  assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort())
  for (const key of Object.keys(en)) {
    assert.equal(typeof en[key], 'string')
    assert.equal(typeof de[key], 'string')
    assert.notEqual(en[key].trim(), '')
    assert.notEqual(de[key].trim(), '')
  }
})

test('the strip has ten unique shortcuts and every one is explainable', () => {
  assert.equal(STRIP_IDS.length, 10)
  assert.equal(SHORTCUTS.length, 10)
  assert.equal(new Set(STRIP_IDS).size, 10)
  for (const shortcut of SHORTCUTS) {
    assert.ok(shortcut.keys.length > 0)
    for (const key of ['label', 'detail']) {
      const id = `shortcut.${shortcut.id}.${key}`
      assert.ok(id in en, id)
      assert.ok(id in de, id)
    }
  }
})

test('every advertised action has copy in both locales', () => {
  for (const action of ACTIONS) {
    for (const key of ['label', 'detail']) {
      assert.ok(`action.${action}.${key}` in en)
      assert.ok(`action.${action}.${key}` in de)
    }
  }
})

test('literal copy keys used by the Client exist in both locales', () => {
  const files = ['Panel.jsx', 'TerminalScreen.jsx']
  const used = new Set()
  for (const file of files) {
    const source = readFileSync(join(root, 'src', 'client', file), 'utf8')
    for (const match of source.matchAll(/\bt\('([^']+)'/gu)) used.add(match[1])
  }
  for (const key of used) {
    assert.ok(key in en, `en missing ${key}`)
    assert.ok(key in de, `de missing ${key}`)
  }
})

test('the plugin-manager metadata points at existing detail documents', () => {
  for (const locale of ['en', 'de']) {
    const meta = JSON.parse(readFileSync(join(root, 'locale', `${locale}.json`), 'utf8')).meta
    assert.equal(meta.title, 'Lazygit')
    assert.ok(meta.description.length > 20)
    assert.doesNotThrow(() => readFileSync(join(root, meta.detail)))
  }
})
