/** Right-sidebar lazygit panel, its states and its localized help. */
import { useEffect, useRef, useState } from 'react'
import { SHORTCUTS, STRIP_IDS } from './help.js'
import { LazygitIcon } from './icons.jsx'
import {
  MISSING_BINARY_EXIT,
  buildLaunchCommand,
  clearLaunchMarker,
  hasLaunchMarker,
  setLaunchMarker,
} from './launch.js'
import { loadStatus, peekStatus } from './status.js'
import { TerminalScreen } from './TerminalScreen.jsx'

const shortcutById = new Map(SHORTCUTS.map(shortcut => [shortcut.id, shortcut]))

/**
 * Outer panel: resolve the Host's binary status before a terminal is allocated,
 * so an unsupported platform never leaves a dead shell behind.
 * @param {any} props - slot props and injected hooks.
 */
export function LazygitPanel(props) {
  const { t } = props
  const [status, setStatus] = useState(() => peekStatus() ?? null)
  useEffect(() => {
    if (status !== null) return
    let alive = true
    void loadStatus().then((next) => { if (alive) setStatus(next) })
    return () => { alive = false }
  }, [status])

  if (status === null) {
    return (
      <section className="dsh-lazygit" data-dsh-lazygit>
        <div className="dsh-lazygit-state" role="status">{t('loadingStatus')}</div>
      </section>
    )
  }
  if (status.platform === 'win32') {
    return (
      <section className="dsh-lazygit" data-dsh-lazygit>
        <div className="dsh-lazygit-state">
          <h2 className="dsh-lazygit-heading">{t('unsupportedTitle')}</h2>
          <p className="dsh-lazygit-copy">{t('unsupportedBody')}</p>
        </div>
      </section>
    )
  }
  return <LazygitTerminal {...props} status={status} />
}

/**
 * A mounted terminal occurrence plus help.
 * @param {any} props
 */
function LazygitTerminal({ t, useTabInfo, useTheme, useTerminal, view, refreshHolds, status }) {
  const { tab } = useTabInfo()
  const theme = useTheme(value => value)
  const model = view(tab.id)
  const state = useTerminal(tab.id) ?? { phase: 'idle', writable: false }
  const launchAttempted = useRef(false)
  const holdRefresh = useRef(refreshHolds)

  holdRefresh.current = refreshHolds

  useEffect(() => {
    // The binding exists by now; re-assert the shared hold after any late core
    // reconciliation, then attach. This is what makes a reload reconnect.
    holdRefresh.current()
    return model.mount()
  }, [model])

  useEffect(() => {
    if (launchAttempted.current) return
    if (state.phase !== 'connected' || !state.writable || state.info?.state !== 'running') return
    const terminalId = model.id
    if (terminalId === undefined) return
    if (hasLaunchMarker(terminalId)) {
      launchAttempted.current = true
      return
    }
    launchAttempted.current = true
    setLaunchMarker(terminalId)
    try {
      model.write(`${buildLaunchCommand(status.path)}\r`, false)
    } catch {
      clearLaunchMarker(terminalId)
      launchAttempted.current = false
    }
  }, [state.phase, state.writable, state.info?.state, model, status.path])

  const missingBinary = state.info?.state === 'exited' && state.info.exitCode === MISSING_BINARY_EXIT
  const missingTerminal = state.issue === 'missingTerminal'
  const ended = state.info?.state === 'exited' || state.phase === 'closed'
  const retry = !ended && (state.phase === 'failed' || state.phase === 'disconnected')
  const readOnly = state.phase === 'connected' && state.info?.state === 'running' && !state.writable
  const issue = issueText(state.issue, t)
  const statusText = terminalStatus(state, t)
  const error = state.phase === 'disconnected' || state.issue === 'missingTerminal'
    ? undefined
    : issue ?? state.error ?? state.info?.error

  const reopen = () => { tab.actions.openTab('lazygit', { replaceTab: true }) }
  const retryTerminal = () => {
    holdRefresh.current()
    if (state.info === undefined) void model.refresh()
    else model.connect()
  }

  return (
    <section className="dsh-lazygit" data-dsh-lazygit>
      <div className="dsh-lazygit-main">
        {missingBinary
          ? <MissingBinary t={t} status={status} onReopen={reopen} />
          : missingTerminal
            ? (
              <div className="dsh-lazygit-state" role="alert">
                <p className="dsh-lazygit-copy">{t('terminal.missingTerminal')}</p>
                <button type="button" className="dsh-lazygit-button primary" onClick={reopen}>
                  {t('terminal.reopen')}
                </button>
              </div>
            )
            : <>
              {(statusText !== undefined || retry || readOnly || ended) && (
                <div className="dsh-lazygit-status" role="status">
                  <span>{statusText}</span>
                  {readOnly && (
                    <>
                      <span>{t('terminal.readonly')}</span>
                      <button type="button" className="dsh-lazygit-button" onClick={() => { model.connect() }}>
                        {t('terminal.control')}
                      </button>
                    </>
                  )}
                  {retry && (
                    <button type="button" className="dsh-lazygit-button" onClick={retryTerminal}>
                      {state.info === undefined ? t('terminal.retry') : t('terminal.reconnect')}
                    </button>
                  )}
                  {ended && (
                    <button type="button" className="dsh-lazygit-button primary" onClick={reopen}>
                      {t('terminal.reopen')}
                    </button>
                  )}
                </div>
              )}
              {state.info !== undefined && (
                <TerminalScreen
                  state={state}
                  model={model}
                  visible={tab.visible}
                  label={t('title')}
                  theme={theme}
                />
              )}
              {error !== undefined && <p className="dsh-lazygit-error" role="alert">{error}</p>}
            </>}
      </div>
      <ShortcutStrip t={t} />
    </section>
  )
}

/**
 * The compact strip of shortcut hints, including the `?` help hint.
 * @param {{ t: any }} props
 */
function ShortcutStrip({ t }) {
  return (
    <div className="dsh-lazygit-helpbar">
      <div className="dsh-lazygit-strip" role="group" aria-label={t('shortcuts.aria')}>
        {STRIP_IDS.map((id) => {
          const shortcut = shortcutById.get(id)
          if (shortcut === undefined) return null
          return (
            <span
              key={id}
              className="dsh-lazygit-chip"
              title={t(`shortcut.${id}.detail`)}
            >
              <span className="dsh-lazygit-keys">
                {shortcut.keys.map(key => <kbd key={key}>{key}</kbd>)}
              </span>
              <span>{t(`shortcut.${id}.label`)}</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

/**
 * The panel state after the shell ended because neither bundled nor PATH
 * lazygit exists.
 * @param {{ t: any, status: any, onReopen: () => void }} props
 */
function MissingBinary({ t, status, onReopen }) {
  const [copied, setCopied] = useState(false)
  const command = status?.installHint ?? null
  const copy = async () => {
    if (command === null) return
    try {
      await navigator.clipboard.writeText(command)
      setCopied(true)
    } catch {
      // The command is still selectable text.
    }
  }
  return (
    <div className="dsh-lazygit-state" role="alert">
      <LazygitIcon size={32} />
      <h2 className="dsh-lazygit-heading">{t('terminal.missingBinaryTitle')}</h2>
      <p className="dsh-lazygit-copy">{t('terminal.missingBinaryBody')}</p>
      {command === null
        ? <p className="dsh-lazygit-copy">{t('terminal.missingBinaryGeneric')}</p>
        : <pre className="dsh-lazygit-command"><code>{command}</code></pre>}
      <div className="dsh-lazygit-actions-row">
        {command !== null && (
          <button type="button" className="dsh-lazygit-button" onClick={() => { void copy() }}>
            {copied ? t('terminal.copied') : t('terminal.copyCommand')}
          </button>
        )}
        <button type="button" className="dsh-lazygit-button primary" onClick={onReopen}>
          {t('terminal.reopen')}
        </button>
      </div>
    </div>
  )
}

/**
 * Map a TerminalView issue to a localized message.
 * @param {string | undefined} issue
 * @param {any} t
 * @returns {string | undefined}
 */
function issueText(issue, t) {
  switch (issue) {
    case 'terminalLimit': return t('terminal.limit')
    case 'inputFull': return t('terminal.inputFull')
    case 'attachmentEnded': return t('terminal.attachmentEnded')
    case 'invalidOutput': return t('terminal.invalidOutput')
    case 'missingTerminal': return t('terminal.missingTerminal')
    default: return undefined
  }
}

/**
 * The short status above the screen.
 * @param {any} state
 * @param {any} t
 * @returns {string | undefined}
 */
function terminalStatus(state, t) {
  if (state.info === undefined) {
    if (state.phase === 'idle' || state.phase === 'loading') return t('terminal.loading')
    if (state.phase === 'creating') return t('terminal.creating')
    if (state.phase === 'connecting' || state.phase === 'disconnected') return t('terminal.connecting')
    if (state.phase === 'closed') return t('terminal.closed')
    return undefined
  }
  if (state.info.state === 'exited') return t('terminal.exited', { code: String(state.info.exitCode ?? '—') })
  if (state.info.state === 'failed') return t('terminal.unavailable')
  if (state.phase === 'connecting' || state.phase === 'disconnected') {
    return state.phase === 'connecting' ? t('terminal.connecting') : t('terminal.disconnected')
  }
  if (state.phase === 'closed') return t('terminal.closed')
  return undefined
}

