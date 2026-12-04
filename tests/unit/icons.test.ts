// @vitest-environment node
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildSprite, icon, iconSets, listIcons, scanIconNames } from '@gracesoft-dev/facade/icons';
// @ts-expect-error -- plain ESM script without types
import { scanFolders, writeSprites } from '../../scripts/icons-cli.mjs';

const root = resolve(import.meta.dirname, '../..');
const tmp = mkdtempSync(join(tmpdir(), 'facade-icons-'));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe('@gracesoft-dev/facade/icons (Node)', () => {
  it('ships Lucide and all six Phosphor weights', () => {
    expect(Object.keys(iconSets())).toEqual([
      'lucide',
      'ph',
      'ph-thin',
      'ph-light',
      'ph-bold',
      'ph-fill',
      'ph-duotone',
    ]);
    expect(listIcons('lucide').length).toBeGreaterThan(1500);
    for (const set of ['ph', 'ph-bold', 'ph-duotone']) {
      expect(listIcons(set)).toContain('house');
      expect(listIcons(set).length).toBeGreaterThan(1200);
    }
    // Weight suffixes are stripped from names.
    expect(listIcons('ph-fill')).not.toContain('house-fill');
  });

  it('renders inline, decorative by default, labelled on request', () => {
    const lucide = icon('lucide:house');
    expect(lucide).toMatch(
      /^<svg class="gs-icon" xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 24 24"/,
    );
    expect(lucide).toContain('stroke="currentColor"');
    expect(lucide).toContain('aria-hidden="true"');
    expect(lucide).not.toContain('<!--');

    const ph = icon('ph-bold:gear', { label: 'Settings "now"', class: 'gs-icon--lg' });
    expect(ph).toContain('class="gs-icon gs-icon--lg"');
    expect(ph).toContain('viewBox="0 0 256 256"');
    expect(ph).toContain('fill="currentColor"');
    expect(ph).toContain('role="img" aria-label="Settings &quot;now&quot;"');
  });

  it('rejects unknown sets, icons and malformed names', () => {
    expect(() => icon('fa:house')).toThrow(/Unknown icon set/);
    expect(() => icon('lucide:not-a-real-icon')).toThrow(/Unknown icon/);
    expect(() => icon('house')).toThrow(/Invalid icon name/);
  });

  it('builds sprites of <symbol> elements keyed by icon name', () => {
    const sprite = buildSprite('lucide', ['house', 'user']);
    expect(sprite.match(/<symbol /g)).toHaveLength(2);
    expect(sprite).toContain(
      '<symbol id="house" viewBox="0 0 24 24" fill="none" stroke="currentColor"',
    );
    expect(sprite).not.toMatch(/\sclass=|\swidth=|\sheight=|<!--/);
  });

  it('the build ships a full sprite per set, an index and both licences', () => {
    const dist = resolve(root, 'dist/icons');
    const indexJson = JSON.parse(readFileSync(join(dist, 'index.json'), 'utf8'));
    for (const set of Object.keys(iconSets())) {
      const sprite = readFileSync(join(dist, `${set}.svg`), 'utf8');
      expect(sprite.match(/<symbol /g)?.length, set).toBe(indexJson.sets[set].count);
      expect(sprite).toContain('<symbol id="house"');
    }
    expect(readFileSync(join(dist, 'LICENSE-lucide.txt'), 'utf8')).toMatch(/ISC/);
    expect(readFileSync(join(dist, 'LICENSE-phosphor.txt'), 'utf8')).toMatch(/MIT/);
  });

  it('scans templates for icon references', () => {
    expect(
      scanIconNames(
        `<i data-gs-icon="lucide:house"></i> icon('ph-bold:gear') <x-gs::icon name="ph:user" /> graph:x`,
      ),
    ).toEqual(['lucide:house', 'ph-bold:gear', 'ph:user']);
  });

  it('scans 2.x data-icon hosts the way the runtime resolves them (V2-M10)', () => {
    expect(
      scanIconNames(
        `<span data-icon="mail"></span><span data-icon-weight="bold" data-icon="ph:github-logo"></span>
         <span data-icon="phosphor:moon"></span><span data-icon="lu:sun" data-icon-weight="bold"></span>`,
      ),
    ).toEqual(['lucide:mail', 'ph-bold:github-logo', 'ph:moon', 'lucide:sun']);
  });

  it('facade icons --scan builds trimmed sprites from what a project uses', () => {
    const src = join(tmp, 'src');
    mkdirSync(join(src, 'views'), { recursive: true });
    writeFileSync(join(src, 'views/a.blade.php'), '<x-gs::icon name="lucide:house" /> lucide:nope');
    writeFileSync(join(src, 'b.js'), "icon('ph-fill:heart')");
    const { valid, unknown } = scanFolders([src]);
    expect(valid).toEqual(['lucide:house', 'ph-fill:heart']);
    expect(unknown).toEqual(['lucide:nope']);
    const out = join(tmp, 'public/icons');
    writeSprites(out, valid);
    expect(readFileSync(join(out, 'lucide.svg'), 'utf8').match(/<symbol /g)).toHaveLength(1);
    expect(readFileSync(join(out, 'ph-fill.svg'), 'utf8')).toContain('<symbol id="heart"');
  });
});
