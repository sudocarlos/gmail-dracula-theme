# Dracula for [Gmail](https://mail.google.com)

> A dark theme for [Gmail](https://mail.google.com) — available as a pure CSS **Stylus** UserStyle (`gmail-dracula.user.css`) and a full **Userscript** (`gmail-dracula.user.js` for Safari on macOS & iOS, Violentmonkey, and Tampermonkey).

![Screenshot](./screenshot.png)

## Features

- Official [Dracula](https://github.com/dracula/dracula-theme) palette across Inbox, Thread view, Compose, Search & Advanced Search, Quick Settings, Full Settings, Context Menus, and Mobile Web Gmail.
- Automatically remaps Gmail's sidebar icons, label chips, and color picker swatches to official Dracula accents (`#ff5555`, `#ffb86c`, `#f1fa8c`, `#50fa7b`, `#8be9fd`, `#bd93f9`, `#ff79c6`, `#6272a4`, `#bdbfc9`).
- Self-contained single-file userscript (`gmail-dracula.user.js`) with zero external network requests or CDN dependencies.

## Install

All instructions can be found in [INSTALL.md](./INSTALL.md).

## Development & Visual Audit

```bash
npm run build:css                               # Regenerate gmail-dracula.user.css from gmail-dracula.user.js
npm run check                                   # Syntax-check scripts and verify .user.css is in sync
npm run audit -- --cdp http://127.0.0.1:9222    # Run 10-view Playwright visual/contrast audit
```

## Attribution & License

- Color palette: [Dracula Theme](https://github.com/dracula/dracula-theme) (MIT License)
- Base desktop Gmail selectors adapted from [Catppuccin Userstyles](https://github.com/catppuccin/userstyles/tree/main/styles/gmail) (MIT License)
- Licensed under the [MIT License](./LICENSE)
