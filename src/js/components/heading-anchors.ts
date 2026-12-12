/**
 * Heading anchors: a "link to this section" after each heading. Ported from
 * gracesoft-facade-static.
 *
 * <article class="prose" data-component="heading-anchors" data-levels="2,3">…</article>
 *
 * Each heading gets an id if it has none, then a named, keyboard-reachable link that CSS shows on
 * hover and focus. Options: data-levels (default "2,3"). A heading with data-no-anchor is skipped.
 */
import { ensureHeadingId, headingLevels, headingText } from '../core/headings';

export class HeadingAnchors {
  readonly root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.update();
  }

  /** Add the links headings don't have yet. Call it after replacing the content. */
  update(): void {
    const levels = headingLevels(this.root.dataset.levels ?? '2,3');
    if (!levels.length) return;
    for (const heading of this.root.querySelectorAll<HTMLElement>(levels.join(','))) {
      if (heading.hasAttribute('data-no-anchor') || heading.querySelector('[data-heading-anchor]'))
        continue;
      const title = headingText(heading);
      const link = document.createElement('a');
      link.href = `#${ensureHeadingId(heading)}`;
      link.dataset.headingAnchor = '';
      const mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '#';
      const label = document.createElement('span');
      label.className = 'visually-hidden';
      label.textContent = `Link to section: ${title}`;
      link.append(mark, label);
      heading.append(link);
    }
  }
}

export default (el: HTMLElement): HeadingAnchors => new HeadingAnchors(el);
