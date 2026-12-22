# AGENTS.md — dsh-lazygit on srvbtw

| field | value |
|---|---|
| project | dsh-lazygit |
| purpose | Lazygit as a right-sidebar tab in the DSH Web UI; working means it opens in the Session workspace, survives tab switches and reloads, ends on close, and never hides a missing binary behind a dead terminal |
| org / repo | `dsh-plugins/dsh-lazygit` |
| origin | `git@git.pvlb.dev:dsh-plugins/dsh-lazygit.git` |
| knowledge repo | `git@git.pvlb.dev:agentic/dsh-lazygit.git` |
| package | `npm:dsh-lazygit` (planned; no release yet) |

You are **Deeps**; the operator is **Master**. The machine manual is the `ops`
wiki. **This file wins over it** on anything project-specific — and the wiki is
still the place to look for machine facts this file does not carry.

**This file is a map, not the manual.** It carries the contract, the house
rules, the trigger table and the traps that bite first.

## What this is

`dsh-lazygit` is a DSH profile bundle that adds **Lazygit** to the Web right
sidebar, next to Workspace files, New terminal and Session log. It launches the
TUI in the Session's current workspace through the terminal controller, bundles
pinned Lazygit binaries for Linux x64/arm64, and adds a small localized shortcut
strip. It registers no agent tool, prompt section or settings page.

DSH 0.2.2 is the development target on this box. The plugin must remain
compatible with 0.3.0; 0.3.0-rc.4 is available in `mirrors/deepseek-harness`
but is not booted here while the operator works on this box.

License is Apache-2.0. Lazygit and xterm retain their MIT notices.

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
| `AGENTS.d/architecture.md` | halves, right-sidebar API, terminal ownership, launch, binaries |
| `AGENTS.d/deployment.md` | local profile installation and the operator smoke checklist |
| `AGENTS.d/forge.md` | CI, package identity, deferred release path |
| `AGENTS.d/gotchas.md` | retention, xterm, 0.2/0.3 and packaging traps |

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
  body). Issue #1 is the kickoff and work issue.
- **Milestones for anything longer than a couple of weeks.** Below two weeks,
  skip it. This plugin's first version has no milestone.
- **A PR is free to be self-merged once CI is green.** The branch gate is
  `workflow_dispatch`, not a `pull_request` trigger: run the CI workflow
  manually against `feat/<slug>`. No PR trigger, ever.
- **No secrets in a commit.** Credentials live in the DSH credential store
  (`refs:`), referenced by name. CI cannot read that store; CI secrets are a
  separate mechanism, and there are none for the initial check.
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
- **Publish on `v*` tags only**, never on a branch. No publish workflow exists
  yet; release is deferred.
- **External registries skip themselves when their secret is absent.**
- **Release notes come from `CHANGELOG.md`.** The release job is idempotent and
  fails independently.
- **npm publishes are staged**, not direct.
- **Tags are signed with the same key as commits.**
- **The agent may tag on a green `master`.** Creating repo secrets remains an
  operator action.

The CI workflow runs `npm ci`, the build, the Node tests and package/binary
checks on Node 24.22.3. It does not publish. When the first release is due,
copy the four workflows and `scripts/release-notes.mjs` from
`dsh-plugins/dsh-gitea@master`; replace the hardcoded namespace and package
name. A package in the wrong namespace cannot be retracted.

## Trigger table

| if the task touches… | read first |
|---|---|
| the sidebar panel, terminal tab, guide or help UI | `architecture.md` |
| the lazygit binary, checksum, platform or launch command | `architecture.md`, `gotchas.md` |
| CI, secrets, package identity, release | `forge.md` |
| installing, refreshing or verifying in the DSH profile | `deployment.md` |
| something that broke once already | `gotchas.md` |
| git identity, signing, credentials, push failures | `GIT.md` |
| what is open and who owns it | Forgejo issue #1 |

## Traps that bite first on srvbtw

- **The mode is a right-sidebar tab, not `sidebar.panellist`.** Files, terminal
  and Session log are tab types there. The kickoff's `sidebar.panellist` note is
  wrong; the correct seats are `sidebarRightTabs` plus
  `sidebar.right.pane.tab`, keyed by provider id.
- **`webTerminals.retainTabs` replaces, it does not add.** Terminal views need a
  hold even for output. The plugin must keep the union of `terminal` and
  `lazygit` tabs; see `gotchas.md`.
- **DSH keeps its terminal React component private.** This plugin owns a small
  xterm glue layer. The model (`webTerminals`) is public; the UI is not.
- **0.3.0-rc.4 exists but is not booted here.** Validate compatibility against
  its source contracts; do not claim a live 0.3 smoke test or switch the box.
- **7.6 GiB RAM, 4 cores, and DSH itself holds several GiB.** One CI job, no
  second DSH server unless explicitly needed.
- **No sudo in the agent session.** Root work is an issue in the owning repo.
- **The sandbox can reject the system SSH include.** Use the `GIT_SSH_COMMAND`
  override in `AGENTS.d/GIT.md` for one git command; the key is fine.
- **The package carries two ~15 MB binaries.** Verify they survive packing and
  keep the executable bit. No runtime download as a silent fallback.

## Repo layout

```text
AGENTS.md               this map
README.md               install, use, limitations
LICENSE                 Apache-2.0 (plugin); third-party notices are separate
CHANGELOG.md            release notes source
src/host/               binary resolution, status route, cross-version auth fence
src/client/             sidebar type, xterm panel, launch logic, help, locales
scripts/build.mjs       esbuild host/client build
test/                   Node tests (logic, package, binary support)
bin/lazygit/...         pinned lazygit binaries and manifest
lib/                    generated Host/Client bundles (committed)
locale/                 plugin-manager metadata (en/de)
docs/DETAIL.md          plugin detail page
icon.svg                original icon
.forgejo/workflows/     CI (check only; no release workflow yet)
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
