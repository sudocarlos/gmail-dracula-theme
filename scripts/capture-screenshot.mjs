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
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const USERSCRIPT_PATH = path.join(REPO_ROOT, 'gmail-dracula.user.js');

const args = process.argv.slice(2);
let cdpUrl = 'http://127.0.0.1:9222';
let outPath = path.join(REPO_ROOT, 'screenshot.png');

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--cdp' && args[i + 1]) cdpUrl = args[++i];
  else if (args[i] === '--out' && args[i + 1]) outPath = path.resolve(args[++i]);
  else if (args[i] === '-h' || args[i] === '--help') {
    console.log('Usage: node scripts/capture-screenshot.mjs [--cdp http://127.0.0.1:9222] [--out screenshot.png]');
    process.exit(0);
  }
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

const userscriptSrc = fs.readFileSync(USERSCRIPT_PATH, 'utf8');
const browser = await chromium.connectOverCDP(cdpUrl);
const context = browser.contexts()[0] || (await browser.newContext({ viewport: { width: 1280, height: 800 } }));
const page = await context.newPage();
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
await page.waitForSelector('tr.zA', { timeout: 20_000 });
await page.waitForTimeout(2000);

await page.evaluate(({ labels, emails }) => {
  document.title = 'Inbox (3) - count@dracula.transylvania - Gmail';

  // 1. Replace top-right account avatar with a Dracula "D" badge
  const avatarBtn = document.querySelector('a[aria-label*="Google Account"], a.gb_B');
  if (avatarBtn) {
    avatarBtn.setAttribute('aria-label', 'Google Account: Count Dracula (count@dracula.transylvania)');
    const badge = document.createElement('div');
    badge.style.cssText = 'width:32px;height:32px;border-radius:50%;background:#bd93f9;color:#21222c;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;';
    badge.textContent = 'D';
    avatarBtn.replaceChildren(badge);
  }

  // 2. Replace Inbox/Drafts unread counts
  const inboxCount = document.querySelector('.aHS-bnt .bsU');
  if (inboxCount) inboxCount.textContent = '3';
  const draftsCount = document.querySelector('.aHS-bnq .bsU');
  if (draftsCount) draftsCount.textContent = '1';

  // 3. Replace (and clone if needed) custom sidebar labels with Dracula labels
  const sidebarLabels = [...document.querySelectorAll('.TK .TO .TN')].filter((tn) =>
    tn.querySelector('.qj[style*="background-color"], .qj[style*="border-color"]')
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

  // 4. Replace inbox rows with funny Dracula emails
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

      const senderEls = row.querySelectorAll('.yX .yW span[email], .yX .yW .bA4 span, .yX .yW .zF, .yX .yW .yP');
      senderEls.forEach((s) => {
        s.textContent = mail.sender;
        if (s.hasAttribute('email')) s.setAttribute('email', 'noreply@dracula.transylvania');
        if (s.hasAttribute('name')) s.setAttribute('name', mail.sender);
        s.style.fontWeight = mail.unread ? '700' : '400';
      });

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

  // 5. Update pagination text
  const countSpan = document.querySelector('.Dj');
  if (countSpan) countSpan.textContent = '1–11 of 666';
}, { labels: MOCK_LABELS, emails: MOCK_EMAILS });

await page.waitForTimeout(600);
await page.screenshot({ path: outPath });
await page.close();
await browser.close();
console.log('Saved screenshot to', outPath);
