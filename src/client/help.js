/** The shortcuts the plugin advertises and the explanations behind them. */

/**
 * Ten defaults from lazygit 0.68.0. They are deliberately a small quick
 * reference, not a copy of lazygit's complete context-sensitive keymap.
 */
export const SHORTCUTS = [
  { id: 'panels', keys: ['Tab'] },
  { id: 'move', keys: ['j', 'k'] },
  { id: 'open', keys: ['Enter'] },
  { id: 'stage', keys: ['Space'] },
  { id: 'stageAll', keys: ['a'] },
  { id: 'commit', keys: ['c'] },
  { id: 'pull', keys: ['p'] },
  { id: 'push', keys: ['P'] },
  { id: 'discard', keys: ['d'] },
  { id: 'quit', keys: ['q'] },
]

/** The order used by the strip below the terminal. */
export const STRIP_IDS = SHORTCUTS.map(shortcut => shortcut.id)

/** Short explanations of what the main operations change. */
export const ACTIONS = ['stage', 'commit', 'sync', 'discard', 'quit']
