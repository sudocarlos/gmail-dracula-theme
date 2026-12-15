#!/usr/bin/env node
/**
 * Local Playwright audit for gmail-dracula.user.js.
 *
 * Launches a persistent local browser profile, injects gmail-dracula.user.js
 * at document-start, walks non-destructive Gmail views, and reports:
 *   - visible bright/white backgrounds outside .a3s email bodies
 *   - low-contrast dark-on-dark or light-on-light text
 *   - dead/rotated Gmail CSS selectors that matched 0 elements across all views
 *
 * Privacy: stores browser profile in ~/.cache/gmail-dracula-audit (outside repo)
 * and outputs only CSS selectors + RGB values (never email text or addresses).
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const USERSCRIPT_PATH = path.join(REPO_ROOT, 'gmail-dracula.user.js');
const DEFAULT_PROFILE = path.join(
  process.env.XDG_CACHE_HOME || path.join(os.homedir(), '.cache'),
  'gmail-dracula-audit',
);
const QA_OUT_DIR = path.join(REPO_ROOT, 'qa-output');

function usage() {
  console.log(`Usage: node scripts/audit-gmail.mjs [options]

Options:
  --login                Open headed browser so you can sign in to Gmail once
  --browser <name>       Browser engine: chromium (default), brave, or webkit
  --channel <name>       Chromium channel (e.g. chrome) if Google blocks bundled Chromium
  --executable-path <p>  Custom Chromium-based browser binary path
  --cdp <url>            Attach to an already-running browser via CDP (e.g. http://127.0.0.1:9222)
  --profile <dir>        Persistent profile dir (default: ${DEFAULT_PROFILE})
  --headless             Run headless (requires an already-signed-in profile)
  --screenshots          Save view screenshots to qa-output/ (gitignored)
  --json                 Print raw JSON report to stdout
  -h, --help             Show this help message

Exit codes:
  0  No visual/contrast findings
  1  Visual or contrast findings detected
  2  Usage error or Gmail login required`);
}

function parseArgs(argv) {
  const opts = {
    login: false,
    browser: 'chromium',
    channel: undefined,
    executablePath: undefined,
    cdp: undefined,
    profile: DEFAULT_PROFILE,
    headless: false,
    screenshots: false,
    json: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') opts.help = true;
    else if (arg === '--login') opts.login = true;
    else if (arg === '--headless') opts.headless = true;
    else if (arg === '--screenshots') opts.screenshots = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--browser' && argv[i + 1]) opts.browser = argv[++i];
    else if (arg === '--channel' && argv[i + 1]) opts.channel = argv[++i];
    else if (arg === '--executable-path' && argv[i + 1]) opts.executablePath = path.resolve(argv[++i]);
    else if (arg === '--cdp' && argv[i + 1]) opts.cdp = argv[++i];
    else if (arg === '--profile' && argv[i + 1]) opts.profile = path.resolve(argv[++i]);
    else {
      console.error(`Unknown argument: ${arg}`);
      process.exit(2);
    }
  }
  if (!['chromium', 'brave', 'webkit'].includes(opts.browser)) {
    console.error(`Unsupported --browser "${opts.browser}". Use "chromium", "brave", or "webkit".`);
    process.exit(2);
  }
  return opts;
}

function findBraveExecutable() {
  const candidates = [
    path.join(os.homedir(), 'Applications/Brave Browser.app/Contents/MacOS/Brave Browser'),
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function extractGmailSelectors(userscriptSrc) {
  const match = userscriptSrc.match(/const css = `([\s\S]*?)`;/);
  if (!match) return [];
  const css = match[1].replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = new Set();
  for (const m of css.matchAll(/([^{}@]+)\{/g)) {
    for (const raw of m[1].split(',')) {
      const sel = raw.trim();
      // Track obfuscated Gmail class selectors (e.g. .J-Z, .amn, .r4, .IU)
      if (/^\.[A-Za-z0-9_-]+/.test(sel) && !sel.includes('::')) {
        selectors.add(sel);
      }
    }
  }
  return [...selectors];
}

async function scanCurrentView(page, trackedSelectors) {
  return page.evaluate((selectors) => {
    const parse = (s) => {
      if (!s) return null;
      const srgb = s.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/i);
      if (srgb) return [+srgb[1] * 255, +srgb[2] * 255, +srgb[3] * 255, srgb[4] === undefined ? 1 : +srgb[4]];
      const rgb = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?/i);
      return rgb ? [+rgb[1], +rgb[2], +rgb[3], rgb[4] === undefined ? 1 : +rgb[4]] : null;
    };
    const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sig = (el) => [
      el.tagName.toLowerCase(),
      el.className && typeof el.className === 'string'
        ? '.' + el.className.trim().split(/\s+/).slice(0, 4).join('.')
        : '',
      el.getAttribute('role') ? `[role="${el.getAttribute('role')}"]` : '',
      el.getAttribute('aria-label')
        ? `[aria-label="${el.getAttribute('aria-label').slice(0, 28)}"]`
        : '',
    ].join('');

    const whiteBg = new Set();
    const darkOnDark = new Set();
    const lightOnLight = new Set();

    for (const el of document.querySelectorAll('body *')) {
      const rect = el.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;

      const bg = parse(cs.backgroundColor);
      const fg = parse(cs.color);
      const bgVis = bg && (bg[3] === undefined || bg[3] > 0);
      const id = `${sig(el.parentElement || el)} > ${sig(el)}`;

      // Ignore Dracula Yellow (#f1fa8c) label chips/icons
      const isDraculaYellow = bg && bg[0] === 241 && bg[1] === 250 && bg[2] === 140;
      if (bgVis && !isDraculaYellow && lum(bg) > 215 && !el.closest('.a3s')) {
        whiteBg.add(`${id} (${cs.backgroundColor})`);
      }

      const hasDirectText = [...el.childNodes].some(
        (n) => n.nodeType === 3 && n.textContent.trim().length > 0,
      );
      if (fg && bgVis && hasDirectText && !el.closest('.a3s')) {
        if (lum(bg) < 85 && lum(fg) < 95) {
          darkOnDark.add(`${id} (fg:${cs.color} bg:${cs.backgroundColor})`);
        }
        if (lum(bg) > 200 && lum(fg) > 175) {
          lightOnLight.add(`${id} (fg:${cs.color} bg:${cs.backgroundColor})`);
        }
      }
    }

    const matchedSelectors = [];
    for (const sel of selectors) {
      try {
        if (document.querySelector(sel)) matchedSelectors.push(sel);
      } catch {
        // Ignore selectors unsupported by querySelector
      }
    }

    return {
      whiteBg: [...whiteBg],
      darkOnDark: [...darkOnDark],
      lightOnLight: [...lightOnLight],
      matchedSelectors,
    };
  }, trackedSelectors);
}

async function runAudit(opts) {
  const userscriptSrc = fs.readFileSync(USERSCRIPT_PATH, 'utf8');
  const trackedSelectors = extractGmailSelectors(userscriptSrc);
  if (opts.screenshots) fs.mkdirSync(QA_OUT_DIR, { recursive: true });
  const engine = opts.browser === 'webkit' ? webkit : chromium;

  let browser = null;
  let context;
  let page;

  if (opts.cdp) {
    browser = await chromium.connectOverCDP(opts.cdp);
    context = browser.contexts()[0] || (await browser.newContext({ viewport: { width: 1366, height: 860 } }));
    page = await context.newPage();
    await page.setViewportSize({ width: 1366, height: 860 });
  } else {
    fs.mkdirSync(opts.profile, { recursive: true });
    const launchOpts = {
      headless: opts.login ? false : opts.headless,
      viewport: { width: 1366, height: 860 },
    };
    if (opts.browser === 'brave') {
      const bravePath = opts.executablePath || findBraveExecutable();
      if (!bravePath) {
        console.error('Brave Browser not found. Pass --executable-path <path-to-brave>.');
        process.exit(2);
      }
      launchOpts.executablePath = bravePath;
    } else if (opts.browser === 'chromium') {
      if (opts.executablePath) launchOpts.executablePath = opts.executablePath;
      else if (opts.channel) launchOpts.channel = opts.channel;
    }
    context = await engine.launchPersistentContext(opts.profile, launchOpts);
    page = context.pages()[0] || (await context.newPage());
  }

  // Inject userscript at document-start with GM.addStyle shim
  await page.addInitScript((scriptBody) => {
    window.GM = {
      addStyle(css) {
        const inject = () => {
          const s = document.createElement('style');
          s.dataset.gmailDraculaAudit = 'true';
          s.textContent = css;
          (document.head || document.documentElement).appendChild(s);
        };
        if (document.head || document.documentElement) inject();
        else document.addEventListener('DOMContentLoaded', inject, { once: true });
        return Promise.resolve();
      },
    };
    (0, eval)(scriptBody);
  }, userscriptSrc);

  const consoleErrors = [];
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  await page.goto('https://mail.google.com/mail/u/0/#inbox', {
    waitUntil: 'domcontentloaded',
    timeout: 45_000,
  });

  if (opts.login) {
    console.error('Sign in to Gmail in the open browser window, wait for your Inbox to load, then press Enter here...');
    const rl = readline.createInterface({ input: process.stdin, output: process.stderr });
    await rl.question('');
    rl.close();
  }

  async function cleanup() {
    if (opts.cdp) {
      await page.close().catch(() => {});
      await browser.close().catch(() => {});
    } else {
      await context.close();
    }
  }

  // Wait briefly for Gmail SPA shell or detect sign-in redirect
  await page.waitForTimeout(4000);
  if (page.url().includes('accounts.google.com') || page.url().includes('workspace.google.com')) {
    console.error('Not signed in to Gmail. Sign in first (or run `npm run audit:login`).');
    await cleanup();
    process.exit(2);
  }

  const views = [];
  const allMatched = new Set();

  async function capture(name) {
    await page.waitForTimeout(1200);
    const res = await scanCurrentView(page, trackedSelectors);
    for (const s of res.matchedSelectors) allMatched.add(s);
    if (opts.screenshots) {
      await page.screenshot({ path: path.join(QA_OUT_DIR, `${name}.png`) });
    }
    views.push({
      view: name,
      whiteBg: res.whiteBg,
      darkOnDark: res.darkOnDark,
      lightOnLight: res.lightOnLight,
    });
  }

  // 1. Inbox
  await capture('01-inbox');

  // 2. Search dropdown & Advanced search modal
  const searchInput = page.locator('form[role="search"] input').first();
  if (await searchInput.isVisible().catch(() => false)) {
    await searchInput.click();
    await capture('02-search-dropdown');
    const filterBtn = page.locator('button[aria-label*="Show search options"], button[aria-label*="Advanced search"]').first();
    if (await filterBtn.isVisible().catch(() => false)) {
      await filterBtn.click();
      await capture('03-advanced-search');
      const toInput = page.locator('.ZF-zT input.ZH.nr.aQf, .ZF-z6 input.ZH.nr.aQf').first();
      if (await toInput.isVisible().catch(() => false)) {
        await toInput.fill('a');
        await capture('03b-advanced-search-autocomplete');
        await toInput.fill('');
      }
    }
    await page.keyboard.press('Escape');
  }

  // 3. Compose window (non-destructive: discard empty draft)
  const composeBtn = page.locator('.z0 > .L3, [gh="cm"]').first();
  if (await composeBtn.isVisible().catch(() => false)) {
    await composeBtn.click();
    await capture('04-compose');
    const discardBtn = page.locator('[aria-label*="Discard draft"]').first();
    if (await discardBtn.isVisible().catch(() => false)) {
      await discardBtn.click();
    } else {
      await page.keyboard.press('Escape');
    }
  }

  // 4. Quick settings drawer
  const gearBtn = page.locator('[aria-label="Settings"], [data-tooltip="Settings"]').first();
  if (await gearBtn.isVisible().catch(() => false)) {
    await gearBtn.click();
    await capture('05-quick-settings');
    await page.keyboard.press('Escape');
  }

  // 5. Full settings (General & Labels)
  await page.goto('https://mail.google.com/mail/u/0/#settings/general', { waitUntil: 'domcontentloaded' });
  await capture('06-settings-general');
  await page.goto('https://mail.google.com/mail/u/0/#settings/labels', { waitUntil: 'domcontentloaded' });
  await capture('07-settings-labels');

  // 6. First thread (read-only)
  await page.goto('https://mail.google.com/mail/u/0/#inbox', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  const firstRow = page.locator('tr.zA').first();
  if (await firstRow.isVisible().catch(() => false)) {
    await firstRow.click();
    await capture('08-thread');
  }

  // 7. Mobile viewport check
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('https://mail.google.com/mail/u/0/#inbox', { waitUntil: 'domcontentloaded' });
  await capture('09-mobile');

  await cleanup();

  const totalFindings = views.reduce(
    (sum, v) => sum + v.whiteBg.length + v.darkOnDark.length + v.lightOnLight.length,
    0,
  );
  const unmatchedSelectors = trackedSelectors.filter((s) => !allMatched.has(s));

  const report = {
    browser: opts.browser,
    viewsAudited: views.length,
    totalFindings,
    consoleErrors,
    views,
    selectorCoverage: {
      tracked: trackedSelectors.length,
      matched: allMatched.size,
      unmatchedSample: unmatchedSelectors.slice(0, 30),
    },
  };

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Audited ${views.length} Gmail views (${opts.browser}) — ${totalFindings} visual/contrast findings`);
    for (const v of views) {
      const n = v.whiteBg.length + v.darkOnDark.length + v.lightOnLight.length;
      console.log(`  ${n === 0 ? 'PASS' : 'WARN'} ${v.view}: whiteBg=${v.whiteBg.length} darkOnDark=${v.darkOnDark.length} lightOnLight=${v.lightOnLight.length}`);
      for (const item of v.whiteBg) console.log(`       whiteBg: ${item}`);
      for (const item of v.darkOnDark) console.log(`       darkOnDark: ${item}`);
      for (const item of v.lightOnLight) console.log(`       lightOnLight: ${item}`);
    }
    console.log(`Selector coverage: ${allMatched.size}/${trackedSelectors.length} tracked selectors matched at least once`);
    if (consoleErrors.length) {
      console.log(`Page errors (${consoleErrors.length}):`, consoleErrors);
    }
  }

  process.exit(totalFindings > 0 ? 1 : 0);
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  usage();
  process.exit(0);
}
runAudit(opts).catch((err) => {
  console.error(err);
  process.exit(2);
});
