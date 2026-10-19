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
                   --base <url path> (/)`;

if (command === 'brand') {
  const { main } = await import('../scripts/brand.mjs');
  await main(args);
} else {
  console.log(help);
  if (command && command !== 'help' && command !== '--help') process.exitCode = 1;
}
