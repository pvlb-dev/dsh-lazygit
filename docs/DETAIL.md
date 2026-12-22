# Lazygit

Run **lazygit** as a right-sidebar tab in DeepSeek Harness, next to Workspace
files, New terminal and Session log. The panel starts lazygit in the current
Session's workspace and gives it a normal user terminal; the Agent does not
control it.

## What you get

- A **Lazygit** card on the right-sidebar Start guide and a tab with the live
  TUI. The panel supports several tabs, follows the pane size and reconnects the
  screen after switching tabs or reloading the page.
- Pinned **lazygit 0.68.0** binaries for Linux x64 and arm64. The Host checks
  each binary's SHA-256 and executable mode; the Client prefers that binary and
  falls back to `lazygit` on `PATH`. Nothing is downloaded at runtime.
- A compact strip of ten default shortcuts. The `?` button opens a localized
  explanation of those shortcuts and the main actions, and can open lazygit's
  own complete, context-sensitive keymap in the running terminal.
- Clear states for a missing binary, a terminal limit, a lost terminal after a
  Host restart, a read-only window and an exited process. A missing binary
  shows the command that can install it when the Linux distribution is known.

Closing the tab ends the process. Hiding the sidebar, switching tabs, switching
Sessions and reloading keep it alive, and DSH reattaches the screen. Quitting
lazygit leaves the tab open with a button to start a fresh instance.

## Requirements and limits

- DSH 0.2.2 line or 0.3.0; Node 24.9 or newer when building.
- Linux x64/arm64 for the bundled binaries. Other POSIX hosts can use a lazygit
  found on `PATH`. Windows is not supported yet.
- The Session working directory must be a Git repository. The plugin does not
  wrap Git commands and adds no action buttons.
- The ten shown keys are lazygit 0.68 defaults. A user-remapped lazygit config
  can change them; lazygit's own help is authoritative.
- The plugin registers no agent tool, prompt section, setting or write route.
  The Host's only route is the authenticated read-only binary-status endpoint.
