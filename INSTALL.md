### [Gmail](https://mail.google.com)

#### Install in Safari (macOS & iOS)

1. Install the open-source [Userscripts](https://apps.apple.com/us/app/userscripts/id1463298887) Safari extension on macOS and/or iOS.
2. Download [`gmail-dracula.user.js`](./gmail-dracula.user.js) into your Userscripts directory (use an **iCloud Drive** folder such as `iCloud Drive/Userscripts` and select **Keep Downloaded** to sync between macOS and iOS).
3. Enable **Userscripts** in Safari Settings and allow it on `mail.google.com` (and optionally `ogs.google.com` to theme the Google Apps and Account popups).
4. Open [Gmail](https://mail.google.com), click the **Userscripts** (`</>`) toolbar icon once so it indexes `gmail-dracula.user.js`, and reload the page.

> **macOS "Add to Dock" Web App:** If you use Gmail via Safari's *File → Add to Dock*, open **Gmail → Settings → Extensions** inside the Gmail web app and enable **Userscripts** for `mail.google.com` there as well.

#### Install in Chrome, Brave, Edge, or Firefox

1. Install [Violentmonkey](https://violentmonkey.github.io/) or [Tampermonkey](https://www.tampermonkey.net/).
2. Create a new userscript and paste the contents of [`gmail-dracula.user.js`](./gmail-dracula.user.js) (or install it directly from the raw file URL), then save.
3. Open or reload [Gmail](https://mail.google.com).

#### Activating Theme

- Works out of the box on Gmail's default **Light** theme and automatically remaps Gmail label colors to the official Dracula palette.
- For the cleanest fallback if Google changes an obfuscated class name, you can optionally switch Gmail's built-in theme to **Dark** (*Quick settings → Theme → Dark*).
