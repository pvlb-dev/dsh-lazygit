/** Register the lazygit mode in the DSH Web right Sidebar. */
import { de, en } from './locales.js'
import { LazygitIcon, LazygitTitle } from './icons.jsx'
import { LazygitPanel } from './Panel.jsx'
import { installRetention, retainTerminalHolds } from './retention.js'

const PLUGIN_ID = 'dsh-lazygit'
const TAB_KIND = 'lazygit'
const LOCALE_NS = 'lazygit'

/** Services the Client half needs; the DSH client manifest also names their packages. */
export const inject = ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'webTerminals', 'theme']

/** Build-time CSS text, including the xterm stylesheet. */
const CSS_TEXT = __DSH_LAZYGIT_CSS__

/**
 * Register the tab type, panel slots, retention and cleanup.
 * @param {any} ctx - client plugin context.
 */
export function apply(ctx) {
  ctx.effect(() => {
    const style = document.createElement('style')
    style.dataset.plugin = PLUGIN_ID
    style.textContent = CSS_TEXT
    document.head.append(style)
    return () => { style.remove() }
  }, 'dsh-lazygit: styles')

  ctx.effect(() => ctx.locale.register(LOCALE_NS, { en, de }), 'dsh-lazygit: locales')

  const t = ctx.locale.bind(LOCALE_NS)
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: PLUGIN_ID,
    kind: TAB_KIND,
    multiple: true,
    title: () => t('title'),
    guide: [{
      id: 'open',
      order: 70,
      title: () => t('title'),
      description: () => t('description'),
      icon: LazygitIcon,
    }],
  }), 'dsh-lazygit: tab type')

  ctx.effect(() => ctx.sidebarRight.registerCloseHandler(TAB_KIND, (sessionId, tab) => {
    ctx.webTerminals.close(sessionId, tab.id, tab.contentId)
  }), 'dsh-lazygit: close handler')

  ctx.effect(() => installRetention(ctx), 'dsh-lazygit: terminal holds')
  const refreshHolds = () => {
    try {
      retainTerminalHolds(ctx)
    } catch {
      // The sidebar can be between compositions; retention subscriptions retry.
    }
  }

  const view = (sessionId, key) => {
    const navigation = ctx.sidebarRight.tabDomain.occurrence(sessionId, { id: key }).navigation.getSnapshot()
    return ctx.webTerminals.view(sessionId, key, navigation.address)
  }
  const theme = {
    getSnapshot: () => ctx.theme.getTheme(),
    subscribe: listener => ctx.on('theme/change', listener),
  }

  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab',
    key: PLUGIN_ID,
    locale: LOCALE_NS,
    inject: (sessionId) => ({
      view: key => view(sessionId, key),
      refreshHolds,
      keyedHooks: { terminal: key => view(sessionId, key).state },
      hooks: { theme },
    }),
  }, LazygitPanel)), 'dsh-lazygit: panel body')

  ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
    name: 'sidebar.right.pane.tab.title',
    key: PLUGIN_ID,
    locale: LOCALE_NS,
  }, LazygitTitle)), 'dsh-lazygit: panel title')
}
