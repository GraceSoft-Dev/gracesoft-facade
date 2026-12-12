/**
 * Scrollspy: marks the link to the section being read, as the page scrolls. Also in gracesoft-facade-static.
 *
 * <nav data-component="scrollspy" data-nav aria-label="On this page">
 *   <ul><li><a href="#plan">Plan</a></li> <li><a href="#price">Price</a></li></ul>
 * </nav>
 *
 * The current link gets aria-current="location". Options: data-offset="120": how far below the
 * top of the viewport a section becomes current (default: the page's scroll-padding + 24px).
 * Events: facade:scrollspy-change { link, section }
 */
import { emit } from '../core/utils';

interface Entry {
  link: HTMLAnchorElement;
  section: HTMLElement;
}

export class Scrollspy {
  readonly root: HTMLElement;
  readonly entries: Entry[];
  current: Entry | null = null;
  private frame = 0;
  private readonly stop = new AbortController();

  constructor(root: HTMLElement) {
    this.root = root;
    this.entries = [...root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')].flatMap((link) => {
      const section = document.getElementById(decodeURIComponent(link.hash.slice(1)));
      return section ? [{ link, section }] : [];
    });
    const { signal } = this.stop;
    const queue = () => {
      this.frame ||= requestAnimationFrame(() => {
        this.frame = 0;
        this.update();
      });
    };
    // Capture: also hears sections scrolling inside a container.
    document.addEventListener('scroll', queue, { capture: true, passive: true, signal });
    window.addEventListener('resize', queue, { signal });
    this.update();
  }

  /** Re-read the scroll position. */
  update(): void {
    const page = document.documentElement;
    const offset = this.offset();
    const started = this.entries.filter((e) => e.section.getBoundingClientRect().top <= offset);
    let next = started.at(-1) ?? null;
    // A short last section never reaches the top.
    const scrolls = page.scrollHeight > page.clientHeight;
    if (scrolls && Math.ceil(window.scrollY + page.clientHeight) >= page.scrollHeight) {
      const onScreen = this.entries.filter(
        (e) => e.section.getBoundingClientRect().top < page.clientHeight,
      );
      next = onScreen.at(-1) ?? next;
    }
    if (next === this.current) return;
    this.current?.link.removeAttribute('aria-current');
    next?.link.setAttribute('aria-current', 'location');
    this.current = next;
    if (next) emit(this.root, 'scrollspy-change', { ...next });
  }

  private offset(): number {
    if (this.root.dataset.offset) return Number(this.root.dataset.offset);
    return (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 24;
  }

  destroy(): void {
    cancelAnimationFrame(this.frame);
    this.stop.abort();
  }
}

export default (el: HTMLElement): Scrollspy => new Scrollspy(el);
