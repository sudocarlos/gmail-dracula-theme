#!/usr/bin/env node
/**
 * Local Playwright audit for gmail-dracula.user.js.
 *
 * Attaches to an already-signed-in Chromium/Brave browser over CDP, injects
 * gmail-dracula.user.js at document-start, walks non-destructive Gmail views,
 * and reports:
 *   - visible bright/white backgrounds outside .a3s email bodies
 *   - low-contrast dark-on-dark or light-on-light text (including inherited backgrounds)
 *   - dead/rotated Gmail CSS selectors that matched 0 elements across all views
 *
 * Privacy: outputs only tag names, CSS classes, roles, and RGB values
 * (never aria-label, email text, or addresses).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const USERSCRIPT_PATH = path.join(REPO_ROOT, 'gmail-dracula.user.js');
const QA_OUT_DIR = path.join(REPO_ROOT, 'qa-output');
const DEFAULT_CDP = 'http://127.0.0.1:9222';
const MOBILE_SAFARI_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

function usage() {
  console.log(`Usage: node scripts/audit-gmail.mjs [options]

Options:
  --cdp <url>     CDP endpoint of a signed-in browser (default: ${DEFAULT_CDP})
  --screenshots   Save view screenshots to qa-output/ (gitignored)
  --json          Print raw JSON report to stdout
  -h, --help      Show this help message

Exit codes:
  0  No visual/contrast findings
  1  Visual or contrast findings detected
  2  Usage error or Gmail login required`);
}

export function parseCliArgs(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    strict: true,
    allowPositionals: false,
    options: {
      cdp: { type: 'string', default: DEFAULT_CDP },
      screenshots: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (positionals.length > 0) {
    throw new Error(`Unexpected argument: ${positionals[0]}`);
  }
  if (!values.cdp || values.cdp.startsWith('-')) {
    throw new Error(`Missing or invalid value for --cdp: "${values.cdp || ''}"`);
  }
  return values;
}

export function parseColor(str) {
  if (!str) return null;
  const srgb = str.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?/i);
  if (srgb) return [+srgb[1] * 255, +srgb[2] * 255, +srgb[3] * 255, srgb[4] === undefined ? 1 : +srgb[4]];
  const rgb = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?/i);
  return rgb ? [+rgb[1], +rgb[2], +rgb[3], rgb[4] === undefined ? 1 : +rgb[4]] : null;
}

export function isDraculaYellow(bg) {
  return Boolean(
    bg &&
      Math.round(bg[0]) === 241 &&
      Math.round(bg[1]) === 250 &&
      Math.round(bg[2]) === 140,
  );
}

export function extractGmailSelectors(userscriptSrc) {
  const match = userscriptSrc.match(/const css = `([\s\S]*?)`;/);
  if (!match) return [];
  const css = match[1].replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = new Set();
  for (const m of css.matchAll(/([^{}@]+)\{/g)) {
    for (const raw of m[1].split(',')) {
      const sel = raw
        .trim()
        .replace(/:(hover|focus|focus-visible|focus-within|active|visited)\b/g, '');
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
    const isYellow = (bg) =>
      bg && Math.round(bg[0]) === 241 && Math.round(bg[1]) === 250 && Math.round(bg[2]) === 140;
    const effectiveBg = (el) => {
      for (let cur = el; cur; cur = cur.parentElement) {
        const c = parse(getComputedStyle(cur).backgroundColor);
        if (c && c[3] >= 0.35) return c;
      }
      return parse(getComputedStyle(document.documentElement).backgroundColor);
    };
    const sig = (el) => [
      el.tagName.toLowerCase(),
      el.className && typeof el.className === 'string'
        ? '.' + el.className.trim().split(/\s+/).slice(0, 4).join('.')
        : '',
      el.getAttribute('role') ? `[role="${el.getAttribute('role')}"]` : '',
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
      const bgOpaque = bg && bg[3] >= 0.35;
      const id = `${sig(el.parentElement || el)} > ${sig(el)}`;

      if (bgOpaque && !isYellow(bg) && lum(bg) > 215 && !el.closest('.a3s')) {
        whiteBg.add(`${id} (${cs.backgroundColor})`);
      }

      const hasDirectText = [...el.childNodes].some(
        (n) => n.nodeType === 3 && n.textContent.trim().length > 0,
      );
      if (fg && fg[3] >= 0.35 && hasDirectText && !el.closest('.a3s')) {
        const effBg = bgOpaque ? bg : effectiveBg(el.parentElement);
        if (effBg) {
          const effBgStr = `rgb(${Math.round(effBg[0])}, ${Math.round(effBg[1])}, ${Math.round(effBg[2])})`;
          if (lum(effBg) < 85 && lum(fg) < 95) {
            darkOnDark.add(`${id} (fg:${cs.color} bg:${effBgStr})`);
          }
          if (lum(effBg) > 200 && lum(fg) > 175) {
            lightOnLight.add(`${id} (fg:${cs.color} bg:${effBgStr})`);
          }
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

  const browser = await chromium.connectOverCDP(opts.cdp);
  let page = null;
  let cdpSession = null;

  try {
    const context = browser.contexts()[0] || (await browser.newContext({ viewport: { width: 1366, height: 860 } }));
    page = await context.newPage();
    await page.setViewportSize({ width: 1366, height: 860 });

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

    // Wait briefly for Gmail SPA shell or detect sign-in redirect
    await page.waitForTimeout(4000);
    if (page.url().includes('accounts.google.com') || page.url().includes('workspace.google.com')) {
      console.error(
        `Not signed in to Gmail in the browser at ${opts.cdp}. Sign in there first, then re-run \`npm run audit\`.`,
      );
      return 2;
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
      const filterBtn = page
        .locator('button[aria-label*="Show search options"], button[aria-label*="Advanced search"]')
        .first();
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

    // 6. First already-read thread (never open unread mail)
    await page.goto('https://mail.google.com/mail/u/0/#inbox', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const firstReadRow = page.locator('tr.zA.yO').first();
    if (await firstReadRow.isVisible().catch(() => false)) {
      await firstReadRow.click();
      await capture('08-thread');
    } else {
      console.error('Skipping 08-thread: no already-read email visible in inbox.');
    }

    // 7. Mobile Web Gmail (requires mobile User-Agent so Gmail serves /mail/mu/*)
    cdpSession = await context.newCDPSession(page);
    await cdpSession.send('Emulation.setUserAgentOverride', {
      userAgent: MOBILE_SAFARI_UA,
      platform: 'iPhone',
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('https://mail.google.com/mail/mu/', { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await capture('09-mobile');

    const totalFindings = views.reduce(
      (sum, v) => sum + v.whiteBg.length + v.darkOnDark.length + v.lightOnLight.length,
      0,
    );
    const unmatchedSelectors = trackedSelectors.filter((s) => !allMatched.has(s));

    const report = {
      cdp: opts.cdp,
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
      console.log(`Audited ${views.length} Gmail views — ${totalFindings} visual/contrast findings`);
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

    return totalFindings > 0 ? 1 : 0;
  } finally {
    await cdpSession?.detach().catch(() => {});
    await page?.close().catch(() => {});
    await browser.close().catch(() => {});
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let opts;
  try {
    opts = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }
  if (opts.help) {
    usage();
    process.exit(0);
  }
  runAudit(opts)
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error(err);
      process.exit(2);
    });
}
