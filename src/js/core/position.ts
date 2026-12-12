// Places a floating element (tooltip, popover) beside its anchor. Facade only.
// CSS anchor positioning is newer than the browser floor, so this measures and sets top/left
// through the CSSOM (allowed by a strict CSP).

export type Placement = 'top' | 'right' | 'bottom' | 'left';

const OPPOSITE: Record<Placement, Placement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};
/** Pixels between the two, and between the floating element and the viewport edge. */
const GAP = 8;

export const toPlacement = (value: string | undefined, fallback: Placement): Placement =>
  value !== undefined && Object.hasOwn(OPPOSITE, value) ? (value as Placement) : fallback;

/** Put `el` on a side of `anchor`: the opposite side if it doesn't fit, always in the viewport. */
export function placeNear(el: HTMLElement, anchor: Element, placement: Placement): void {
  Object.assign(el.style, { position: 'fixed', inset: 'auto', margin: '0', top: '0', left: '0' });
  // Reduced motion gives every property a 0.01ms transition, which would leave `box` below at the
  // old place: only fades may animate.
  el.style.transitionProperty = 'opacity, display, overlay';
  // The stylesheet anchors plain popovers with CSS where it can; here the numbers decide.
  el.style.setProperty('position-area', 'none');
  const a = anchor.getBoundingClientRect();
  const box = el.getBoundingClientRect();
  const { clientWidth: vw, clientHeight: vh } = document.documentElement;
  const room: Record<Placement, number> = {
    top: a.top - box.height,
    bottom: vh - a.bottom - box.height,
    left: a.left - box.width,
    right: vw - a.right - box.width,
  };
  const fits = room[placement] >= GAP || room[placement] >= room[OPPOSITE[placement]];
  const side = fits ? placement : OPPOSITE[placement];

  let x = a.left + (a.width - box.width) / 2;
  let y = a.top + (a.height - box.height) / 2;
  if (side === 'top') y = a.top - box.height - GAP;
  if (side === 'bottom') y = a.bottom + GAP;
  if (side === 'left') x = a.left - box.width - GAP;
  if (side === 'right') x = a.right + GAP;
  x = Math.max(GAP, Math.min(x, vw - box.width - GAP));
  y = Math.max(GAP, Math.min(y, vh - box.height - GAP));

  // `box` is where 0,0 landed: not the viewport's corner inside a transformed ancestor.
  el.style.left = `${x - box.left}px`;
  el.style.top = `${y - box.top}px`;
  el.dataset.side = side;
}

/** Keep `el` beside `anchor` while the page scrolls or resizes. Returns a stop function. */
export function followAnchor(el: HTMLElement, anchor: Element, placement: Placement): () => void {
  const stop = new AbortController();
  const place = () => placeNear(el, anchor, placement);
  const { signal } = stop;
  window.addEventListener('scroll', place, { capture: true, passive: true, signal });
  window.addEventListener('resize', place, { signal });
  place();
  return () => stop.abort();
}
