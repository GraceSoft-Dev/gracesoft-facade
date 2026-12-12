/**
 * Table of contents: marks the section in view, and can build its own list. Ported from
 * gracesoft-facade-static.
 *
 * <nav data-component="toc" data-source="[data-legal]" aria-label="On this page">
 *   <ol><li><a href="#who-we-are">Who we are</a></li>…</ol>     (leave <ol> out to build it)
 * </nav>
 *
 * Write the list in HTML when you can, so it works without JavaScript. Options: data-source, a
 * selector (default "main"); data-levels, the headings to list when building (default "2";
 * "2,3" nests the h3s). The current link gets aria-current="location".
 * Events: facade:toc-change { id }
 */
import { ensureHeadingId, headingLevels, headingText } from '../core/headings';
import { closestTo, emit } from '../core/utils';

const LINK = "a[href^='#']";
const idOf = (link: HTMLAnchorElement): string => decodeURIComponent(link.hash.slice(1));

export class Toc {
  readonly root: HTMLElement;
  readonly source: Element;
  readonly links: HTMLAnchorElement[];
  readonly targets: HTMLElement[];
  currentId: string | null = null;
  private readonly visible = new Set<Element>();
  private readonly observer: IntersectionObserver | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    const source = document.querySelector(root.dataset.source ?? 'main');
    if (!source) throw new Error('[facade] toc: data-source matched nothing');
    this.source = source;
    if (!root.querySelector(LINK)) this.build();

    this.links = [...root.querySelectorAll<HTMLAnchorElement>(LINK)];
    this.targets = this.links
      .map((a) => document.getElementById(idOf(a)))
      .filter((t): t is HTMLElement => t !== null);
    if (typeof IntersectionObserver !== 'undefined') {
      // A section is current once its heading passes the top third of the viewport.
      this.observer = new IntersectionObserver((entries) => this.onIntersect(entries), {
        rootMargin: '0px 0px -66% 0px',
      });
      for (const target of this.targets) this.observer.observe(target);
    }
    if (this.targets[0]) this.setCurrent(this.targets[0].id);
    root.addEventListener('click', (event) => {
      const link = closestTo<HTMLAnchorElement>(event, LINK);
      if (link) this.setCurrent(idOf(link));
    });
  }

  private build(): void {
    const levels = headingLevels(this.root.dataset.levels ?? '2');
    const list = document.createElement('ol');
    for (const heading of this.source.querySelectorAll(levels.join(',') || 'h2')) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${ensureHeadingId(heading)}`;
      link.textContent = headingText(heading);
      item.append(link);
      // Top-level headings join the main list; deeper ones nest under the last of them.
      const parent = list.lastElementChild;
      if (heading.localName === levels[0] || !parent) list.append(item);
      else {
        let nested = parent.querySelector(':scope > ol');
        if (!nested) parent.append((nested = document.createElement('ol')));
        nested.append(item);
      }
    }
    this.root.append(list);
  }

  private onIntersect(entries: IntersectionObserverEntry[]): void {
    for (const entry of entries) {
      if (entry.isIntersecting) this.visible.add(entry.target);
      else this.visible.delete(entry.target);
    }
    // The last target above the line is current; else the first one on screen.
    const line = window.innerHeight * 0.34;
    const current =
      this.targets.filter((t) => t.getBoundingClientRect().top < line).at(-1) ??
      this.targets.find((t) => this.visible.has(t));
    if (current) this.setCurrent(current.id);
  }

  setCurrent(id: string): void {
    if (this.currentId === id) return;
    this.currentId = id;
    for (const link of this.links) {
      if (idOf(link) === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    emit(this.root, 'toc-change', { id });
  }

  destroy(): void {
    this.observer?.disconnect();
  }
}

export default (el: HTMLElement): Toc => new Toc(el);
