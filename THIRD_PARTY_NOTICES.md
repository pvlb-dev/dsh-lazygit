# Third-party notices

The dsh-lazygit plugin code is licensed under Apache-2.0 (see [`LICENSE`](LICENSE)).
The following components are included or closely adapted; their own licences
continue to apply.

| Component | Use | Licence | Text |
|---|---|---|---|
| Lazygit 0.68.0 | Bundled executable and default shortcut reference | MIT, Copyright (c) 2018 Jesse Duffield | [`LICENSES/lazygit-MIT.txt`](LICENSES/lazygit-MIT.txt) |
| @xterm/xterm 6.0.0 | Bundled terminal emulator | MIT, Copyright (c) 2017–2019 The xterm.js authors, 2014–2016 SourceLair Private Company, 2012–2013 Christopher Jeffrey | [`LICENSES/xterm-MIT.txt`](LICENSES/xterm-MIT.txt) |
| @xterm/addon-fit 0.11.0 | Bundled terminal fit addon | MIT, Copyright (c) 2019 The xterm.js authors | [`LICENSES/xterm-addon-fit-MIT.txt`](LICENSES/xterm-addon-fit-MIT.txt) |
| DeepSeek Harness | MIT-licensed terminal panel/controller APIs and terminal integration patterns from which this plugin's xterm glue and theme handling were adapted | MIT, Copyright (c) 2026 DeepSeek | [`LICENSES/dsh-MIT.txt`](LICENSES/dsh-MIT.txt) |

Lazygit's source and release assets are at
<https://github.com/jesseduffield/lazygit/releases/tag/v0.68.0>. The exact
archive and executable SHA-256 values are in [`bin/lazygit/manifest.json`](bin/lazygit/manifest.json).
The upstream licence is also shipped at `bin/lazygit/0.68.0/LICENSE`.

The plugin does not bundle React or other DeepSeek Harness packages; those are
provided by the host application at runtime.
