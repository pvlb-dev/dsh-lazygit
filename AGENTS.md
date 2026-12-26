# AGENTS.md — dsh-lazygit on srvbtw

| field | value |
|---|---|
| project | dsh-lazygit |
| purpose | a Lazygit card and info tab in the DSH Web Start guide that open the existing terminal tab in the Session workspace; the core terminal owns holds, reconnect and cleanup |
| org / repo | `dsh-plugins/dsh-lazygit` |
| origin | `git@git.pvlb.dev:dsh-plugins/dsh-lazygit.git` |
| knowledge repo | `git@git.pvlb.dev:agentic/dsh-lazygit.git` |
| package | `npm:dsh-lazygit` (npmjs + pvlb.dev Forgejo registry) |

You are **Deeps**; the operator is **Master**. The machine manual is the `ops`
wiki. **This file wins over it** on anything project-specific — and the wiki is
still the place to look for machine facts this file does not carry.

**This file is a map, not the manual.** It carries the contract, the house
rules, the trigger table and the traps that bite first.

## What this is

`dsh-lazygit` is a DSH profile bundle that adds a **Lazygit** card to the Web
right sidebar's Start guide. Selecting it opens the existing **terminal** tab in
the current Session, runs lazygit there and renames the tab. The standalone
card's `ⓘ` opens a **Lazygit info** tab with the about text, project links,
non-affiliation notice and licence links. The core terminal plugin owns the
renderer, window holds, reconnect and cleanup. The bundle ships pinned Lazygit
binaries for Linux x64/arm64. It registers no agent tool, prompt section or
configuration page.

DSH 0.2.2 is the development target on this box. The plugin must remain
compatible with 0.3.0; 0.3.0-rc.4 is available in `mirrors/deepseek-harness`
but is not booted here while the operator works on this box.

License is Apache-2.0. The bundled Lazygit executable retains its MIT notice.

## AGENTS.d — the private knowledge repo, not part of this repo

`AGENTS.d/` is a **separate private clone**, in `.gitignore`, never committed
here:

```bash
git clone git@git.pvlb.dev:agentic/dsh-lazygit.git AGENTS.d
```

**Do not clone `agentic/deepseed-*` as `AGENTS.d`.** Those are templates, not
this project's notes. If the knowledge repo cannot be reached, say so instead
of guessing.

| file | holds |
|---|---|
| `AGENTS.d/GIT.md` | identity, signing, tokens, the box's SSH workaround |
| `AGENTS.d/architecture.md` | halves, guide/launcher handoff, terminal ownership, binaries |
| `AGENTS.d/deployment.md` | local profile installation and the operator smoke checklist |
| `AGENTS.d/forge.md` | CI, package identity, publish and release secrets |
| `AGENTS.d/gotchas.md` | terminal-ownership trap, 0.2/0.3 and packaging traps |

A topic that gets a new knowledge file needs a trigger row here in the same
pass. The knowledge repo holds private planning and deployment detail; product
facts and code stay here.

## The contract

- **Commits are signed as `dsh <dsh@pvlb.dev>` and pushed.** A change that never
  left the box does not exist. Convention: `type(scope): sentence`.
- **Default branch is `master`.** Work branches are `feat/<slug>` or
  `fix/<slug>`; the default branch is not a scratch pad.
- **Work state lives in Forgejo issues**, not in a file. Label at creation:
  `type/task`, `type/bug`, `area/*`, `priority/now|next|later`. Bare labels:
  `needs-operator` (a human must act) and `NaNs` (fresh-context handoff in the
  body). Issue #1 was the kickoff; current work lives in the open issues.
- **Milestones for anything longer than a couple of weeks.** Below two weeks,
  skip it. This plugin's first version has no milestone.
- **A PR is free to be self-merged once CI is green.** The branch gate is
  `workflow_dispatch`, not a `pull_request` trigger: run the CI workflow
  manually against `feat/<slug>`. No PR trigger, ever.
- **No secrets in a commit.** Credentials live in the DSH credential store
  (`refs:`), referenced by name. CI cannot read that store; release secrets live
  in Forgejo repository/runner secrets and are never committed.
- **Small, reversible steps**, verified with a real command rather than an
  assumption.
- **Machine and tooling issues go elsewhere**, filed in the repo that owns the
  machine, never in a commit message:

  | the problem is on… | file it in |
  |---|---|
  | srvbtw (this box) | `srvbtw` |
  | the pvlb.dev box | `srv` |
  | the laptop / t14 | `t14` |
  | a DSH plugin or a missing tool | `dsh-plugins` |

## House rules — CI

**CI is Forgejo Actions**, workflows in `.forgejo/workflows/*.yml`.

- **`runs-on: docker`**. The runner has node, git, Docker CLI and build tools.
- **Never add a `pull_request` trigger.** Only maintainer-controlled events may
  execute a workflow: `push` on `master` and `workflow_dispatch`.
- **Runner capacity is 1**; job timeout 30 minutes. Keep the job under ~1 GB
  and aim for 15 minutes.
- **Publish on `v*` tags only**, never on a branch. The four workflows are
  `ci`, `publish`, `publish-npmjs` and `release`.
- **External registries skip themselves when their secret is absent.**
- **Release notes come from `CHANGELOG.md`.** The release job is idempotent and
  fails independently.
- **npm publishes are staged**, not direct.
- **Tags are signed with the same key as commits.**
- **The agent may tag on a green `master`.** Creating repo secrets remains an
  operator action.

The CI workflow runs `npm ci`, the build, the Node tests, package/binary checks
and the leak scan on Node 24.22.3. Signed `v*` tags run the release workflows:
the package is staged on npmjs for maintainer 2FA approval, published to the
Forgejo npm registry via the authorized integration (or `NPM_TOKEN` fallback),
and attached to a Forgejo release whose notes come from `CHANGELOG.md`. The tag
must equal `v<package version>`; the package name is fixed as `dsh-lazygit`. A
package in the wrong namespace cannot be retracted.

## Trigger table

| if the task touches… | read first |
|---|---|
| the Lazygit card, guide-card priority, info tab, launcher tab, terminal handoff | `architecture.md`, `gotchas.md` |
| the lazygit binary, checksum, platform or launch command | `architecture.md`, `gotchas.md` |
| CI, secrets, package identity, release | `forge.md` |
| installing, refreshing or verifying in the DSH profile | `deployment.md` |
| something that broke once already | `gotchas.md` |
| git identity, signing, credentials, push failures | `GIT.md` |
| what is open and who owns it | the open Forgejo issues |

## Traps that bite first on srvbtw

- **Do not build another terminal view.** Lazygit runs in the core `terminal`
  type, which owns xterm, holds, reconnect and cleanup. This plugin has only a
  transient `lazygit` launcher tab and a guide card.
- **Never write the terminal hold set from this plugin.** `webTerminals.retainTabs`
  replaces the whole set and the core terminal provider owns it. The earlier
  custom type/tab path caused a reconnect loop and a CPU incident; see
  `gotchas.md`.
- **0.3.0-rc.4 exists but is not booted here.** Validate compatibility against
  its source contracts; do not claim a live 0.3 smoke test or switch the box.
- **7.6 GiB RAM, 4 cores, and DSH itself holds several GiB.** One CI job, no
  second DSH server unless explicitly needed.
- **No sudo in the agent session.** Root work is an issue in the owning repo.
- **The sandbox can reject the system SSH include.** Use the `GIT_SSH_COMMAND`
  override in `AGENTS.d/GIT.md` for one git command; the key is fine.
- **The package carries two ~20 MB binaries.** Verify they survive packing and
  keep the executable bit. No runtime download as a silent fallback.
- **dsh-plugin.org resolves the npm entry through the GitHub mirror.** The hub
  crawls `github.com/pvlb-dev/dsh-lazygit` (topic `dsh-plugin`, README listing
  statement). Its in-app resolver only accepts the npm install command when the
  published package's `repository` resolves to that GitHub repo and the package
  has the `dsh-plugin` keyword or `dsh` manifest. `homepage` and `bugs` may stay
  on Forgejo. The package check guards the repository URL, keyword and listing
  statement.
- **DSH limits the plugin metadata icon to 256 KiB.** `assets/lazygit-icon.png`
  (256x256) is the package icon and README top; `assets/lazygit.png` is only the
  source plaque, and `assets/lazygit-mark.png` is the card mark. The package
  check guards the limit. The 0.2.0 profile-page failure came from using the
  full 862 KB plaque as the metadata icon.
- **Keep lazygit's updater disabled for the bundled binary.** The launcher
  passes `bin/lazygit/lazygit-override.yml` through `--override-config-file`;
  it disables update checks and the status update key while preserving the
  user's config files. Clicking a TUI update would replace the pinned binary
  and the Host would reject the SHA-256. Update the plugin to move to a newer
  bundled lazygit; the `PATH` fallback is not guarded. The info tab shows the
  delivered plugin and bundled lazygit versions from build-time constants.
- **The standalone guide card registers at slot priority 1.** A combined suite
  card (dsh-lazyvim) uses the default priority 0 for the same `dsh-lazygit`
  guide key and must shadow it. Do not register at 0; the two registrations
  would collide. The info tab has no guide entry, so the guide count stays four.

## Repo layout

```text
AGENTS.md               this map
README.md               install, use, limitations
LICENSE                 Apache-2.0 (plugin); third-party notices are separate
CHANGELOG.md            release notes source
src/host/               binary resolution, status route, cross-version auth fence
src/client/             guide card, info tab, transient launcher, command, status, locales
scripts/build.mjs       esbuild host/client build
scripts/leak-scan.mjs   public-tree path/secret scan
scripts/release-notes.mjs  release payload from CHANGELOG.md
test/                   Node tests (logic, package, binary support)
bin/lazygit/...         pinned lazygit binaries and manifest
lib/                    generated Host/Client bundles (committed)
locale/                 plugin-manager metadata (en/de)
docs/DETAIL.md          plugin detail page
assets/                 base plaque, scaled icons and hero (packaged)
icon.svg                original glyph fallback
.forgejo/workflows/     ci, Forgejo publish, staged npmjs publish, release notes
AGENTS.d/               private knowledge clone (gitignored)
```

## Fresh checkout

```bash
git clone git@git.pvlb.dev:dsh-plugins/dsh-lazygit.git
cd dsh-lazygit
git clone git@git.pvlb.dev:agentic/dsh-lazygit.git AGENTS.d
npm ci
npm run build
npm test
```

Install for a live check through **Plugins → Add plugin** with the absolute
checkout path, or `plugin_manager install_bundle` with the same path. Build
before installing; a linked directory is not filtered by `files`. Read
`AGENTS.d/deployment.md` before restarting the Web profile. **Setup is complete
when `git push` works, `git status` does not list `AGENTS.d/`, and the issue is
labelled.** Do not add labels or rewrite issue state by hand when they already
exist.

## House rule: keep this file small

The harness feeds `AGENTS.md` to the model as session instructions and silently
truncates past **65,536 bytes**. New detail goes into `AGENTS.d/`, with a trigger
row here — never inline.
