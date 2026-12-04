// 2.x playground bootstrap: registers static's navigation config (vendored, same-origin) with
// Facade's menu component, then starts Facade. Pages carry <html data-gs-no-auto-init> so the
// configs exist before any <nav data-config> initialises.
import { initFacade, registerMenu } from '/dist/facade.js';
import { menus } from '/vendor/facade-static/scripts/config/navigation.js';

/** Static writes root-relative paths ("components/tabs.html"); the playground serves them here. */
const toPlayground = (href) =>
  /^(?:[a-z][a-z\d+\-.]*:|\/|#)/i.test(href)
    ? href
    : `/playground/v2/${href}`.replace(/index\.html$/, '');

function rebase(entry) {
  const out = { ...entry };
  if (out.href) out.href = toPlayground(out.href);
  if (out.items) out.items = out.items.map(rebase);
  if (out.columns) out.columns = out.columns.map((c) => ({ ...c, items: c.items.map(rebase) }));
  if (out.footer) out.footer = rebase(out.footer);
  if (out.featured?.link) out.featured = { ...out.featured, link: rebase(out.featured.link) };
  return out;
}

for (const [key, config] of Object.entries(menus))
  registerMenu(key, { ...config, items: config.items.map(rebase) });

initFacade();
