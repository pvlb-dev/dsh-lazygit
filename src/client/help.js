/** The shortcuts the plugin advertises and the explanations behind them. */

/**
 * The capabilities shown as hints below the terminal. They are lazygit 0.68.0
 * defaults plus a pointer to lazygit's own `?` help, not a copy of its complete
 * context-sensitive keymap.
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
  { id: 'help', keys: ['?'] },
]

/** The order used by the strip below the terminal. */
export const STRIP_IDS = SHORTCUTS.map(shortcut => shortcut.id)
