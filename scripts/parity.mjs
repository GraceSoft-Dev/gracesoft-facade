// Visual parity: each static page next to its 2.x playground page (playground/v2/).
// Both are captured above the fold at 1280×900 in light and dark, and compared pixel by pixel.
// Static is read from its repository at the commit in vendor/facade-static/SOURCE.json, because the
// vendored copy has no fonts or images.
//
//   node scripts/parity.mjs [--from ../gracesoft-facade-static] [--threshold 5] [--only tabs]
//
// Writes parity/ (gitignored): report.md, and for every page over the threshold an image with
// static, Facade and the difference side by side. Run after `pnpm build`.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { staticPages, v2Url } from './port-playground.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const option = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const from = resolve(root, option('from', '../gracesoft-facade-static'));
const threshold = Number(option('threshold', '5'));
const only = option('only', '');
const { commit } = JSON.parse(readFileSync(join(root, 'vendor/facade-static/SOURCE.json'), 'utf8'));
const out = join(root, 'parity');
const size = { width: 1280, height: 900 };
const ports = { static: 4331, facade: 4332 };

// Static at the pinned commit, not whatever is checked out.
const checkout = mkdtempSync(join(tmpdir(), 'facade-static-'));
const tar = execFileSync('git', ['-C', from, 'archive', commit], { maxBuffer: 512 * 1024 * 1024 });
execFileSync('tar', ['-x', '-C', checkout], { input: tar });

await import('./playground-assets.mjs');
const servers = [
  spawn('node', [join(checkout, 'tools/serve.mjs'), String(ports.static)], { stdio: 'ignore' }),
  spawn('node', [join(root, 'scripts/serve.mjs'), '--port', String(ports.facade)], {
    stdio: 'ignore',
  }),
];
const browser = await chromium.launch();
try {
  for (const port of Object.values(ports))
    for (let i = 0; ; i++) {
      if (await fetch(`http://localhost:${port}/`).catch(() => null)) break;
      if (i > 50) throw new Error(`no server on ${port}`);
      await new Promise((r) => setTimeout(r, 100));
    }
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  const shoot = async (url, colorScheme) => {
    const context = await browser.newContext({
      viewport: size,
      colorScheme,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    // Static's icons and demo images come from other origins; without them both sides match.
    await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const image = await page.screenshot();
    await context.close();
    return image;
  };
  const pixels = (png) => sharp(png).removeAlpha().raw().toBuffer();

  const rows = [];
  for (const page of staticPages().filter((p) => p.includes(only)))
    for (const theme of ['light', 'dark']) {
      const [a, b] = await Promise.all([
        shoot(`http://localhost:${ports.static}/${page}`, theme),
        shoot(`http://localhost:${ports.facade}${v2Url(page)}`, theme),
      ]);
      const [pa, pb] = [await pixels(a), await pixels(b)];
      const diff = Buffer.alloc(pa.length, 255);
      let changed = 0;
      for (let i = 0; i < pa.length; i += 3) {
        const delta = Math.max(
          Math.abs(pa[i] - pb[i]),
          Math.abs(pa[i + 1] - pb[i + 1]),
          Math.abs(pa[i + 2] - pb[i + 2]),
        );
        if (delta <= 24) continue; // anti-aliasing and the grain image
        changed++;
        diff.set([200, 0, 60], i);
      }
      const percent = (100 * changed) / (size.width * size.height);
      const image = `${page.replace(/\.html$/, '').replaceAll('/', '-')}-${theme}.png`;
      if (percent > threshold) {
        const raw = { width: size.width, height: size.height, channels: 3 };
        await sharp({
          create: { width: size.width * 3, height: size.height, channels: 3, background: 'white' },
        })
          .composite([
            { input: a, left: 0, top: 0 },
            { input: b, left: size.width, top: 0 },
            {
              input: await sharp(diff, { raw }).png().toBuffer(),
              left: size.width * 2,
              top: 0,
            },
          ])
          .png()
          .toFile(join(out, image));
      }
      rows.push({ page, theme, percent, image: percent > threshold ? image : '' });
    }

  rows.sort((x, y) => y.percent - x.percent);
  const over = rows.filter((r) => r.image);
  writeFileSync(
    join(out, 'report.md'),
    [
      `# Parity with gracesoft-facade-static at ${commit.slice(0, 7)}`,
      '',
      `${over.length} of ${rows.length} captures differ by more than ${threshold}%.`,
      '',
      '| Page | Theme | Differs | Image |',
      '| --- | --- | --- | --- |',
      ...rows.map((r) => `| ${r.page} | ${r.theme} | ${r.percent.toFixed(1)}% | ${r.image} |`),
      '',
    ].join('\n'),
  );
  console.log(`parity: ${over.length} of ${rows.length} over ${threshold}% → parity/report.md`);
} finally {
  await browser.close();
  for (const server of servers) server.kill();
  rmSync(checkout, { recursive: true, force: true });
}
