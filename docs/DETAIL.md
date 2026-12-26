# Lazygit

Start **lazygit** from a card in the right-sidebar Start guide and run it in
DeepSeek Harness's own terminal tab. The card's description carries a `?` help
hint; lazygit's bottom line and its own `?` keymap show the current shortcuts.

## What you get

- A **Lazygit** card on the right-sidebar Start guide. Selecting it opens a
  normal terminal tab in the current Session, runs lazygit in the Session's
  workspace and renames the tab Lazygit.
- The standalone card's `ⓘ` opens **Lazygit info**, a right-sidebar tab with the
  delivered plugin and bundled lazygit versions, project links, non-affiliation
  notice and licence links. It carries no configuration or agent tools.
- The real terminal plugin does the rest: xterm rendering, resize, window holds,
  reconnect, recovery and process cleanup. The Agent does not control this user
  terminal.
- Pinned **lazygit 0.69.0** binaries for Linux x64 and arm64. The Host verifies
  each binary's SHA-256 and executable mode; the launcher prefers it and falls
  back to `lazygit` on `PATH`. Nothing is downloaded at runtime.
- For the bundled binary, an override config disables lazygit's own update
  checks and status update key, so the TUI cannot replace the checksummed file.
  The user's lazygit config still loads first.
- If no binary is available, the terminal prints an install hint for the detected
  Linux distribution and exits with a clear error instead of leaving an empty
  shell.

Closing the terminal tab ends the process. Hiding the sidebar, switching tabs or
Sessions and reloading keep it alive, because the terminal type owns the tab.
Quitting lazygit leaves the normal terminal tab visible with its exit state.

## Requirements and limits

- DSH 0.2.2 line or 0.3.0; Node 24.9 or newer when building.
- Linux x64/arm64 for the bundled binaries. Other POSIX hosts can use a lazygit
  found on `PATH`. Windows is not supported yet; the README describes the fork
  route for a Windows port.
- The Session working directory must be a Git repository.
- The plugin registers no agent tool, prompt section, setting or write route.
  The Host's only route is the authenticated read-only binary-status endpoint.
