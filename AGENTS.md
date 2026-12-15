# AGENTS.md

Instructions for AI coding agents maintaining this repository on GitHub.

## Repository Scope

- **Deliverables:** `gmail-dracula.user.js` is the single source of truth for CSS and JS; `gmail-dracula.user.css` is the generated Stylus UserStyle built from it via `npm run build:css`. Never edit `gmail-dracula.user.css` by hand. Keep both self-contained (zero external CDN requests, zero `@require` URLs, zero telemetry).
- **Maintainer scripts:** `scripts/audit-gmail.mjs` and `scripts/capture-screenshot.mjs` are local Playwright ES modules (`"type": "module"`). They are for local developer use only—never run live authenticated Gmail tests in CI.

## Userscript Rules (`gmail-dracula.user.js`)

1. **`!important` on UI rules:** Because `@run-at document-start` injects before Gmail's Light-theme stylesheets load, every Gmail UI declaration must end with `!important`.
2. **Soft email body defaults:** Keep `.a3s, .a3s.aiL` and `.a3s b, .a3s strong` without `!important` so rich HTML newsletters with intentional card backgrounds do not break. Only force `!important` on `.a3s a` links and dark inline text (`#000`–`#333`, `rgb(0..51)`, `black`).
3. **Scoped `ogs.google.com` widgets:** Keep `@match` rules for `ogs.google.com/u/*/widget/app*` and `widget/account*` gated on `location.search.includes('mail.google.com')` so other Google Workspace apps are untouched.
4. **Label color remapper:** When tuning `DRACULA_CHROMA` hue anchors or `LABEL_SELECTOR`, verify all 9 Gmail preset colors (red, orange, yellow, green, blue, purple, pink, light gray, dark gray) still map to their expected Dracula colors and keep `el.dataset.draculaLabel` caching to prevent `MutationObserver` loops.
5. **Version sync:** Keep `@version` in `gmail-dracula.user.js` and `"version"` in `package.json` identical. Update `INSTALL.md` if `@match` domains or browser permissions change.

## Playwright Script Safety (`scripts/`)

- **CDP workflow:** Google rejects sign-in on Playwright-launched Chromium due to `--enable-automation`. Document and use `--cdp http://127.0.0.1:9222` against a separate normal browser instance launched with `--user-data-dir` outside the repo (`~/.cache/...`).
- **Strictly non-destructive:** `audit-gmail.mjs` must never send, delete, archive, star, or modify real emails or account settings. `capture-screenshot.mjs` must only mutate DOM text in memory via `createElement` / `textContent` / `replaceChildren` (respecting Gmail's Trusted Types CSP—never use `innerHTML`).
- **Privacy & PII:** Never commit `qa-output/`, browser profile directories, cookies, or screenshots containing real emails, names, or addresses. Visually inspect `screenshot.png` after any re-capture.

## Verification Before Every Commit

1. After editing CSS in `gmail-dracula.user.js`, run `npm run build:css` to regenerate `gmail-dracula.user.css`.
2. Run `npm run check` (`node --check` on all JS files + `build-usercss.mjs --check` to confirm `.user.css` is up to date and braces are balanced).
3. Verify no accidental PII or private hostnames exist in tracked files (`git diff`).
4. Use Conventional Commits and never force-push or amend on `main`.
