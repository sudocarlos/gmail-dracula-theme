import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  extractGmailSelectors,
  isDraculaYellow,
  parseCliArgs as parseAuditArgs,
  parseColor,
} from './audit-gmail.mjs';
import { buildUserCss } from './build-usercss.mjs';
import { parseCliArgs as parseScreenshotArgs } from './capture-screenshot.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('extractGmailSelectors strips state pseudo-classes and skips pseudo-elements', () => {
  const sample = `
    const css = \`
      .z0 > .L3:hover,
      .z0 > .L3:focus,
      .yO:active,
      .foo::before,
      body { color: red; }
    \`;
  `;
  assert.deepEqual(extractGmailSelectors(sample), ['.z0 > .L3', '.yO']);

  const realSrc = fs.readFileSync(path.join(REPO_ROOT, 'gmail-dracula.user.js'), 'utf8');
  const realSelectors = extractGmailSelectors(realSrc);
  assert.ok(realSelectors.length > 50);
  assert.equal(
    realSelectors.some((s) => /:(hover|focus|active|visited)\b/.test(s)),
    false,
  );
});

test('parseColor and isDraculaYellow handle rgb, rgba, and srgb floats', () => {
  assert.deepEqual(parseColor('rgba(255, 255, 255, 0.08)'), [255, 255, 255, 0.08]);
  assert.equal(isDraculaYellow(parseColor('rgb(241, 250, 140)')), true);
  assert.equal(isDraculaYellow(parseColor('color(srgb 0.945098 0.980392 0.54902)')), true);
  assert.equal(isDraculaYellow(parseColor('rgb(255, 255, 255)')), false);
});

test('audit-gmail CLI parser defaults --cdp and rejects bad flags', () => {
  const defaults = parseAuditArgs([]);
  assert.equal(defaults.cdp, 'http://127.0.0.1:9222');
  assert.equal(defaults.json, false);

  assert.throws(() => parseAuditArgs(['--login']));
  assert.throws(() => parseAuditArgs(['--cdp', '--json']));
});

test('capture-screenshot CLI parser rejects unknown flags and missing values', () => {
  const custom = parseScreenshotArgs(['--out', '/tmp/preview.png']);
  assert.equal(custom.out, '/tmp/preview.png');

  assert.throws(() => parseScreenshotArgs(['--output', '/tmp/preview.png']));
  assert.throws(() => parseScreenshotArgs(['--out', '--cdp']));
});

test('buildUserCss requires @version and rejects JS escapes in CSS blocks', () => {
  assert.throws(
    () => buildUserCss('const css = `body {}`; const ogsCss = `body {}`;'),
    /Missing @version/,
  );
  assert.throws(
    () =>
      buildUserCss(
        '// @version 1.0.0\nconst css = `.a::before { content: "\\\\2022"; }`; const ogsCss = `body {}`;',
      ),
    /Unsupported JS escape/,
  );
  assert.throws(
    () =>
      buildUserCss(
        '// @version 1.0.0\nconst css = `body { color: ${x}; }`; const ogsCss = `body {}`;',
      ),
    /Unsupported JS escape/,
  );
});
