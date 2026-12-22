/** Shell quoting and the one-time launch marker for a lazygit terminal. */

/** Reserve this exit code for "no lazygit executable was found". */
export const MISSING_BINARY_EXIT = 125

/**
 * Quote a value for a POSIX shell.
 * @param {string} value - raw argument.
 * @returns {string} single-quoted argument.
 */
export function shQuote(value) {
  return `'${String(value).replaceAll("'", "'\\''")}'`
}

/**
 * Build the command sent to the Session's shell after the terminal connects.
 * It runs through a fresh `sh`, so the user's shell may be bash, zsh or fish.
 * The bundled path is a positional argument, never interpolated into shell
 * syntax.
 * @param {string | null | undefined} bundledPath - verified binary path, if any.
 * @returns {string} the command, without a trailing Enter.
 */
export function buildLaunchCommand(bundledPath) {
  const path = typeof bundledPath === 'string' ? bundledPath : ''
  const probe = [
    'if [ -n "$1" ] && [ -x "$1" ]; then exec "$1"; fi',
    'if command -v lazygit >/dev/null 2>&1; then exec lazygit; fi',
    'printf "%s\\n" "lazygit not found" >&2',
    `exit ${MISSING_BINARY_EXIT}`,
  ].join('; ')
  return `exec sh -c ${shQuote(probe)} dsh-lazygit ${shQuote(path)}`
}

/** @param {string} terminalId - Host terminal identity. */
export function launchMarkerKey(terminalId) {
  return `dsh.lazygit.launched.v1.${terminalId}`
}

/**
 * Whether a command was already sent for this terminal.
 * @param {string} terminalId - Host terminal identity.
 * @param {Storage | undefined} [storage] - browser storage; omitted means localStorage.
 * @returns {boolean}
 */
export function hasLaunchMarker(terminalId, storage = globalThis.localStorage) {
  try {
    return storage?.getItem(launchMarkerKey(terminalId)) === '1'
  } catch {
    return false
  }
}

/**
 * Remember that a launch command was sent. Storage failures are harmless: the
 * live component also guards with a ref, and DSH's own bindings need storage
 * to restore terminals anyway.
 * @param {string} terminalId - Host terminal identity.
 * @param {Storage | undefined} [storage] - browser storage.
 */
export function setLaunchMarker(terminalId, storage = globalThis.localStorage) {
  try {
    storage?.setItem(launchMarkerKey(terminalId), '1')
  } catch {
    // The process stays correct; only a rare reload can send the command twice.
  }
}

/**
 * Undo a marker after a failed write.
 * @param {string} terminalId - Host terminal identity.
 * @param {Storage | undefined} [storage] - browser storage.
 */
export function clearLaunchMarker(terminalId, storage = globalThis.localStorage) {
  try {
    storage?.removeItem(launchMarkerKey(terminalId))
  } catch {
    // ignore
  }
}
