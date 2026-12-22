# GIT.md — the agent's git identity

Part of the dsh-lazygit manual. The map is the product repo's `AGENTS.md`.

## Identity and signing

The resident agent has its own Forgejo identity.

- Account: Forgejo login `dsh`, email `dsh@pvlb.dev`.
- Commit identity: global `user.name=dsh`, `user.email=dsh@pvlb.dev`.
- Signing: GPG, `commit.gpgsign=true`; the key is registered on the `dsh`
  account and Forgejo shows commits as verified.
- SSH key: `~/.ssh/id_ed25519_forgejo`, registered on `dsh_pvlb-dev`; the global
  SSH config selects it for `git.pvlb.dev`.
- GPG agent runs as user units; no root is involved.
- Global `gpg.program` is the `~/.local/bin/gpg-git` shim (`gpg --lock-never`).
  A `workspace-write` session mounts `~/.gnupg` read-only, so the shim is what
  lets signed commits work without disabling signing. Never disable signing to
  get past a failure.

On this box the sandbox can also make `/etc/ssh/ssh_config.d/` unreadable:

```text
Bad owner or permissions on /etc/ssh/ssh_config.d/20-systemd-ssh-proxy.conf
```

That is the sandbox mount, not a broken key. For one git command, bypass the
system config:

```bash
GIT_SSH_COMMAND='ssh -F /dev/null -o BatchMode=yes -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519_forgejo -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$HOME/.ssh/known_hosts' git push
```

`ssh -T git@git.pvlb.dev` with that command should answer "Hi there, dsh!".
Do not print or commit key material.

## Tokens

- The Forgejo API token is the DSH credential ref `GITEA_TOKEN` in
  `~/.dsh/.credentials.yaml`; `fortea_*` tools read it. Never print it.
- Private repos return 404 to anonymous callers. A clone without the keys looks
  like a missing repository.
- There are no CI secrets for this project yet. The first release is not part of
  the initial implementation.

## Working rules

Commits are signed as `dsh <dsh@pvlb.dev>` and pushed. Default branch is
`master`; feature work uses `feat/<slug>`. Rebase/merge messages and tags use
the same key. Do not commit credentials.
