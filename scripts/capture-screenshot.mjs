#!/usr/bin/env node
/**
 * Captures a PII-free, Dracula-themed mock Gmail inbox screenshot (screenshot.png)
 * by attaching to an already-signed-in Chromium/Brave CDP session, injecting
 * gmail-dracula.user.js, and replacing visible inbox DOM text in memory only.
 *
 * Usage:
 *   node scripts/capture-screenshot.mjs [--cdp http://127.0.0.1:9222] [--out screenshot.png]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const USERSCRIPT_PATH = path.join(REPO_ROOT, 'gmail-dracula.user.js');
const DEFAULT_CDP = 'http://127.0.0.1:9222';
const DEFAULT_OUT = path.join(REPO_ROOT, 'screenshot.png');

function usage() {
  console.log(`Usage: node scripts/capture-screenshot.mjs [options]

Options:
  --cdp <url>    CDP endpoint of a signed-in browser (default: ${DEFAULT_CDP})
  --out <path>   Output PNG path (default: screenshot.png)
  -h, --help     Show this help message`);
}

export function parseCliArgs(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    strict: true,
    allowPositionals: false,
    options: {
      cdp: { type: 'string', default: DEFAULT_CDP },
      out: { type: 'string', default: DEFAULT_OUT },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (positionals.length > 0) {
    throw new Error(`Unexpected argument: ${positionals[0]}`);
  }
  if (!values.cdp || values.cdp.startsWith('-')) {
    throw new Error(`Missing or invalid value for --cdp: "${values.cdp || ''}"`);
  }
  if (!values.out || values.out.startsWith('-')) {
    throw new Error(`Missing or invalid value for --out: "${values.out || ''}"`);
  }
  return {
    cdp: values.cdp,
    out: path.resolve(values.out),
    help: values.help,
  };
}

const MOCK_LABELS = [
  { name: 'Castle Upkeep', color: '#ffb86c', count: '2' },
  { name: 'Coffin Deliveries', color: '#f1fa8c', count: '1' },
  { name: 'Garlic Alerts', color: '#ff5555', count: '3' },
  { name: 'Nightly Flights', color: '#8be9fd', count: '' },
  { name: 'Renfield Tasks', color: '#bd93f9', count: '4' },
  { name: 'Sunblock Receipts', color: '#ff79c6', count: '18' },
];

const MOCK_EMAILS = [
  {
    sender: 'SPF 5000+ Daily',
    subject: 'FLASH SALE: 90% off Blackout Curtains & UV-Proof Capes',
    snippet: ' — Stop turning to ash at brunch. Use code NOSUN at checkout before dawn...',
    time: '1:04 AM',
    unread: true,
    starred: true,
    label: { name: 'Sunblock Receipts', bg: '#ff79c6' },
  },
  {
    sender: 'Renfield',
    subject: 'Re: Did you remember to lock the crypt?',
    snippet: ' — Master, the spiders got into the pantry again and the bats are unionizing...',
    time: '12:42 AM',
    unread: true,
    starred: false,
    label: { name: 'Renfield Tasks', bg: '#bd93f9' },
  },
  {
    sender: 'Transylvania HOA',
    subject: 'FINAL NOTICE: Unapproved Gargoyles on West Turret',
    snippet: ' — Your rooftop bats exceeded the 11pm decibel limit for the third consecutive century...',
    time: '11:58 PM',
    unread: true,
    starred: false,
    label: { name: 'Castle Upkeep', bg: '#ffb86c' },
  },
  {
    sender: 'Abraham Van Helsing',
    subject: 'LinkedIn Invitation: Abraham wants to connect',
    snippet: ' — "I\'d like to add you to my professional network (strictly wooden stakes, no hard feelings)"...',
    time: '11:19 PM',
    unread: false,
    starred: false,
    label: { name: 'Garlic Alerts', bg: '#ff5555' },
  },
  {
    sender: 'BloodDash',
    subject: 'Your midnight order is 4 minutes away',
    snippet: ' — Driver Igor is approaching Castle Bran. Contactless drop-off at the drawbridge...',
    time: '10:51 PM',
    unread: false,
    starred: true,
    label: { name: 'Coffin Deliveries', bg: '#f1fa8c' },
  },
  {
    sender: 'Mirrors-R-Us',
    subject: 'We noticed you left 0 items in your cart',
    snippet: ' — Still having trouble seeing yourself in our products? Take 15% off today...',
    time: '10:05 PM',
    unread: false,
    starred: false,
    label: null,
  },
  {
    sender: 'Dracula Weekly',
    subject: 'Top 10 Velour Capes for Autumn 1897 (Still Holding Up!)',
    snippet: ' — Plus: Why sleeping upside down is actually great for your lower back...',
    time: 'Nov 2',
    unread: false,
    starred: false,
    label: { name: 'Nightly Flights', bg: '#8be9fd' },
  },
  {
    sender: 'Bram Stoker',
    subject: 'Draft chapters attached — quick fact check',
    snippet: ' — Hey Vlad, was it three wolves or four howling at the Borgo Pass? Sending to print soon...',
    time: 'Oct 31',
    unread: false,
    starred: true,
    label: null,
  },
  {
    sender: 'Garlic-Free Eats',
    subject: 'New Italian Restaurant Opened Near You (We Checked!)',
    snippet: ' — 100% allium-free marinara guaranteed or your immortality back...',
    time: 'Oct 30',
    unread: false,
    starred: false,
    label: { name: 'Garlic Alerts', bg: '#ff5555' },
  },
  {
    sender: 'Coffin & Barrel',
    subject: 'Your Velvet-Lined Oak Box Has Shipped!',
    snippet: ' — Estimated delivery: Tuesday between 11:59 PM and 4:15 AM. Signature required...',
    time: 'Oct 28',
    unread: false,
    starred: false,
    label: { name: 'Coffin Deliveries', bg: '#f1fa8c' },
  },
  {
    sender: 'Nocturnal Airlines',
    subject: 'Red-Eye Miles Expiring Soon — 666,000 pts available',
    snippet: ' — Nonstop bat-class flights from Cluj-Napoca to London Whitby Harbor...',
    time: 'Oct 25',
    unread: false,
    starred: false,
    label: { name: 'Nightly Flights', bg: '#8be9fd' },
  },
];

async function captureScreenshot(opts) {
  const userscriptSrc = fs.readFileSync(USERSCRIPT_PATH, 'utf8');
  const browser = await chromium.connectOverCDP(opts.cdp);
  let page = null;

  try {
    const context = browser.contexts()[0] || (await browser.newContext({ viewport: { width: 1280, height: 800 } }));
    page = await context.newPage();
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.addInitScript((scriptBody) => {
      window.GM = {
        addStyle(css) {
          const inject = () => {
            const s = document.createElement('style');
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

    await page.goto('https://mail.google.com/mail/u/0/#inbox', { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await page.waitForTimeout(2000);
    if (page.url().includes('accounts.google.com') || page.url().includes('workspace.google.com')) {
      console.error(
        `Not signed in to Gmail in the browser at ${opts.cdp}. Sign in there first, then re-run \`npm run screenshot\`.`,
      );
      return 2;
    }

    await page.waitForSelector('tr.zA', { timeout: 20_000 });
    await page.waitForTimeout(1500);

    await page.evaluate(({ labels, emails }) => {
      document.title = 'Inbox (3) - count@dracula.transylvania - Gmail';

      // 1. Replace top-right account avatar with a Dracula "D" badge
      const avatarBtn = document.querySelector('a[aria-label*="Google Account"], a.gb_B');
      if (avatarBtn) {
        avatarBtn.setAttribute('aria-label', 'Google Account: Count Dracula (count@dracula.transylvania)');
        const badge = document.createElement('div');
        badge.style.cssText =
          'width:32px;height:32px;border-radius:50%;background:#bd93f9;color:#21222c;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;';
        badge.textContent = 'D';
        avatarBtn.replaceChildren(badge);
      }

      // 2. Replace Inbox/Drafts unread counts
      const inboxCount = document.querySelector('.aHS-bnt .bsU');
      if (inboxCount) inboxCount.textContent = '3';
      const draftsCount = document.querySelector('.aHS-bnq .bsU');
      if (draftsCount) draftsCount.textContent = '1';

      // 3. Clear Promotions/Social category tab unread pills and sender previews (keep .aKz tab title)
      document.querySelectorAll('[role="tab"] .aKx').forEach((wrap) => {
        for (const child of [...wrap.children]) {
          if (!child.classList.contains('aKz')) child.remove();
        }
      });

      // 4. Replace ALL custom sidebar labels (both colored and default-gray) with Dracula labels
      const sidebarLabels = [...document.querySelectorAll('.TK .TO .TN')].filter(
        (tn) =>
          tn.querySelector('a[href*="#label/"]') ||
          tn.querySelector('.qj[style*="background-color"], .qj[style*="border-color"]'),
      );
      if (sidebarLabels.length) {
        const templateItem = sidebarLabels[0].closest('.aim');
        const container = templateItem?.parentElement;
        while (sidebarLabels.length < labels.length && templateItem && container) {
          const clone = templateItem.cloneNode(true);
          container.appendChild(clone);
          const tn = clone.querySelector('.TN');
          if (tn) sidebarLabels.push(tn);
          else break;
        }
      }
      sidebarLabels.forEach((tn, idx) => {
        const item = labels[idx];
        if (!item) {
          const row = tn.closest('.aim');
          if (row) row.style.display = 'none';
          return;
        }
        const nameEl = tn.querySelector('.nU > a, .n0');
        if (nameEl) {
          nameEl.textContent = item.name;
          nameEl.setAttribute('title', item.name);
        }
        const icon = tn.querySelector('.qj');
        if (icon) {
          icon.style.setProperty('background-color', item.color, 'important');
          icon.style.setProperty('border-color', item.color, 'important');
          icon.dataset.draculaLabel = `${icon.style.backgroundColor}|${icon.style.borderColor}`;
        }
        const countEl = tn.querySelector('.bsU');
        if (countEl) countEl.textContent = item.count;
      });

      // 5. Replace inbox rows with funny Dracula emails
      const tbody = document.querySelector('tr.zA')?.parentElement;
      if (tbody) {
        const existingRows = [...tbody.querySelectorAll('tr.zA')];
        const templateRow = existingRows[0];
        while (existingRows.length < emails.length && templateRow) {
          const clone = templateRow.cloneNode(true);
          tbody.appendChild(clone);
          existingRows.push(clone);
        }
        existingRows.forEach((row, idx) => {
          const mail = emails[idx];
          if (!mail) {
            row.style.display = 'none';
            return;
          }
          row.classList.remove('zE', 'yO', 'x7');
          row.classList.add(mail.unread ? 'zE' : 'yO');

          const senderWrap = row.querySelector('.yX .yW');
          if (senderWrap) {
            const senderSpan = document.createElement('span');
            senderSpan.className = mail.unread ? 'zF' : 'yP';
            senderSpan.setAttribute('email', 'noreply@dracula.transylvania');
            senderSpan.setAttribute('name', mail.sender);
            senderSpan.style.fontWeight = mail.unread ? '700' : '400';
            senderSpan.textContent = mail.sender;
            senderWrap.replaceChildren(senderSpan);
          }

          const subjEl = row.querySelector('.bog span, .bog, .bqe');
          if (subjEl) {
            subjEl.textContent = mail.subject;
            subjEl.style.fontWeight = mail.unread ? '700' : '400';
          }

          const snipEl = row.querySelector('.y2');
          if (snipEl) snipEl.textContent = mail.snippet;

          const timeEl = row.querySelector('.xW span, .xW');
          if (timeEl) {
            timeEl.textContent = mail.time;
            timeEl.setAttribute('title', mail.time);
            timeEl.style.fontWeight = mail.unread ? '700' : '400';
          }

          const star = row.querySelector('td.apU > .T-KT');
          if (star) {
            star.classList.toggle('T-KT-Jp', !!mail.starred);
            star.classList.toggle('aXw', !mail.starred);
          }

          row.querySelectorAll('.brd, .ar.as').forEach((el) => el.remove());
          if (mail.label) {
            const subjectWrap = row.querySelector('.y6');
            if (subjectWrap) {
              const chip = document.createElement('span');
              chip.className = 'ar as';
              chip.style.cssText = 'display:inline-flex;align-items:center;margin-right:6px;vertical-align:middle;';
              const pill = document.createElement('span');
              pill.className = 'at';
              pill.style.cssText = `background-color:${mail.label.bg} !important;color:#21222c !important;border-radius:4px;padding:1px 6px;font-size:11px;font-weight:600;line-height:16px;`;
              pill.textContent = mail.label.name;
              chip.appendChild(pill);
              subjectWrap.prepend(chip);
            }
          }
        });
      }

      // 6. Update pagination text
      const countSpan = document.querySelector('.Dj');
      if (countSpan) countSpan.textContent = '1–11 of 666';
    }, { labels: MOCK_LABELS, emails: MOCK_EMAILS });

    await page.waitForTimeout(600);
    await page.screenshot({ path: opts.out });
    console.log('Saved screenshot to', opts.out);
    return 0;
  } finally {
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
  captureScreenshot(opts)
    .then((code) => process.exit(code))
    .catch((err) => {
      console.error(err);
      process.exit(2);
    });
}
