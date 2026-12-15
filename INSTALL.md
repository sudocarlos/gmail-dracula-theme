### [Gmail](https://mail.google.com)

#### Install with Stylus (Chrome, Brave, Edge, Firefox)

1. Install the [Stylus](https://add0n.com/stylus.html) browser extension.
2. Open the raw [`gmail-dracula.user.css`](https://github.com/sudocarlos/gmail-dracula-theme/raw/main/gmail-dracula.user.css) file (or copy its contents into a new Stylus style) and click **Install style**.
3. Open or reload [Gmail](https://mail.google.com).

> Pure CSS with zero JavaScript. If you also want automatic Dracula label color remapping, use the `.user.js` option below.

#### Install with Userscripts (Safari on macOS & iOS)

1. Install the open-source [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887) Safari extension on macOS and/or iOS.
2. Save [`gmail-dracula.user.js`](https://github.com/sudocarlos/gmail-dracula-theme/raw/main/gmail-dracula.user.js) into your Userscripts directory (use an **iCloud Drive** folder such as `iCloud Drive/Userscripts` and select **Keep Downloaded** to sync between macOS and iOS).
3. Enable **Userscripts** in Safari Settings and allow it on `mail.google.com` (and optionally `ogs.google.com` to theme the Google Apps and Account popups).
4. Open [Gmail](https://mail.google.com), click the **Userscripts** (`</>`) toolbar icon once so it indexes `gmail-dracula.user.js`, and reload the page.

> **macOS "Add to Dock" Web App:** If you use Gmail via Safari's *File → Add to Dock*, open **Gmail → Settings → Extensions** inside the Gmail web app and enable **Userscripts** for `mail.google.com` (and `ogs.google.com`) there as well.

#### Install with Violentmonkey or Tampermonkey (Chrome, Brave, Edge, Firefox)

1. Install [Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/).
2. Open [`gmail-dracula.user.js`](https://github.com/sudocarlos/gmail-dracula-theme/raw/main/gmail-dracula.user.js) to install (or paste it into a new userscript), then save and reload [Gmail](https://mail.google.com).

> Includes automatic Dracula label color remapping in addition to the full CSS theme.

#### Activating Theme

- Works out of the box on Gmail's default **Light** theme.
- For the cleanest fallback if Google changes an obfuscated class name, you can optionally switch Gmail's built-in theme to **Dark** (*Quick settings → Theme → Dark*).
