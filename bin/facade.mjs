#!/usr/bin/env node
// GraceSoft Facade CLI.
//   facade brand [--brand ./brand] [--out ./public] [--name "GraceSoft X"] [--base /]
const [command, ...args] = process.argv.slice(2);

const help = `Usage: facade <command>

Commands:
  brand   Generate favicons, site.webmanifest and head tags from brand/logo-s.png,
          and copy brand files for serving.
          Options: --brand <dir> (./brand)  --out <dir> (./public)  --name <name>
                   --short-name <name>  --theme-color <hex>  --background-color <hex>
                   --base <url path> (/)
  check   Lint templates/CSS against the Facade rules (unknown gs-* classes, raw colours,
          inline styles, arbitrary values, Tailwind default palette, font names).
          --no-tailwind also flags Tailwind-only syntax (md:, hover:).
          Usage: facade check [--no-tailwind] <files…>
  icons   Lucide + Phosphor icon sprites for <use> / data-gs-icon.
          facade icons --out public/icons                  all sets, all icons
          facade icons --out public/icons --scan resources only icons your files reference
          facade icons --only lucide:house,ph-bold:gear    just these
          facade icons --search arrow                      find names
          facade icons --list ph-fill                      list a set
          Sets: lucide, ph, ph-thin, ph-light, ph-bold, ph-fill, ph-duotone
  migrate Move 1.x token names to 2.x (HTML, Blade, Astro, Svelte, Vue, JS/TS, CSS), and
          list gs-* classes that have a 2.x pattern. Idempotent.
          Usage: facade migrate [--dry-run] [--quiet] <files or folders…>
  skill   Install the GraceSoft UI rules as a Claude skill.
          Options: --dir <skills dir> (.claude/skills)`;

if (command === 'icons') {
  const { main } = await import('../scripts/icons-cli.mjs');
  await main(args);
} else if (command === 'brand') {
  const { main } = await import('../scripts/brand.mjs');
  await main(args);
} else if (command === 'check') {
  const { main } = await import('../scripts/check.mjs');
  main(args);
} else if (command === 'migrate') {
  const { main } = await import('../scripts/migrate.mjs');
  process.exitCode = main(args);
} else if (command === 'skill') {
  // Installs the AI rules as a Claude skill: .claude/skills/gracesoft-facade/SKILL.md
  const { cpSync } = await import('node:fs');
  const { resolve } = await import('node:path');
  const dirArg = args.indexOf('--dir');
  const dir = resolve(dirArg > -1 ? args[dirArg + 1] : '.claude/skills');
  cpSync(
    new URL('../dist/skill/gracesoft-facade', import.meta.url),
    resolve(dir, 'gracesoft-facade'),
    {
      recursive: true,
    },
  );
  console.log(`facade skill: installed to ${resolve(dir, 'gracesoft-facade')}`);
} else {
  console.log(help);
  if (command && command !== 'help' && command !== '--help') process.exitCode = 1;
}
