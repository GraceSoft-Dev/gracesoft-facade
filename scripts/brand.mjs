// `facade brand`: generates derived brand assets from a product's brand/ folder.
//
//   brand/logo-s.png  →  favicon.ico (16/32/48), favicon-32.png, apple-touch-icon.png (180),
//                        icon-192.png, icon-512.png, site.webmanifest
//   brand/*           →  copied to <out>/brand/ so logos, wordmarks and og.png are served as-is
//   head.html         →  <out>/brand/head.html: the <head> tags referencing all of the above
//
// Options: --brand <dir> (default ./brand) --out <dir> (default ./public)
//          --name <app name> --short-name <name> --theme-color <hex> --background-color <hex>
//          --base <url path where <out> is served, default "/">
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

// sharp and png-to-ico are optional peer dependencies: only the CLI needs them, so the browser
// package keeps zero runtime dependencies.
async function loadDeps() {
  try {
    const [{ default: sharp }, { default: pngToIco }] = await Promise.all([
      import('sharp'),
      import('png-to-ico'),
    ]);
    return { sharp, pngToIco };
  } catch {
    throw new Error('facade brand needs sharp and png-to-ico: pnpm add -D sharp png-to-ico');
  }
}

export const BRAND_FILES = [
  'logo.svg',
  'logo.dark.svg',
  'logo-s.png',
  'wordmark.svg',
  'wordmark.dark.svg',
  'og.png',
];
export const MIN_SOURCE_SIZE = 512;

function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const m = argv[i].match(/^--([\w-]+)(?:=(.*))?$/);
    if (!m) continue;
    const key = m[1].replace(/-(\w)/g, (_, c) => c.toUpperCase());
    opts[key] = m[2] ?? argv[++i];
  }
  return opts;
}

const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

/**
 * Generate favicons, manifest, head snippet and copy brand files.
 * Returns { files, warnings }.
 */
export async function generateBrand(options = {}) {
  const { sharp, pngToIco } = await loadDeps();
  const brandDir = resolve(options.brand ?? 'brand');
  const outDir = resolve(options.out ?? 'public');
  const base = (options.base ?? '/').replace(/\/?$/, '/');
  const name = options.name ?? 'GraceSoft';
  const shortName = options.shortName ?? name;
  // Defaults are GraceSoft Purple 600 / white (raw values are fine here: this is not CSS).
  const themeColor = options.themeColor ?? '#372aac';
  const backgroundColor = options.backgroundColor ?? '#ffffff';
  const log = options.log ?? console.log;
  const warnings = [];
  const warn = (msg) => {
    warnings.push(msg);
    (options.warn ?? console.warn)(`warning: ${msg}`);
  };

  const source = join(brandDir, 'logo-s.png');
  if (!existsSync(source)) throw new Error(`Missing ${source}: the favicon source is required.`);

  const meta = await sharp(source).metadata();
  if ((meta.width ?? 0) < MIN_SOURCE_SIZE || (meta.height ?? 0) < MIN_SOURCE_SIZE) {
    warn(
      `logo-s.png is ${meta.width}×${meta.height}; use at least ${MIN_SOURCE_SIZE}×${MIN_SOURCE_SIZE} for sharp icons.`,
    );
  }
  if (meta.width !== meta.height) warn('logo-s.png is not square; icons will be padded.');

  mkdirSync(join(outDir, 'brand'), { recursive: true });

  const png = (size) =>
    sharp(source)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

  const files = [];
  const write = (file, data) => {
    writeFileSync(join(outDir, file), data);
    files.push(file);
  };

  write('favicon-32.png', await png(32));
  write('apple-touch-icon.png', await png(180));
  write('icon-192.png', await png(192));
  write('icon-512.png', await png(512));
  write('favicon.ico', await pngToIco([await png(16), await png(32), await png(48)]));
  write(
    'site.webmanifest',
    JSON.stringify(
      {
        name,
        short_name: shortName,
        icons: [
          { src: `${base}icon-192.png`, sizes: '192x192', type: 'image/png' },
          { src: `${base}icon-512.png`, sizes: '512x512', type: 'image/png' },
          { src: `${base}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        theme_color: themeColor,
        background_color: backgroundColor,
        display: 'standalone',
      },
      null,
      2,
    ) + '\n',
  );

  for (const file of readdirSync(brandDir)) {
    if (!BRAND_FILES.includes(file)) continue;
    copyFileSync(join(brandDir, file), join(outDir, 'brand', file));
    files.push(`brand/${file}`);
  }
  if (!existsSync(join(brandDir, 'og.png')))
    warn('brand/og.png is missing; link previews will have no image.');
  else {
    const og = await sharp(join(brandDir, 'og.png')).metadata();
    if (og.width !== 1200 || og.height !== 630)
      warn(`og.png is ${og.width}×${og.height}; 1200×630 is recommended.`);
  }

  const head = [
    `<link rel="icon" href="${base}favicon.ico" sizes="48x48">`,
    `<link rel="icon" href="${base}favicon-32.png" type="image/png" sizes="32x32">`,
    `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">`,
    `<link rel="manifest" href="${base}site.webmanifest">`,
    `<meta name="theme-color" content="${escapeHtml(themeColor)}">`,
    `<meta property="og:site_name" content="${escapeHtml(name)}">`,
    `<meta property="og:image" content="${base}brand/og.png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
  ].join('\n');
  write('brand/head.html', head + '\n');

  log(`facade brand: wrote ${files.length} files to ${outDir}`);
  return { files, warnings };
}

export async function main(argv = process.argv.slice(2)) {
  try {
    await generateBrand(parseArgs(argv));
  } catch (err) {
    console.error(`facade brand: ${err.message}`);
    process.exitCode = 1;
  }
}
