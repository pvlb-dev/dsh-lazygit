# Third-party notices

The dsh-lazygit plugin code is licensed under Apache-2.0 (see [`LICENSE`](LICENSE)).
One third-party component is distributed with the plugin:

| Component | Use | Licence | Text |
|---|---|---|---|
| Lazygit 0.69.0 | Bundled executable | MIT, Copyright (c) 2018 Jesse Duffield | [`LICENSES/lazygit-MIT.txt`](LICENSES/lazygit-MIT.txt) |

Lazygit's source and release assets are at
<https://github.com/jesseduffield/lazygit/releases/tag/v0.69.0>. The exact
archive and executable SHA-256 values are in [`bin/lazygit/manifest.json`](bin/lazygit/manifest.json).
The upstream licence is also shipped at `bin/lazygit/0.69.0/LICENSE`.

The plugin does not bundle xterm, React or other DeepSeek Harness packages.
The terminal rendering, retention and recovery are provided by the installed
DeepSeek Harness terminal plugin at runtime.
