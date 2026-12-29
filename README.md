<div align="center">

<img src="assets/lazygit-icon.png" alt="dsh-lazygit icon: a carved G on a wooden plaque with an orca and Git branch marks" width="96" height="96">

# dsh-lazygit

<sup><i>or: the Git TUI in the terminal you already have</i></sup>

[![Listed on dsh-plugin.org](https://dsh-plugin.org/badges/listed.svg)](https://dsh-plugin.org/plugins/pvlb-dev/dsh-lazygit)

<a href="https://git.pvlb.dev/dsh-plugins/dsh-lazygit"><img src="https://pvlb.dev/static/img/favicon.svg" width="16" height="16" alt="" /> Home repo - https://git.pvlb.dev/dsh-plugins/dsh-lazygit</a><br>
<small>GitHub mirror (automatic): <a href="https://github.com/pvlb-dev/dsh-lazygit" target="_blank" rel="noreferrer">https://github.com/pvlb-dev/dsh-lazygit</a>.</small><br>
<small>Listing: <a href="https://dsh-plugin.org/plugins/pvlb-dev/dsh-lazygit">https://dsh-plugin.org/plugins/pvlb-dev/dsh-lazygit</a></small>

**Lazygit in the DSH core terminal. One card opens a normal terminal tab in the Session workspace.**

[Issues](https://github.com/pvlb-dev/dsh-lazygit/issues) · [Releases](https://git.pvlb.dev/dsh-plugins/dsh-lazygit/releases) · [Install](#install) · [Use](#use) · [Info and licenses](#info-and-licenses) · [Development](#development)

[![license](https://img.shields.io/badge/license-Apache--2.0-8b5cf6?style=flat-square)](LICENSE)
[![package](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgit.pvlb.dev%2Fdsh-plugins%2Fdsh-lazygit%2Fraw%2Fbranch%2Fmaster%2Fpackage.json&query=%24.version&label=package&color=f04e6e&style=flat-square)](https://git.pvlb.dev/dsh-plugins/dsh-lazygit/releases)
![DSH](https://img.shields.io/badge/DSH-0.2.2%20line%20%7C%200.3.x-22d3ee?style=flat-square)
![Lazygit](https://img.shields.io/badge/Lazygit-0.69.0-57d6a0?style=flat-square)
![platform](https://img.shields.io/badge/platform-linux%20x64%20%7C%20arm64-f97316?style=flat-square)

</div>

<img src="assets/lazygit_hero.jpeg" alt="A cozy wooden cabin: a sleepy orca in a rocking chair knitting a colourful graph, a CRT showing lazygit, and a DSH-LAZYGIT sign." width="100%">

> **The short version:** [lazygit](https://github.com/jesseduffield/lazygit) is a
> keyboard-driven terminal UI for Git: review diffs, stage files, commit, branch
> and browse history without typing Git commands. This plugin adds a **Lazygit**
> card to DSH's Start guide; one click opens it in the terminal tab you already
> use, in the current Session's workspace, beside the Agent conversation, so you
> can review and commit the Agent's changes without leaving DSH.

**dsh-lazygit** opens **lazygit** in DeepSeek Harness's existing core terminal
from the right sidebar's Start guide. The card opens a normal terminal tab in
the current Session's workspace, runs lazygit there and names the tab Lazygit.
The core terminal plugin owns rendering, window holds, reconnect and cleanup.

**Status:** `0.2.2` is the current release and the plugin is listed on
[dsh-plugin.org](https://dsh-plugin.org/plugins/pvlb-dev/dsh-lazygit). It
contains the 0.2.1 icon fix, the README screenshot and repo links, and the DSH
Plugin listing; npm's repository metadata points at the GitHub mirror.

When [dsh-lazyvim](https://git.pvlb.dev/dsh-plugins/dsh-lazyvim) 0.3.0+ is
installed it embeds its own Lazygit integration and pinned lazygit binaries.
This standalone bundle is for Git-only profiles: keep it disabled alongside
dsh-lazyvim. If both are selected, the combined **LazyVim | Lazygit** card
shadows this standalone card.

## What you get

| piece | what it is |
|---|---|
| **Card** | A **Lazygit** card in the right-sidebar Start guide; selecting it opens a core terminal tab named Lazygit. |
| **Info** | The **info icon** at the end of the standalone card opens **Lazygit info** with delivered versions, project links, non-affiliation and license links. |
| **Terminal** | The core terminal owns xterm rendering, resize, holds, reconnect, recovery and cleanup. |
| **Binary** | Pinned **lazygit 0.69.0** for Linux x64 and arm64, checked by SHA-256 and executable mode at runtime; a `PATH` fallback and a distro install hint when no binary is found. |

## Requirements

- DeepSeek Harness on the 0.2.2 line, or a 0.3.0 release; 0.3.0-rc.4 is the
  compatibility reference.
- Node 24 or newer for development and building.
- Linux x64 or arm64 for the bundled binaries. Other POSIX hosts can use a
  `lazygit` found on `PATH`; Windows is not supported (see [Windows](#windows)).
- The terminal controller and right sidebar (normal DSH Web), and a Session
  whose working directory is a Git repository.

## Install

From the pvlb.dev Forgejo npm registry:

```bash
dsh plugin --profile web add --registry https://git.pvlb.dev/api/packages/dsh-plugins/npm/ dsh-lazygit
```

From the public npm registry:

```bash
dsh plugin --profile web add dsh-lazygit
```

Or use **Plugins → Add plugin** with `dsh-lazygit`. Reload the DSH page once
after the first install so the Web client loads the new module.

For development, build the checkout and install its absolute directory:

```bash
npm ci
npm run build
```

Then use **Plugins → Add plugin** with the absolute path, or call
`plugin_manager` with `install_bundle` and the same path. The generated `lib/`
is committed, so a published package does not need a build at install time.
The plugin has no install scripts and downloads nothing at runtime.

## Use

Open a Session, open the right sidebar's Start guide, and choose **Lazygit**.
It appears after **Session log**, and the **More tools** menu lists it with the
other tools. The card's description includes the `?` help hint. A normal
terminal tab opens in the Session's workspace, named Lazygit, with the TUI
running. Press `?` inside lazygit for its complete, context-sensitive keymap;
its own bottom line also carries the current context hints.

<img src="assets/lazygit-screenshot.png" alt="DSH Web screenshot: the Lazygit terminal tab with status, files, local branches, commits and log panels, beside the Agent conversation." width="100%" loading="lazy">

<sub>Lazygit in a normal DSH terminal tab beside the Agent conversation.</sub>

Closing the terminal tab ends the process; hiding the sidebar, switching tabs or
Sessions and reloading the page keep it, and DSH reconnects the screen. Quitting
lazygit leaves the normal terminal tab visible with its exit state.

For the bundled binary the launcher adds lazygit's `--override-config-file`
with a small package config that sets `update.method: never`, `update.days: 0`
and unbinds the status update key. The user's own global, repository and
`.git/lazygit.yml` config still load; this layer only disables lazygit's
updater. The Host still verifies the pinned SHA-256, so update the plugin to
move to a newer bundled lazygit. A separate lazygit on `PATH` keeps its normal
update behavior.

The Host picks the verified bundled binary and the launcher falls back to
`lazygit` on `PATH`. If neither exists, the terminal prints a distro install
hint when the Host recognizes one (or a generic not-found line) and exits. The
Host reports the live binary status on one authenticated read-only route.

Lazygit runs with your normal user permissions in the core terminal, directly in
the real lazygit TUI. The plugin does not wrap Git commands or add its own action
buttons.

### Info and licenses

The **info icon** at the end of the standalone Lazygit card opens **Lazygit info** in
the right sidebar. The page contains only the **About dsh-lazygit** card:

- what the bundle does and which terminal owns the process;
- that it registers no agent tool;
- the delivered plugin and bundled lazygit versions;
- links to **Lazygit** and **dsh-lazygit**;
- a notice that this is not the lazygit project, plus a note that the bundled
  updater is disabled and lazygit is updated through the plugin;
- license links for the plugin (Apache-2.0) and lazygit (MIT).

The bundled executable's licence is also available in
[`LICENSES/lazygit-MIT.txt`](LICENSES/lazygit-MIT.txt) and
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

### Windows

Windows is not supported in this release. The bundled binaries are Linux only
and the launcher uses a POSIX shell; there is no Windows hardware or CI here to
verify a port.

If you need Windows, fork the repository and own that port. Use a distinct
package name such as `dsh-lazygit-win`, add Windows CI and tests, and keep the
Apache-2.0 licence and third-party notices. OS-independent improvements are
welcome back upstream; unverified Windows code is not merged into this package.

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
`bin/lazygit/0.69.0/` contains the pinned upstream binaries, with their licence
and SHA-256 manifest. `npm run check` builds, tests, checks syntax, verifies the
package contents and runs the public-tree leak scan.

The agent contract is [`AGENTS.md`](AGENTS.md). Private operational knowledge
lives in the separate `agentic/dsh-lazygit` repo, cloned as `AGENTS.d/`; it is
maintainer-only and not part of the package.

## Releases

The repository ships the four-workflow release layout in
[`.forgejo/workflows/`](.forgejo/workflows):

| workflow | trigger | what it does |
|---|---|---|
| [`ci.yml`](.forgejo/workflows/ci.yml) | push to `master`, manual | build, tests, committed-build check and `npm pack --dry-run` |
| [`publish.yml`](.forgejo/workflows/publish.yml) | tag `v*`, manual = auth check + dry run | publishes to the pvlb.dev Forgejo registry with the authorized-integration OIDC token (`AUDIENCE` variable) |
| [`publish-npmjs.yml`](.forgejo/workflows/publish-npmjs.yml) | tag `v*`, manual = checks only | stages the version on npmjs (`NPMJS_TOKEN`, stage-only); a maintainer approves with 2FA |
| [`release.yml`](.forgejo/workflows/release.yml) | tag `v*`, manual = notes preview | creates the Forgejo release from `CHANGELOG.md` and attaches the tarball |

The tag must equal `v<package.json version>`. Release notes come from
`CHANGELOG.md`; the `release.yml` job is idempotent. No workflow uses a
`pull_request` trigger.

## DSH Plugin listing

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

## License

Apache-2.0 for this plugin. The bundled Lazygit executable is MIT-licensed; see
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md) and the licence included with
the binary.
