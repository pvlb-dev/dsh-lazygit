# Changelog

All notable changes to this project are documented here. Release notes for a
version are this file's section for that version.

## Unreleased

### Documentation

- Add the live dsh-plugin.org listing badge in the main badge row, with listing link and status note.
- Clarify that dsh-lazyvim 0.3.0+ embeds its own Lazygit half and lazygit
  binaries; this standalone bundle is for Git-only profiles.
- Point the README issue link and npm `bugs` URL at GitHub, and remove the
  incorrect home-repo issue-routing statement. Forgejo registration is closed.
- Lead with what lazygit is and what the card gives the user, instead of the
  terminal/agent exclusions that belong in the technical info.

## [0.2.2] - 2026-12-26

### DSH Plugin listing and README polish

#### Documentation

- Add a real DSH Web screenshot to the README showing the Lazygit terminal
  beside the Agent conversation.
- Tighten the README lead: move the short version directly under the hero, move
  the maintainer knowledge note to Development, and replace the glyph-only
  info-icon wording with text.
- Link the pvlb.dev home repo and the automatic GitHub mirror in the README
  header.
- Add the required DSH Plugin Marketplace listing statement to the README.

#### Changed

- Point the npm `repository` field at the GitHub mirror so dsh-plugin.org can
  resolve the npm install entry. `homepage` and `bugs` remain on Forgejo.

## [0.2.1] - 2026-12-26

### Scaled plugin icon

#### Fixed

- Ship a 256x256 PNG under DSH's 256 KiB plugin icon limit for plugin metadata
  and the README top. The 780px plaque remains the source asset, and the card
  keeps its 96px mark. This clears the 0.2.0 profile-page icon metadata error.

## [0.2.0] - 2026-12-26

### Info tab, lazygit 0.69.0 and updater guard

#### Added

- An **info segment** on the standalone Lazygit guide card. Its `ⓘ` opens a
  right-sidebar **Lazygit info** tab with the About text, project links,
  non-affiliation notice and licence links. The card registers at slot priority
  1 so a combined suite card can shadow it without a registration clash.
- Branding assets: the wooden G plaque and the cabin/orca README hero, plus the
  README restyle. The standalone card now shows the G plaque mark.

#### Changed

- Update the bundled lazygit to 0.69.0 for Linux x64 and arm64, verified against
  the official release checksums. The info tab shows the delivered plugin and
  lazygit versions.

#### Fixed

- Disable lazygit's own update checks and status update key for the bundled
  binary through an override config. The user's config files still load and the
  Host checksum stays strict; the `PATH` fallback is untouched.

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
