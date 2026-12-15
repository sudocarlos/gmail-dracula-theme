#!/usr/bin/env node
/**
 * Generates gmail-dracula.user.css (Stylus format) directly from
 * gmail-dracula.user.js so both files share a single source of truth.
 *
 * Usage:
 *   node scripts/build-usercss.mjs [--check]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SRC_PATH = path.join(REPO_ROOT, 'gmail-dracula.user.js');
const OUT_PATH = path.join(REPO_ROOT, 'gmail-dracula.user.css');
const PKG_PATH = path.join(REPO_ROOT, 'package.json');

const indent = (block) =>
  block
    .trim()
    .split('\n')
    .map((line) => (line.length ? `  ${line}` : ''))
    .join('\n');

export function buildUserCss(src) {
  const version = src.match(/\/\/\s*@version\s+([^\s]+)/)?.[1];
  if (!version) {
    throw new Error('Missing @version header in gmail-dracula.user.js');
  }

  const cssMatch = src.match(/const css = `([\s\S]*?)`;/);
  const ogsMatch = src.match(/const ogsCss = `([\s\S]*?)`;/);
  if (!cssMatch || !ogsMatch) {
    throw new Error('Failed to extract css / ogsCss blocks from gmail-dracula.user.js');
  }

  for (const [name, block] of [
    ['css', cssMatch[1]],
    ['ogsCss', ogsMatch[1]],
  ]) {
    if (block.includes('\\') || block.includes('${')) {
      throw new Error(
        `Unsupported JS escape or template interpolation in ${name} block; unescape before generating .user.css`,
      );
    }
  }

  const output = `/* ==UserStyle==
@name           Dracula for Gmail
@namespace      github.com/dracula/gmail
@version        ${version}
@description    Official Dracula color theme for Gmail
@author         Dracula Theme & Contributors
@license        MIT
==/UserStyle== */

/*
 * Generated from gmail-dracula.user.js via \`npm run build:css\`. Do not edit directly.
 *
 * Palette: Official Dracula Theme (https://github.com/dracula/dracula-theme, MIT License)
 * Base desktop Gmail selectors adapted from Catppuccin Userstyles
 * (https://github.com/catppuccin/userstyles/tree/main/styles/gmail, MIT License).
 */

@-moz-document domain("mail.google.com") {
${indent(cssMatch[1])}
}

@-moz-document regexp("https://ogs\\\\.google\\\\.com/u/[0-9]+/widget/(app|account).*mail\\\\.google\\\\.com.*") {
${indent(ogsMatch[1])}
}
`;

  return { output, version };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const src = fs.readFileSync(SRC_PATH, 'utf8');
  let output;
  let version;
  try {
    ({ output, version } = buildUserCss(src));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }

  if (process.argv.includes('--check')) {
    const pkg = JSON.parse(fs.readFileSync(PKG_PATH, 'utf8'));
    if (pkg.version !== version) {
      console.error(`Version mismatch: package.json (${pkg.version}) != gmail-dracula.user.js (${version})`);
      process.exit(1);
    }
    const existing = fs.existsSync(OUT_PATH) ? fs.readFileSync(OUT_PATH, 'utf8') : '';
    if (existing !== output) {
      console.error('gmail-dracula.user.css is out of date. Run `npm run build:css`.');
      process.exit(1);
    }
    const opens = (output.match(/\{/g) || []).length;
    const closes = (output.match(/\}/g) || []).length;
    if (opens !== closes) {
      console.error(`Unbalanced braces in gmail-dracula.user.css (${opens} != ${closes})`);
      process.exit(1);
    }
    console.log(`OK: gmail-dracula.user.css up to date (${opens} blocks, v${version})`);
  } else {
    fs.writeFileSync(OUT_PATH, output, 'utf8');
    console.log(`Generated ${path.relative(REPO_ROOT, OUT_PATH)} (v${version})`);
  }
}
