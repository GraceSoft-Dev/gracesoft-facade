// Dev only: gracesoft-facade-static's accessibility smoke audit (vendor/facade-static/tools/audit.js)
// over every playground page. From the console of any playground page (`pnpm serve`):
//
//   const { audit } = await import('/playground/audit.js'); console.table(await audit());
//
// Names, labels, alt text, broken aria-* references, heading order and duplicate landmarks, per
// page. Static's SEO checks are left out: the playground isn't meant for search.
import { auditDocument } from '/vendor/facade-static/tools/audit.js';

export const issues = (doc) => auditDocument(doc).filter((issue) => !issue.startsWith('seo:'));

/** Audit `paths` (default: every page in pages.json), each in a hidden frame. */
export async function audit(paths) {
  paths ??= await (await fetch('/playground/pages.json')).json();
  const results = {};
  for (const path of paths) {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    document.body.append(frame);
    await new Promise((resolve) => {
      frame.addEventListener('load', resolve, { once: true });
      frame.src = path;
    });
    await new Promise((resolve) => setTimeout(resolve, 500)); // components load on demand
    const found = [...new Set(issues(frame.contentDocument))];
    if (found.length) results[path] = found;
    frame.remove();
  }
  return results;
}
