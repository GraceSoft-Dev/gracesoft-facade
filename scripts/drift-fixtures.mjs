// V2-M10 drift test, JS half: renders the shared head/stage/logo/theme-toggle markup with
// @gracesoft-dev/facade/server (dist/server.js) and writes it next to the Blade call that must
// produce the same HTML. adapters/blade/tests/DriftTest.php renders each Blade call and compares;
// tests/unit/drift.test.ts fails when this file is stale.
//
//   node scripts/drift-fixtures.mjs          write adapters/blade/tests/fixtures/drift.json
//   node scripts/drift-fixtures.mjs --check  exit 1 if it is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const FIXTURE = resolve(root, 'adapters/blade/tests/fixtures/drift.json');

/**
 * Each case: the Blade source, the Laravel config it runs under, the server output, and how to
 * compare (`exact`, or `tags`: same set of tags in any order, for <head>).
 * @param {typeof import('../src/js/server')} server
 */
export function driftCases(server) {
  const feedback = 'https://example.com/feedback?a=1&b=2';
  return [
    {
      name: 'head',
      compare: 'tags',
      blade: '<x-gs::head nonce="abc123" title="Capture" description="Notes & tasks" />',
      config: {},
      html: server.headTags({
        nonce: 'abc123',
        title: 'Capture',
        description: 'Notes & tasks',
        url: 'http://localhost',
      }),
    },
    {
      name: 'head-theme-colors',
      compare: 'tags',
      blade: '<x-gs::head nonce="n" />',
      config: { 'facade.theme_color': '#123456', 'facade.theme_color_dark': '#0a0a0a' },
      html: server.headTags({
        nonce: 'n',
        url: 'http://localhost',
        themeColor: '#123456',
        themeColorDark: '#0a0a0a',
      }),
    },
    {
      name: 'head-fonts-preload',
      compare: 'tags',
      blade: '<x-gs::head nonce="n" />',
      config: { 'facade.fonts_url': '/vendor/facade/fonts' },
      html: server.headTags({
        nonce: 'n',
        url: 'http://localhost',
        fontsUrl: '/vendor/facade/fonts',
      }),
    },
    ...['alpha', 'beta', 'early_access', 'stable'].flatMap((stage) => [
      {
        name: `stage-badge-${stage}`,
        compare: 'exact',
        blade: '<x-gs::stage-badge />',
        config: { 'facade.stage': stage },
        html: server.stageBadgeHTML(stage),
      },
      {
        name: `html-attributes-${stage}`,
        compare: 'exact',
        blade: '<html lang="en"@facadeHtmlAttributes>',
        config: { 'facade.stage': stage, 'facade.feedback_url': feedback },
        html: `<html lang="en"${server.htmlAttributes({ stage, feedbackUrl: feedback })}>`,
      },
    ]),
    {
      name: 'html-attributes-register',
      compare: 'exact',
      blade: "<html lang=\"en\"@facadeHtmlAttributes(['density' => 'compact'])>",
      config: { 'facade.register': 'quiet', 'facade.theme_legacy_keys': ['old-theme', 'mode'] },
      html: `<html lang="en"${server.htmlAttributes({ stage: 'stable', register: 'quiet', density: 'compact', legacyThemeKeys: ['old-theme', 'mode'] })}>`,
    },
    {
      name: 'logo',
      compare: 'exact',
      blade: '<x-gs::logo alt="GraceSoft" />',
      config: { 'facade.brand_url': '/brand/' },
      html: server.logoHTML({ alt: 'GraceSoft' }),
    },
    {
      name: 'wordmark',
      compare: 'exact',
      blade: '<x-gs::logo kind="wordmark" alt="GraceSoft Capture" />',
      config: { 'facade.brand_url': '/assets/brand' },
      html: server.logoHTML({
        kind: 'wordmark',
        alt: 'GraceSoft Capture',
        brandUrl: '/assets/brand',
      }),
    },
    {
      name: 'theme-toggle',
      compare: 'exact',
      blade: '<x-gs::theme-toggle />',
      config: {},
      html: server.themeToggleHTML(),
    },
  ];
}

export const serialise = (cases) => `${JSON.stringify(cases, null, 2)}\n`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await import(pathToFileURL(resolve(root, 'dist/server.js')).href);
  const text = serialise(driftCases(server));
  if (process.argv.includes('--check')) {
    if (readFileSync(FIXTURE, 'utf8') !== text) {
      console.error('drift.json is stale: run `node scripts/drift-fixtures.mjs`');
      process.exit(1);
    }
    console.log('drift fixtures: up to date');
  } else {
    writeFileSync(FIXTURE, text);
    console.log(`drift fixtures: ${driftCases(server).length} cases → ${FIXTURE}`);
  }
}
