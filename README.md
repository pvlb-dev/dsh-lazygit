# dsh-lazygit

Run **lazygit** as a real Git TUI inside DeepSeek Harness, in a right-sidebar
tab next to Workspace files, New terminal and Session log. The plugin opens the
repository of the current Session, ships pinned Linux binaries for x64 and
arm64, and keeps the most useful keys and the main git actions close at hand.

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

Open a Session, open the right sidebar's Start guide, and choose **Lazygit**. It
appears after **Session log**, and the **More tools** menu lists it with the
other tools. The panel opens the Session's workspace in lazygit.

The strip below the TUI holds ten essential defaults and a `?` help hint. Press
`?` in the running TUI to open lazygit's own complete, context-sensitive help.
Keys reflect lazygit 0.68 defaults and can differ if you have remapped them in
your lazygit config.
Closing the tab ends the process; hiding the sidebar, switching tabs or
reloading the page keeps it, and DSH reconnects the screen. If the binary is
unavailable, the panel says so and shows an install hint instead of leaving a
dead shell.

Lazygit runs with your normal user permissions, from a user terminal the Agent
does not control. This plugin does not wrap git commands and adds no action
buttons.

## Development

```bash
npm ci
npm run build
npm test
npm run check
```

The Host and Client are built from `src/` with esbuild. The generated
`lib/index.js` and `lib/client.js` are committed; rebuild after changing source.
`bin/lazygit/0.68.0/` contains the pinned upstream binaries, with their licence
and SHA-256 manifest. `npm run check` builds, tests, checks syntax and verifies
the package contents.

CI runs on Forgejo Actions on `master` and through manual dispatch; there is no
`pull_request` trigger. Publishing is deferred.

## License

Apache-2.0 for this plugin. Lazygit and xterm are MIT-licensed; see
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the licence included with
the bundled binary.
