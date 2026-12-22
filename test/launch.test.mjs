import test from 'node:test'
import assert from 'node:assert/strict'
import { chmodSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import {
  MISSING_BINARY_EXIT,
  buildLaunchCommand,
  clearLaunchMarker,
  hasLaunchMarker,
  launchMarkerKey,
  setLaunchMarker,
  shQuote,
} from '../src/client/launch.js'

function executable(path, body) {
  writeFileSync(path, body)
  chmodSync(path, 0o755)
}

/** A PATH containing a POSIX sh and optionally a fake lazygit. */
function shPath(dir, { lazygit = false } = {}) {
  const bin = join(dir, 'bin')
  mkdirSync(bin)
  symlinkSync('/bin/sh', join(bin, 'sh'))
  if (lazygit) {
    executable(join(bin, 'lazygit'), '#!/bin/sh\nprintf "fallback\\n"\n')
  }
  return bin
}

function run(command, path) {
  return spawnSync('/bin/sh', ['-c', command], {
    encoding: 'utf8',
    env: { PATH: path, HOME: path },
  })
}

test('shQuote protects single quotes and spaces', () => {
  assert.equal(shQuote("a b'c"), "'a b'\\''c'")
})

test('the launch command prefers a bundled binary with spaces and apostrophes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-lazygit-launch-'))
  try {
    const awkward = join(dir, "lazy git's dir")
    mkdirSync(awkward)
    const binary = join(awkward, 'lazygit')
    executable(binary, '#!/bin/sh\nprintf "bundled\\n"\n')
    const path = shPath(dir)
    const result = run(buildLaunchCommand(binary), path)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, 'bundled\n')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the launch command falls back to lazygit on PATH', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-lazygit-launch-'))
  try {
    const path = shPath(dir, { lazygit: true })
    const result = run(buildLaunchCommand(null), path)
    assert.equal(result.status, 0, result.stderr)
    assert.equal(result.stdout, 'fallback\n')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('both missing sources end with the reserved exit code', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-lazygit-launch-'))
  try {
    const path = shPath(dir)
    const result = run(buildLaunchCommand(''), path)
    assert.equal(result.status, MISSING_BINARY_EXIT)
    assert.match(result.stderr, /lazygit not found/u)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('the launch marker survives reloads and can be cleared after a failed write', () => {
  const values = new Map()
  const storage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value) },
    removeItem: (key) => { values.delete(key) },
  }
  assert.equal(launchMarkerKey('terminal-1'), 'dsh.lazygit.launched.v1.terminal-1')
  assert.equal(hasLaunchMarker('terminal-1', storage), false)
  setLaunchMarker('terminal-1', storage)
  assert.equal(hasLaunchMarker('terminal-1', storage), true)
  clearLaunchMarker('terminal-1', storage)
  assert.equal(hasLaunchMarker('terminal-1', storage), false)
})

test('storage failures do not break launching', () => {
  const storage = {
    getItem: () => { throw new Error('denied') },
    setItem: () => { throw new Error('denied') },
    removeItem: () => { throw new Error('denied') },
  }
  assert.equal(hasLaunchMarker('terminal-2', storage), false)
  assert.doesNotThrow(() => setLaunchMarker('terminal-2', storage))
  assert.doesNotThrow(() => clearLaunchMarker('terminal-2', storage))
})
