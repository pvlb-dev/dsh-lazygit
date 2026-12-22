# dsh-lazygit

Start **lazygit** in DeepSeek Harness from a **Lazygit** card in the right
sidebar's Start guide. The card opens the existing terminal tab in the current
Session, runs lazygit there and names the tab Lazygit. The installed terminal
plugin owns the renderer, window holds, reconnect and process cleanup.

The agent contract is [`AGENTS.md`](AGENTS.md). Private operational knowledge
lives in the separate `agentic/dsh-lazygit` repo, cloned as `AGENTS.d/`.

## Requirements

- DeepSeek Harness on the 0.2.2 line, or a 0.3.0 release; 0.3.0-rc.4 is the
  compatibility reference.
- Node 24 or newer for development and building.
- Linux x64 or arm64 for the bundled binaries. Other POSIX hosts can use a
  `lazygit` found on `PATH`; Windows is not supported.
- The terminal controller and right sidebar (normal DSH Web), and a Session
  whose working directory is a Git repository.

## Install

Build first, then install the absolute checkout directory through the DSH
plugin manager:

```bash
npm ci
npm run build
```

In DSH use **Plugins → Add plugin** and enter the absolute path, or call
`plugin_manager` with `install_bundle` and the same path. The generated `lib/`
is committed, so a published package does not need a build at install time.
The plugin has no install scripts and downloads nothing at runtime. Reload the
DSH page once after the first install so the Web client loads the new module.

## Use

Open a Session, open the right sidebar's Start guide, and choose **Lazygit**.
It appears after **Session log**, and the **More tools** menu lists it with the
other tools. The card's description includes the `?` help hint. A normal
terminal tab opens in the Session's workspace, named Lazygit, with the TUI
running. Press `?` inside lazygit for its complete, context-sensitive keymap;
its own bottom line also carries the current context hints.

Closing the terminal tab ends the process; hiding the sidebar, switching tabs or
Sessions and reloading the page keep it, and DSH reconnects the screen. Quitting
lazygit leaves the normal terminal tab visible with its exit state.

The Host picks the verified bundled binary and the launcher falls back to
`lazygit` on `PATH`. If neither exists, the terminal prints a distro install
hint when the Host recognizes one (or a generic not-found line) and exits. The
Host reports the live binary status on one authenticated read-only route.

Lazygit runs with your normal user permissions in a user terminal the Agent does
not control. The plugin does not wrap git commands and adds no action buttons.

## Development

```bash
npm ci
npm run build
npm test
npm run check
```

The Host and Client are built from `src/` with esbuild. The generated
`lib/index.js` is small and the generated `lib/client.js` is a compact launcher
module; both are committed, so rebuild after changing source.
`bin/lazygit/0.68.0/` contains the pinned upstream binaries, with their licence
and SHA-256 manifest. `npm run check` builds, tests, checks syntax and verifies
the package contents.

CI runs on Forgejo Actions on `master` and through manual dispatch; there is no
`pull_request` trigger. Publishing is deferred.

## License

Apache-2.0 for this plugin. The bundled Lazygit executable is MIT-licensed; see
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the licence included with
the binary.
