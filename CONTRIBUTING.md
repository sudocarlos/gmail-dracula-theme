# Contributing

- **Repository host & visibility:** Public repository on GitHub (structured for submission to [dracula/dracula-theme](https://github.com/dracula/dracula-theme)), MIT License.

## Project Layout

- `gmail-dracula.user.js` — Single-source-of-truth userscript (desktop Gmail, iOS mobile web Gmail, label color remapper, and `ogs.google.com` Apps/Account popups).
- `gmail-dracula.user.css` — Generated Stylus UserStyle (pure CSS; regenerate with `npm run build:css`).
- `INSTALL.md` — Installation guide rendered on `draculatheme.com`.
- `screenshot.png` — PII-free preview screenshot using mock Dracula emails.
- `scripts/build-usercss.mjs` — Generates and checks `gmail-dracula.user.css` from `gmail-dracula.user.js`.
- `scripts/audit-gmail.mjs` — Local Playwright visual/contrast & selector-coverage audit.
- `scripts/capture-screenshot.mjs` — Local Playwright script to regenerate `screenshot.png` in memory without modifying real Gmail data.

## Commands

```bash
npm install                                     # Install Playwright devDependency
npm run build:css                               # Regenerate gmail-dracula.user.css from gmail-dracula.user.js
npm run check                                   # Syntax-check scripts and verify .user.css is in sync
npm run audit -- --cdp http://127.0.0.1:9222    # Run 10-view Playwright visual/contrast audit
npm run screenshot                              # Regenerate PII-free screenshot.png over CDP
```

## Coding & Theme Conventions

- **Self-contained & privacy-first:** Keep `gmail-dracula.user.js` a single self-contained file with zero external CDN requests or `@require` dependencies.
- **Official Dracula palette only:** Use CSS custom properties (`--dracula-*`) defined in `:root` from [dracula/dracula-theme](https://github.com/dracula/dracula-theme).
- **Cascade safety:** Because the script injects at `@run-at document-start`, UI rules must use `!important` so Gmail's later-loaded Light-theme stylesheets do not override them. Keep `.a3s` email body defaults soft (without blanket `!important`) so rich HTML emails stay readable.
- **Cross-origin popups:** Scope `ogs.google.com` widget styling strictly to `location.search.includes('mail.google.com')` so non-Gmail Google apps are unaffected.
- **Attribution:** Preserve MIT license attributions to Dracula Theme and Catppuccin Userstyles in `LICENSE`, `README.md`, and the userscript header.

## Pull Requests & Screenshots

- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`).
- Keep `@version` in `gmail-dracula.user.js` and `version` in `package.json` in sync.
- Never commit `qa-output/`, browser profiles, cookies, or real inbox PII. Regenerate `screenshot.png` via `npm run screenshot` and inspect it visually before committing.
