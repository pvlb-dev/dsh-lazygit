/** Keep terminal-like tabs in the one window-hold set DSH exposes. */

/** Tab kinds whose bodies own a webTerminals view. */
export const TERMINAL_LIKE_KINDS = Object.freeze(new Set(['terminal', 'lazygit']))

/**
 * Select the tabs whose terminals need a window hold.
 * @param {readonly { kind: string }[]} tabs - all open sidebar tabs.
 * @returns {readonly object[]} tabs for webTerminals.retainTabs.
 */
export function terminalTabsForHolds(tabs) {
  return tabs.filter(tab => TERMINAL_LIKE_KINDS.has(tab.kind))
}

/**
 * Write the shared hold set immediately. Used after a lazygit view exists (its
 * binding is created inside webTerminals.view) and before a manual reconnect,
 * where the one-shot startup reconciliation can lose a race with a late core
 * provider write.
 * @param {{ webTerminals: { retainTabs: Function }, sidebarRight: { openTabs: { getSnapshot: Function } } }} ctx
 */
export function retainTerminalHolds(ctx) {
  ctx.webTerminals.retainTabs(terminalTabsForHolds(ctx.sidebarRight.openTabs.getSnapshot()))
}

/**
 * Install the shared retention reconciliation.
 *
 * `webTerminals.retainTabs` replaces the whole set. The built-in terminal
 * provider calls it synchronously on the same layout store; scheduling our
 * union in a microtask makes it the final write. This is intentionally a small
 * adapter around public APIs.
 *
 * We do not clear the holds on plugin disposal: the built-in provider owns the
 * same set, and a second terminal-backed plugin may be adding its kinds. The
 * terminal controller releases the Host streams when the client or session
 * goes away.
 *
 * @param {{ webTerminals: { retainTabs: Function }, sidebarRight: { openTabs: { subscribe: Function, getSnapshot: Function } } }} ctx
 * @param {{ schedule?: (fn: () => void) => void }} [options]
 * @returns {() => void} unsubscribe.
 */
export function installRetention(ctx, { schedule = queueMicrotask } = {}) {
  let disposed = false
  let scheduled = false
  const reconcile = () => {
    if (disposed || scheduled) return
    scheduled = true
    schedule(() => {
      scheduled = false
      if (disposed) return
      try {
        retainTerminalHolds(ctx)
      } catch {
        // A disposing sidebar can reject the reconcile; the next layout change retries.
      }
    })
  }
  const unsubscribe = ctx.sidebarRight.openTabs.subscribe(reconcile)
  reconcile()
  return () => {
    disposed = true
    unsubscribe()
  }
}
