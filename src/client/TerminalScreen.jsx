/** xterm screen for the public TerminalView model. */
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'

/** Built-in monospace fallback used when DSH has no terminal font preference. */
const TERMINAL_FONT_STACK = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'

const TYPED_INPUT_WINDOW_MS = 250
const INPUT_GESTURES = ['keydown', 'beforeinput', 'paste', 'compositionend', 'drop', 'mousedown', 'touchstart']
const FOCUS_REPORTS = new Set(['\x1b[I', '\x1b[O'])

/**
 * Render the terminal screen. The model and DSH provide the transport and
 * theme; xterm is bundled with this plugin.
 * @param {{
 *   state: any,
 *   model: any,
 *   visible: boolean,
 *   label: string,
 *   theme: any,
 *   active?: boolean
 * }} props
 */
export function TerminalScreen({ state, model, visible, label, theme, active = true }) {
  const element = useRef(null)
  const terminal = useRef(undefined)
  const fit = useRef(undefined)
  const lastRevision = useRef(0)
  const current = useRef({ state, visible, label, theme, active })

  current.current = { state, visible, label, theme, active }

  useLayoutEffect(() => {
    const node = element.current
    if (node === null) return
    const xterm = new Terminal({
      minimumContrastRatio: 4.5,
      cursorBlink: true,
      fontSize: fontFor(current.current.theme).fontSize,
      fontFamily: fontFor(current.current.theme).fontFamily,
      scrollback: current.current.state.environment?.scrollback ?? 0,
    })
    const addon = new FitAddon()
    xterm.loadAddon(addon)
    xterm.open(node)
    terminal.current = xterm
    fit.current = addon
    lastRevision.current = 0
    xterm.textarea?.setAttribute('aria-label', current.current.label)
    applyColors(xterm, node)

    let gestureAt = Number.NEGATIVE_INFINITY
    const gesture = () => { gestureAt = performance.now() }
    for (const type of INPUT_GESTURES) node.addEventListener(type, gesture, { capture: true, passive: true })
    const input = xterm.onData((data) => {
      model.write(data, performance.now() - gestureAt < TYPED_INPUT_WINDOW_MS && !FOCUS_REPORTS.has(data))
    })
    const observer = new ResizeObserver(() => {
      if (!current.current.visible || !current.current.state.writable) return
      if (current.current.visible && node.clientWidth > 0 && node.clientHeight > 0) {
        fitScreen(xterm, addon, current.current.state, model)
      }
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      for (const type of INPUT_GESTURES) node.removeEventListener(type, gesture, { capture: true })
      input.dispose()
      xterm.dispose()
      terminal.current = undefined
      fit.current = undefined
    }
  }, [model])

  useLayoutEffect(() => {
    const xterm = terminal.current
    if (xterm === undefined) return
    const { fontFamily, fontSize } = fontFor(theme)
    if (xterm.options.fontFamily !== fontFamily || xterm.options.fontSize !== fontSize) {
      xterm.options.fontFamily = fontFamily
      xterm.options.fontSize = fontSize
    }
    applyColors(xterm, element.current)
  }, [theme, model])

  useLayoutEffect(() => {
    const xterm = terminal.current
    if (xterm === undefined) return
    const render = state.render
    if (render === undefined || render.revision <= lastRevision.current) return
    lastRevision.current = render.revision
    if (render.frame.type === 'snapshot') {
      xterm.reset()
      xterm.resize(render.frame.info.cols, render.frame.info.rows)
    }
    xterm.write(
      render.frame.type === 'snapshot' ? render.frame.screen : render.frame.data,
      () => { model.acknowledge(render.revision) },
    )
  }, [state.render, model])

  useLayoutEffect(() => {
    const xterm = terminal.current
    if (xterm === undefined) return
    xterm.options.disableStdin = !state.writable
    if (visible && state.writable && element.current !== null
      && element.current.clientWidth > 0 && element.current.clientHeight > 0) {
      fitScreen(xterm, fit.current, state, model)
    } else if (state.info !== undefined) {
      xterm.resize(state.info.cols, state.info.rows)
    }
  }, [visible, state.writable, state.info?.cols, state.info?.rows, model])

  useEffect(() => {
    terminal.current?.textarea?.setAttribute('aria-label', label)
  }, [label])

  useEffect(() => {
    if (visible && state.writable && active) terminal.current?.focus()
  }, [visible, state.writable, active])

  return <div className="dsh-lazygit-screen" ref={element} />
}

/**
 * Resolve terminal font settings from a theme snapshot.
 * @param {any} theme
 * @returns {{ fontFamily: string, fontSize: number }}
 */
function fontFor(theme) {
  const configured = typeof theme?.fontFamilies?.terminal === 'string' ? theme.fontFamilies.terminal : ''
  const fontSize = Number(theme?.fontSizes?.terminal)
  return {
    fontFamily: configured === '' ? TERMINAL_FONT_STACK : `${configured}, ${TERMINAL_FONT_STACK}`,
    fontSize: Number.isFinite(fontSize) && fontSize > 0 ? fontSize : 13,
  }
}

/**
 * Read the DSH token values through the terminal surface's computed style.
 * @param {Terminal} xterm
 * @param {HTMLElement} node
 */
function applyColors(xterm, node) {
  const style = getComputedStyle(node)
  const background = opaqueColor(style.backgroundColor, '#111316')
  const foreground = opaqueColor(style.color, '#d8dde5')
  xterm.options.theme = {
    background,
    foreground,
    cursor: foreground,
    cursorAccent: background,
    selectionBackground: foreground,
    selectionForeground: background,
    selectionInactiveBackground: foreground,
  }
}

/** @param {string} value @param {string} fallback */
function opaqueColor(value, fallback) {
  if (value === '' || value === 'transparent' || value === 'rgba(0, 0, 0, 0)') return fallback
  return value
}

/** Fit the emulator to the terminal container, respecting Host grid limits. */
function fitScreen(xterm, addon, state, model) {
  if (addon === undefined || state.environment === undefined) return
  const dimensions = addon.proposeDimensions()
  if (dimensions === undefined) return
  const cols = Math.min(dimensions.cols, state.environment.maxCols)
  const rows = Math.min(dimensions.rows, state.environment.maxRows)
  if (cols < 2 || rows < 1) return
  xterm.resize(cols, rows)
  model.resize(cols, rows)
}
