import test from 'node:test'
import assert from 'node:assert/strict'
import { installRetention, retainTerminalHolds, terminalTabsForHolds } from '../src/client/retention.js'

test('the hold filter keeps terminal and lazygit tabs only', () => {
  const tabs = [
    { kind: 'terminal', id: 't1' },
    { kind: 'lazygit', id: 'l1' },
    { kind: 'files', id: 'f1' },
    { kind: 'schedule', id: 's1' },
  ]
  assert.deepEqual(terminalTabsForHolds(tabs).map(tab => tab.id), ['t1', 'l1'])
})

test('retention writes the union after the built-in synchronous subscriber', () => {
  let snapshot = [
    { kind: 'terminal', id: 't1' },
    { kind: 'lazygit', id: 'l1' },
    { kind: 'files', id: 'f1' },
  ]
  const listeners = new Set()
  const calls = []
  const jobs = []
  const ctx = {
    webTerminals: { retainTabs: tabs => { calls.push(tabs.map(tab => tab.id)) } },
    sidebarRight: {
      openTabs: {
        getSnapshot: () => snapshot,
        subscribe: (listener) => {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      },
    },
  }

  const dispose = installRetention(ctx, { schedule: (job) => { jobs.push(job) } })
  assert.equal(calls.length, 0, 'the initial union waits for the microtask seam')
  assert.equal(jobs.length, 1)
  jobs.shift()()
  assert.deepEqual(calls.at(-1), ['t1', 'l1'])

  snapshot = [
    { kind: 'terminal', id: 't1' },
    { kind: 'lazygit', id: 'l2' },
    { kind: 'terminal', id: 't2' },
  ]
  for (const listener of listeners) listener()
  for (const listener of listeners) listener()
  assert.equal(jobs.length, 1, 'layout notifications coalesce')
  jobs.shift()()
  assert.deepEqual(calls.at(-1), ['t1', 'l2', 't2'])

  dispose()
  assert.equal(listeners.size, 0)
  snapshot = []
  assert.equal(jobs.length, 0)
})

test('a direct refresh reasserts lazygit holds after a reconnect', () => {
  let snapshot = [
    { kind: 'terminal', id: 't1' },
    { kind: 'lazygit', id: 'l1' },
    { kind: 'files', id: 'f1' },
  ]
  const calls = []
  const ctx = {
    webTerminals: { retainTabs: tabs => { calls.push(tabs.map(tab => tab.id)) } },
    sidebarRight: { openTabs: { getSnapshot: () => snapshot } },
  }
  retainTerminalHolds(ctx)
  assert.deepEqual(calls, [['t1', 'l1']])
  snapshot = [{ kind: 'lazygit', id: 'l2' }]
  retainTerminalHolds(ctx)
  assert.deepEqual(calls.at(-1), ['l2'])
})
