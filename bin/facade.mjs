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
          Usage: facade check <files…>
  skill   Install the GraceSoft UI rules as a Claude skill.
          Options: --dir <skills dir> (.claude/skills)`;

if (command === 'brand') {
  const { main } = await import('../scripts/brand.mjs');
  await main(args);
} else if (command === 'check') {
  const { main } = await import('../scripts/check.mjs');
  main(args);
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
