// @vitest-environment node
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
// @ts-expect-error -- plain ESM script without types
import { generateBrand } from '../../scripts/brand.mjs';

const root = resolve(import.meta.dirname, '../..');
let dir: string;
const quiet = { log: () => {}, warn: () => {} };

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'facade-brand-'));
  mkdirSync(join(dir, 'brand'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const size = async (file: string) => {
  const m = await sharp(join(dir, 'public', file)).metadata();
  return [m.width, m.height];
};

describe('facade brand', () => {
  it('generates the full favicon set, manifest and head snippet from logo-s.png', async () => {
    for (const f of ['logo-s.png', 'logo.svg', 'logo.dark.svg', 'wordmark.svg', 'og.png'])
      copyFileSync(join(root, 'brand', f), join(dir, 'brand', f));

    const { files, warnings } = await generateBrand({
      brand: join(dir, 'brand'),
      out: join(dir, 'public'),
      name: 'GraceSoft Test',
      ...quiet,
    });

    expect(warnings).toEqual([]);
    expect(files).toEqual(
      expect.arrayContaining([
        'favicon.ico',
        'favicon-32.png',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
        'site.webmanifest',
        'brand/head.html',
        'brand/og.png',
        'brand/logo.svg',
        'brand/logo.dark.svg',
      ]),
    );
    expect(await size('favicon-32.png')).toEqual([32, 32]);
    expect(await size('apple-touch-icon.png')).toEqual([180, 180]);
    expect(await size('icon-192.png')).toEqual([192, 192]);
    expect(await size('icon-512.png')).toEqual([512, 512]);

    const ico = readFileSync(join(dir, 'public/favicon.ico'));
    expect(ico.readUInt16LE(2)).toBe(1); // type: icon
    expect(ico.readUInt16LE(4)).toBe(3); // 16, 32, 48

    const manifest = JSON.parse(readFileSync(join(dir, 'public/site.webmanifest'), 'utf8'));
    expect(manifest.name).toBe('GraceSoft Test');
    for (const icon of manifest.icons) {
      expect(existsSync(join(dir, 'public', icon.src))).toBe(true);
      expect(icon.sizes).toMatch(/^\d+x\d+$/);
    }

    const head = readFileSync(join(dir, 'public/brand/head.html'), 'utf8');
    expect(head).toContain('<meta property="og:image" content="/brand/og.png">');
    expect(head).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png">');
  });

  it('warns when logo-s.png is smaller than 512×512', async () => {
    await sharp({
      create: {
        width: 256,
        height: 256,
        channels: 4,
        background: { r: 55, g: 42, b: 172, alpha: 1 },
      },
    })
      .png()
      .toFile(join(dir, 'brand/logo-s.png'));
    const { warnings } = await generateBrand({
      brand: join(dir, 'brand'),
      out: join(dir, 'public'),
      ...quiet,
    });
    expect(warnings.some((w: string) => w.includes('256×256'))).toBe(true);
    expect(warnings.some((w: string) => w.includes('og.png is missing'))).toBe(true);
  });

  it('fails clearly without logo-s.png', async () => {
    await expect(
      generateBrand({ brand: join(dir, 'brand'), out: join(dir, 'public'), ...quiet }),
    ).rejects.toThrow(/logo-s\.png/);
  });
});
