# Changelog

All notable changes to this project are documented here. Release notes for a
version are this file's section for that version.

## [0.1.0] - 2026-12-23

### Initial release

Initial public release of the Lazygit card for DeepSeek Harness.

#### Added

- A **Lazygit** card in the right-sidebar Start guide that opens the existing
  DSH terminal tab and runs lazygit in the Session workspace.
- Pinned Linux x64/arm64 lazygit 0.68.0 binaries, integrity-verified at runtime,
  with a `PATH` fallback and a distro install hint printed in the terminal when
  no binary is found.
- A `?` help hint on the card; lazygit's own contextual hints and full `?` help
  remain inside the terminal.
