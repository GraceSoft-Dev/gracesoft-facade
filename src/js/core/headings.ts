// Heading text and ids, shared by the toc and heading-anchors components.

/** A heading's own text, without the "link to this section" anchor heading-anchors adds. */
export function headingText(heading: Element): string {
  const copy = heading.cloneNode(true) as Element;
  copy.querySelectorAll('[data-heading-anchor]').forEach((a) => a.remove());
  return (copy.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** A URL-friendly id from heading text, unique in the document. */
export function uniqueSlug(text: string): string {
  const base =
    text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '') || 'section';
  let id = base;
  for (let n = 2; document.getElementById(id); n++) id = `${base}-${n}`;
  return id;
}

/** The heading's id, giving it one from its text if it has none. */
export function ensureHeadingId(heading: Element): string {
  if (!heading.id) heading.id = uniqueSlug(headingText(heading));
  return heading.id;
}

/** "2,3" → ["h2", "h3"]; anything that isn't a heading level is dropped. */
export const headingLevels = (value: string): string[] =>
  value
    .split(',')
    .map((n) => n.trim())
    .filter((n) => /^[1-6]$/.test(n))
    .map((n) => `h${n}`);
