# Changelog

All notable changes to this project are documented here. Release notes for a
version are this file's section for that version.

## Unreleased

### Added

- Lazygit as a right-sidebar tab in the DSH Web UI, launched in the Session
  workspace through the terminal controller.
- Pinned Linux x64/arm64 lazygit 0.68.0 binaries, integrity-verified at runtime,
  with a `PATH` fallback and a clear missing-binary state.
- Localized shortcut strip with an accessible help dialog and a bridge to
  lazygit's own complete context help.
- Terminal retention across tab/session switches and reloads, process cleanup on
  tab close, and a single-launch marker to avoid injecting commands into a
  recovered TUI.
