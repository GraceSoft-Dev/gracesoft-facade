// Builds dist/icons/: one SVG sprite per set (lucide.svg, ph.svg, ph-bold.svg, …), an index of
// names + search tags for the icon browser, and the icon licences. Run by `pnpm build`.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { buildSprite, iconSets, listIcons, pkgDir } from './icons-lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist/icons');
mkdirSync(out, { recursive: true });

const index = { sets: {} };
const lucideTags = JSON.parse(readFileSync(join(pkgDir('lucide-static'), 'tags.json'), 'utf8'));

for (const [id, set] of Object.entries(iconSets())) {
  const names = listIcons(id);
  const sprite = buildSprite(id, names);
  writeFileSync(join(out, `${id}.svg`), sprite);
  index.sets[id] = { label: set.label, licence: set.licence, count: names.length, icons: names };
  console.log(
    `${(id + '.svg').padEnd(18)} ${String(names.length).padStart(5)} icons  ${(sprite.length / 1024).toFixed(0).padStart(5)} KiB  ${(gzipSync(sprite).length / 1024).toFixed(0).padStart(4)} KiB gz`,
  );
}
// Search keywords (Lucide publishes tags; Phosphor names are descriptive enough).
index.tags = Object.fromEntries(
  Object.entries(lucideTags).filter(([name]) => index.sets.lucide.icons.includes(name)),
);
writeFileSync(join(out, 'index.json'), JSON.stringify(index));

copyFileSync(join(pkgDir('lucide-static'), 'LICENSE'), join(out, 'LICENSE-lucide.txt'));
copyFileSync(join(pkgDir('@phosphor-icons/core'), 'LICENSE'), join(out, 'LICENSE-phosphor.txt'));
