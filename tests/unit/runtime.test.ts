// V2-M6: the 2.x runtime ported from gracesoft-facade-static: registry, events and each
// component's ARIA + keyboard behaviour (jsdom).
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  COMPONENTS,
  destroyComponents,
  getInstance,
  initComponents,
  register,
  watchComponents,
} from '../../src/js/core/registry';
import { emit, readOptions } from '../../src/js/core/utils';
import { iconSpec, renderIcons } from '../../src/js/icons';
import type { Kanban } from '../../src/js/components/kanban';
import { registerMenu } from '../../src/js/core/menu-config';

const flush = () => new Promise((r) => setTimeout(r, 0));
const $ = <E extends Element = HTMLElement>(s: string) => document.querySelector<E>(s)!;
const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, ...init }));
const mount = async (html: string) => {
  document.body.innerHTML = html;
  await initComponents(document);
};

let desktop = true;
beforeAll(() => {
  // jsdom has no layout, matchMedia, CSS.escape or modal dialogs.
  window.matchMedia = vi.fn((query: string) => ({
    matches: query.includes('min-width') ? desktop : false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  Element.prototype.getClientRects = function () {
    return [{}] as unknown as DOMRectList;
  };
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (s: string) => s.replace(/["\\]/g, '\\$&');
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement, v?: string) {
    this.removeAttribute('open');
    if (v !== undefined) this.returnValue = v;
    this.dispatchEvent(new Event('close'));
  };
});

beforeEach(() => {
  desktop = true;
  document.body.innerHTML = '';
  localStorage.clear();
});
afterEach(() => destroyComponents());

describe('registry', () => {
  it("knows static's 23 components, plus popover", () => {
    expect([...COMPONENTS].sort()).toEqual(
      [
        'accordion',
        'attr-switch',
        'carousel',
        'combobox',
        'disclosure',
        'dismissible',
        'dropdown',
        'footer',
        'form-validation',
        'heading-anchors',
        'kanban',
        'menu',
        'modal',
        'popover',
        'responsive-table',
        'scrollspy',
        'sortable-table',
        'stepper',
        'tabs',
        'theme-switcher',
        'toaster',
        'toc',
        'tooltip',
        'tree-view',
      ].sort(),
    );
  });

  it('initialises once, records the names and returns the instance', async () => {
    const init = vi.fn((el: HTMLElement) => ({ el }));
    register('probe', async () => ({ default: init }));
    document.body.innerHTML = '<div data-component="probe"></div>';
    await Promise.all([initComponents(), initComponents()]);
    const el = $('[data-component]');
    expect(init).toHaveBeenCalledTimes(1);
    expect(el.dataset.initialised).toBe('probe');
    expect(getInstance<{ el: HTMLElement }>(el, 'probe')?.el).toBe(el);
  });

  it('hosts several components on one element', async () => {
    register('one', async () => ({ default: () => 1 }));
    register('two', async () => ({ default: () => 2 }));
    await mount('<div data-component="one two"></div>');
    expect($('div').dataset.initialised?.split(' ').sort()).toEqual(['one', 'two']);
  });

  it('warns on an unknown component and keeps going', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount('<div data-component="nope"></div>');
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('Unknown component "nope"'),
      expect.anything(),
    );
    warn.mockRestore();
  });

  it('initialises content added later and destroys removed content', async () => {
    const destroy = vi.fn();
    register('live', async () => ({ default: () => ({ destroy }) }));
    const stop = watchComponents(document.body);
    const el = document.createElement('div');
    el.dataset.component = 'live';
    document.body.append(el);
    await flush();
    await flush();
    expect(getInstance(el, 'live')).not.toBeNull();
    el.remove();
    await flush();
    expect(destroy).toHaveBeenCalledTimes(1);
    expect(getInstance(el, 'live')).toBeNull();
    stop();
  });
});

describe('utils', () => {
  it('readOptions types data attributes by their defaults', () => {
    const el = document.createElement('nav');
    el.dataset.breakpoint = '1024';
    el.dataset.hover = '';
    el.dataset.mode = 'x';
    expect(readOptions(el, { breakpoint: 960, hover: false, mode: 'y', other: true })).toEqual({
      breakpoint: 1024,
      hover: true,
      mode: 'x',
      other: true,
    });
  });

  it('emit dispatches a bubbling, cancelable facade:* event', () => {
    const el = document.createElement('div');
    document.body.append(el);
    const seen = vi.fn((e: Event) => e.preventDefault());
    document.addEventListener('facade:thing', seen, { once: true });
    expect(emit(el, 'thing', { a: 1 })).toBe(false);
    expect((seen.mock.calls[0][0] as CustomEvent).detail).toEqual({ a: 1 });
  });
});

describe('accordion', () => {
  const html = `<div data-component="accordion">
    <h3><button data-accordion-trigger aria-expanded="true">One</button></h3><div data-accordion-panel>1</div>
    <h3><button data-accordion-trigger>Two</button></h3><div data-accordion-panel>2</div></div>`;

  it('wires ARIA, opens one at a time and emits', async () => {
    await mount(html);
    const [one, two] = document.querySelectorAll<HTMLElement>('[data-accordion-trigger]');
    const [p1, p2] = document.querySelectorAll<HTMLElement>('[data-accordion-panel]');
    expect(one.getAttribute('aria-controls')).toBe(p1.id);
    expect(p2.getAttribute('hidden')).toBe('until-found');
    const seen = vi.fn();
    document.addEventListener('facade:accordion-toggle', seen);
    two.click();
    expect(two.getAttribute('aria-expanded')).toBe('true');
    expect(one.getAttribute('aria-expanded')).toBe('false');
    expect(seen).toHaveBeenCalled();
    document.removeEventListener('facade:accordion-toggle', seen);
  });

  it('moves between headers with arrows', async () => {
    await mount(html);
    const [one, two] = document.querySelectorAll<HTMLElement>('[data-accordion-trigger]');
    one.focus();
    key(one, 'ArrowDown');
    expect(document.activeElement).toBe(two);
    key(two, 'Home');
    expect(document.activeElement).toBe(one);
  });
});

describe('tabs', () => {
  it('selects with arrows (auto) and hides other panels', async () => {
    await mount(`<div data-component="tabs"><div role="tablist" aria-label="T">
      <button role="tab" aria-controls="a">A</button><button role="tab" aria-controls="b">B</button></div>
      <div role="tabpanel" id="a">A</div><div role="tabpanel" id="b">B</div></div>`);
    const [a, b] = document.querySelectorAll<HTMLElement>('[role="tab"]');
    expect(a.getAttribute('aria-selected')).toBe('true');
    expect(b.tabIndex).toBe(-1);
    expect($('#b').hidden).toBe(true);
    key(a, 'ArrowRight');
    expect(b.getAttribute('aria-selected')).toBe('true');
    expect($('#a').hidden).toBe(true);
    expect(document.activeElement).toBe(b);
  });
});

describe('disclosure', () => {
  it('toggles its target and label', async () => {
    await mount(`<button data-component="disclosure" aria-controls="m" aria-expanded="false"
      data-label-open="Less" data-label-closed="More">More</button><div id="m">x</div>`);
    const btn = $('button');
    expect($('#m').hidden).toBe(true);
    btn.click();
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect($('#m').hidden).toBe(false);
    expect(btn.textContent).toBe('Less');
  });
});

describe('dismissible', () => {
  it('removes the block and remembers it', async () => {
    await mount(`<main tabindex="-1"><div data-component="dismissible" data-remember="promo">
      <button data-dismiss>×</button></div></main>`);
    $('[data-dismiss]').click();
    expect(document.querySelector('[data-component]')).toBeNull();
    expect(JSON.parse(localStorage.getItem('facade:dismissed')!)).toEqual(['promo']);
    await mount(`<div data-component="dismissible" data-remember="promo"></div>`);
    expect(document.querySelector('[data-component]')).toBeNull();
  });

  it('can be cancelled', async () => {
    await mount(
      `<div data-component="dismissible" data-dismiss-mode="hide"><button data-dismiss>×</button></div>`,
    );
    const stop = (e: Event) => e.preventDefault();
    document.addEventListener('facade:dismiss', stop, { once: true });
    $('[data-dismiss]').click();
    expect($('[data-component]').hidden).toBe(false);
  });
});

describe('dropdown', () => {
  const html = `<div data-component="dropdown"><button data-dropdown-trigger>Actions</button>
    <ul role="menu" data-dropdown-menu aria-label="Actions">
      <li role="none"><button role="menuitem">Edit</button></li>
      <li role="none"><button role="menuitemcheckbox" aria-checked="false">Pin</button></li>
      <li role="none"><button role="menuitem">Delete</button></li></ul></div>`;

  it('opens from the keyboard, moves, type-ahead, closes on Escape', async () => {
    await mount(html);
    const trigger = $('[data-dropdown-trigger]');
    const items = [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
    key(trigger, 'ArrowDown');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(items[0]);
    key(items[0], 'ArrowUp');
    expect(document.activeElement).toBe(items[2]);
    key(items[2], 'p');
    expect(document.activeElement).toBe(items[1]);
    key(items[1], 'Escape');
    expect($('[data-dropdown-menu]').hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it('checkbox items toggle and keep the menu open', async () => {
    await mount(html);
    $('[data-dropdown-trigger]').click();
    const pin = $('[role="menuitemcheckbox"]');
    pin.click();
    expect(pin.getAttribute('aria-checked')).toBe('true');
    expect($('[data-dropdown-menu]').hidden).toBe(false);
  });
});

describe('tooltip', () => {
  it('generates a tooltip, shows on focus, hides on Escape', async () => {
    await mount(`<button data-component="tooltip" data-tooltip="Save changes">S</button>`);
    const btn = $('button');
    const tip = $('[role="tooltip"]');
    expect(btn.getAttribute('aria-describedby')).toBe(tip.id);
    expect(tip.hidden).toBe(true);
    btn.focus();
    expect(tip.hidden).toBe(false);
    key(document.body, 'Escape');
    expect(tip.hidden).toBe(true);
  });

  it('can be the accessible name', async () => {
    await mount(
      `<button data-component="tooltip" data-tooltip="Settings" data-tooltip-label>⚙</button>`,
    );
    expect($('button').getAttribute('aria-labelledby')).toBe($('[role="tooltip"]').id);
  });
});

describe('sortable table', () => {
  it('sorts numbers and text, sets aria-sort and status', async () => {
    await mount(`<table data-component="sortable-table"><caption>T <span data-sort-status></span></caption>
      <thead><tr><th>Name</th><th data-sort-type="number">Age</th><th data-sort="false">X</th></tr></thead>
      <tbody><tr><td>Bo</td><td>30</td><td></td></tr><tr><td>Al</td><td>4</td><td></td></tr></tbody></table>`);
    const buttons = document.querySelectorAll<HTMLButtonElement>('[data-sort-button]');
    expect(buttons).toHaveLength(2);
    buttons[1].click();
    const names = () =>
      [...document.querySelectorAll<HTMLTableRowElement>('tbody tr')].map(
        (r) => r.cells[0].textContent,
      );
    expect(names()).toEqual(['Al', 'Bo']);
    expect(document.querySelectorAll('th')[1].getAttribute('aria-sort')).toBe('ascending');
    buttons[1].click();
    expect(names()).toEqual(['Bo', 'Al']);
    expect($('[data-sort-status]').textContent).toContain('descending');
  });
});

describe('kanban', () => {
  const board = (attrs = '') => `<section data-component="kanban" ${attrs} aria-label="B">
    <ol data-kanban-columns>${['One', 'Two', 'Three']
      .map(
        (name, i) => `<li data-kanban-column data-id="${name}"><header>
          <h3 data-kanban-column-title>${name}</h3><span data-kanban-count></span>
          <button data-kanban-column-move="prev"></button><button data-kanban-column-move="next"></button>
          <button data-kanban-column-remove></button></header>
          <ul data-kanban-cards><li data-kanban-empty>None</li>${(['ab', 'c', ''][i] ?? '')
            .split('')
            .map(
              (c) =>
                `<li data-kanban-card id="${c}"><button data-kanban-title>${c}</button><button data-kanban-grip></button></li>`,
            )
            .join('')}</ul>
          <form data-kanban-add><input></form></li>`,
      )
      .join('')}
      <li data-kanban-new><form data-kanban-add-column><input></form></li></ol>
    <template data-kanban-card-template><li data-kanban-card><span data-kanban-title></span><button data-kanban-grip aria-label="Move {title}"></button></li></template>
    <template data-kanban-column-template><li data-kanban-column><h3 data-kanban-column-title></h3><ul data-kanban-cards></ul></li></template>
  </section>`;
  const layout = () =>
    [...document.querySelectorAll('[data-kanban-column]')].map((col) =>
      [...col.querySelectorAll('[data-kanban-title]')].map((t) => t.textContent).join(''),
    );
  const grip = (id: string) => $<HTMLButtonElement>(`#${id} [data-kanban-grip]`);
  const submit = (form: string, value: string) => {
    $<HTMLInputElement>(`${form} input`).value = value;
    $(form).dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
  };

  it('fills counts, empty messages and column buttons', async () => {
    await mount(board());
    const all = (s: string) => [...document.querySelectorAll<HTMLButtonElement>(s)];
    expect(all('[data-kanban-count]').map((c) => c.textContent)).toEqual(['2', '1', '0']);
    expect(all('[data-kanban-empty]').map((c) => c.hidden)).toEqual([true, true, false]);
    expect(all('[data-kanban-column-remove]').map((c) => c.hidden)).toEqual([true, true, false]);
    expect(all('[data-kanban-column-move="prev"]').map((c) => c.disabled)).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('sets, completes and removes a checklist bar', async () => {
    await mount(board());
    const kanban = getInstance<Kanban>($('section'), 'kanban')!;
    const bar = () => document.querySelector<HTMLProgressElement>('#a progress');
    kanban.setProgress($('#a'), 3, 5);
    expect([bar()!.value, bar()!.max]).toEqual([3, 5]);
    expect(bar()!.getAttribute('aria-label')).toBe('Checklist: 3 of 5 done');
    expect(bar()!.hasAttribute('data-complete')).toBe(false);
    kanban.setProgress($('#a'), 9, 5);
    expect(bar()!.value).toBe(5);
    expect(bar()!.hasAttribute('data-complete')).toBe(true);
    kanban.setProgress($('#a'), 0, 0);
    expect(bar()).toBeNull();
  });

  it('toggles checklist bars from a button outside the board, unless cancelled', async () => {
    await mount(`<button id="t" data-kanban-progress-toggle aria-controls="brd"></button>
      <button id="other" data-kanban-progress-toggle aria-controls="else"></button>
      ${board('id="brd"')}`);
    expect($('#t').getAttribute('aria-pressed')).toBe('true');
    $('#other').click();
    expect($('#brd').dataset.progress).toBeUndefined();
    $('#t').click();
    expect($('#brd').dataset.progress).toBe('off');
    expect($('#t').getAttribute('aria-pressed')).toBe('false');
    $('#brd').addEventListener('facade:kanban-progress-toggle', (e) => e.preventDefault());
    $('#t').click();
    expect($('#brd').dataset.progress).toBe('off');
  });

  it('moves a card from the keyboard, keeps focus and reports one move', async () => {
    await mount(board());
    const moves: Record<string, unknown>[] = [];
    $('section').addEventListener('facade:kanban-move', (e) =>
      moves.push((e as CustomEvent).detail),
    );
    grip('a').focus();
    grip('a').click();
    expect(grip('a').getAttribute('aria-pressed')).toBe('true');
    key(grip('a'), 'ArrowDown');
    expect(layout()).toEqual(['ba', 'c', '']);
    key(grip('a'), 'ArrowRight');
    expect(layout()).toEqual(['b', 'ca', '']);
    expect(document.activeElement).toBe(grip('a'));
    expect($('[role="status"]').textContent).toContain('Two, position 2 of 2');
    expect(moves).toHaveLength(0);
    grip('a').click();
    expect(moves).toHaveLength(1);
    expect(moves[0]).toMatchObject({ card: $('#a'), to: $('[data-id="Two"]'), position: 1 });
    expect(grip('a').hasAttribute('aria-pressed')).toBe(false);
  });

  it('puts the card back on Escape or when the move is cancelled', async () => {
    await mount(board());
    grip('a').click();
    key(grip('a'), 'ArrowRight');
    key(grip('a'), 'Escape');
    expect(layout()).toEqual(['ab', 'c', '']);

    $('section').addEventListener('facade:kanban-move', (e) => e.preventDefault());
    grip('a').click();
    key(grip('a'), 'ArrowRight');
    key(grip('a'), 'Tab');
    expect(layout()).toEqual(['ab', 'c', '']);
    expect($('[data-kanban-count]').textContent).toBe('2');
  });

  it('places a picked-up card with a click, without opening what was clicked', async () => {
    await mount(board());
    const opened = vi.fn();
    $('#c [data-kanban-title]').addEventListener('click', opened);
    grip('b').click();
    $('#c [data-kanban-title]').click();
    expect(layout()).toEqual(['a', 'bc', '']);
    expect(opened).not.toHaveBeenCalled();
    grip('b').click();
    $('[data-id="Three"] [data-kanban-cards]').click();
    expect(layout()).toEqual(['a', 'c', 'b']);
    grip('b').click();
    document.body.click();
    expect($('section').hasAttribute('data-lifted')).toBe(false);
  });

  it('adds cards and columns from templates, and lets listeners refuse', async () => {
    await mount(board());
    submit('[data-id="Two"] form', ' New "one" ');
    expect(layout()).toEqual(['ab', 'cNew "one"', '']);
    expect($('[aria-label=\'Move New "one"\']')).not.toBeNull();
    submit('[data-id="Two"] form', '   ');
    submit('[data-kanban-new] form', 'Four');
    expect([...document.querySelectorAll('h3')].map((h) => h.textContent)).toEqual([
      'One',
      'Two',
      'Three',
      'Four',
    ]);
    $('section').addEventListener('facade:kanban-add', (e) => e.preventDefault());
    submit('[data-id="Two"] form', 'no');
    expect(layout()).toEqual(['ab', 'cNew "one"', '', '']);
  });

  it('moves and removes columns', async () => {
    await mount(board());
    const names = () => [...document.querySelectorAll('h3')].map((h) => h.textContent);
    $('[data-id="One"] [data-kanban-column-move="next"]').click();
    expect(names()).toEqual(['Two', 'One', 'Three']);
    $('[data-id="One"] [data-kanban-column-remove]').click(); // has cards
    $('[data-id="Three"] [data-kanban-column-remove]').click();
    expect(names()).toEqual(['Two', 'One']);
  });

  it('never picks up cards when read only', async () => {
    await mount(board('data-readonly'));
    grip('a').click();
    expect($('section').hasAttribute('data-lifted')).toBe(false);
  });
});

describe('stepper', () => {
  it('blocks on invalid fields, then advances and announces', async () => {
    await mount(`<form data-component="stepper" action="#">
      <ol><li><button type="button" data-stepper-goto="0">A</button></li><li><button type="button" data-stepper-goto="1">B</button></li></ol>
      <fieldset data-stepper-step><legend>A</legend><input required id="n"></fieldset>
      <fieldset data-stepper-step><legend>B</legend></fieldset>
      <button type="button" data-stepper-prev>Back</button><button type="button" data-stepper-next>Next</button>
      <button type="submit" data-stepper-submit>Go</button><p data-stepper-status></p></form>`);
    const steps = document.querySelectorAll<HTMLElement>('[data-stepper-step]');
    expect(steps[1].hidden).toBe(true);
    expect($('[data-stepper-submit]').hidden).toBe(true);
    $('[data-stepper-next]').click();
    expect(steps[1].hidden).toBe(true);
    expect($('#n').getAttribute('aria-invalid')).toBe('true');
    $<HTMLInputElement>('#n').value = 'x';
    $('[data-stepper-next]').click();
    expect(steps[1].hidden).toBe(false);
    expect($('[data-stepper-goto="1"]').getAttribute('aria-current')).toBe('step');
    expect($('[data-stepper-status]').textContent).toBe('Step 2 of 2');
  });
});

describe('combobox', () => {
  it('filters, moves the active option and selects', async () => {
    vi.useFakeTimers();
    await initAfter(`<div data-component="combobox"><label for="c">Country</label>
      <input id="c" data-combobox-input><ul role="listbox" aria-label="C" data-combobox-listbox>
      <li role="option" data-value="sg">Singapore</li><li role="option" data-value="se">Sweden</li>
      <li role="option" data-value="no">Norway</li></ul>
      <input type="hidden" data-combobox-value><p data-combobox-status></p></div>`);
    const input = $<HTMLInputElement>('input');
    input.value = 's';
    input.dispatchEvent(new Event('input'));
    const visible = () =>
      [...document.querySelectorAll<HTMLElement>('[role="option"]')].filter((o) => !o.hidden);
    expect(visible().map((o) => o.textContent)).toEqual(['Singapore', 'Sweden']);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    key(input, 'ArrowDown');
    key(input, 'ArrowDown');
    expect(input.getAttribute('aria-activedescendant')).toBe(visible()[1].id);
    key(input, 'Enter');
    expect(input.value).toBe('Sweden');
    expect($<HTMLInputElement>('[data-combobox-value]').value).toBe('se');
    vi.advanceTimersByTime(600);
    expect($('[data-combobox-status]').textContent).toBe('2 results available');
    vi.useRealTimers();
  });
});

async function initAfter(html: string) {
  document.body.innerHTML = html;
  const pending = initComponents(document);
  await vi.runAllTimersAsync?.();
  await pending;
}

describe('tree view', () => {
  it('roving tabindex, expand with →, collapse with ←', async () => {
    await mount(`<ul role="tree" aria-label="F" data-component="tree-view">
      <li role="treeitem" aria-expanded="false"><span>src</span><ul role="group"><li role="treeitem">a.ts</li></ul></li>
      <li role="treeitem">README</li></ul>`);
    const [src, a, readme] = document.querySelectorAll<HTMLElement>('[role="treeitem"]');
    expect([src.tabIndex, a.tabIndex, readme.tabIndex]).toEqual([0, -1, -1]);
    src.focus();
    key(src, 'ArrowDown');
    expect(document.activeElement).toBe(readme);
    key(readme, 'ArrowUp');
    key(src, 'ArrowRight');
    expect(src.getAttribute('aria-expanded')).toBe('true');
    key(src, 'ArrowRight');
    expect(document.activeElement).toBe(a);
    key(a, 'ArrowLeft');
    expect(document.activeElement).toBe(src);
    key(src, 'ArrowLeft');
    expect(src.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('carousel', () => {
  it('shows one slide, moves with controls and dots', async () => {
    await mount(`<section data-component="carousel" aria-label="F"><button data-carousel-prev>P</button>
      <button data-carousel-next>N</button><div data-carousel-track>
      <div data-carousel-slide>1</div><div data-carousel-slide>2</div><div data-carousel-slide>3</div></div>
      <div data-carousel-dots></div></section>`);
    const slides = document.querySelectorAll<HTMLElement>('[data-carousel-slide]');
    expect([...slides].map((s) => s.hidden)).toEqual([false, true, true]);
    expect(slides[0].getAttribute('aria-roledescription')).toBe('slide');
    $('[data-carousel-prev]').click();
    expect(slides[2].hasAttribute('data-active')).toBe(true);
    document.querySelectorAll<HTMLElement>('[data-carousel-dot]')[1].click();
    expect(slides[1].hidden).toBe(false);
    expect(document.querySelectorAll('[data-carousel-dot]')[1].getAttribute('aria-current')).toBe(
      'true',
    );
  });
});

describe('toaster', () => {
  it('shows into the right live region and dismisses', async () => {
    await mount(`<section data-component="toaster"></section>
      <button data-toast='{"title":"Saved","variant":"success"}'>t</button>`);
    $('button[data-toast]').click();
    const item = $('[data-toast-list="polite"] [data-toast]');
    expect(item.textContent).toContain('Saved');
    expect($('[data-toast-list="assertive"]').getAttribute('aria-live')).toBe('assertive');
    item.querySelector<HTMLElement>('[data-toast-close]')!.click();
    expect(document.querySelector('li[data-toast]')).toBeNull();
  });
});

describe('form validation', () => {
  it('shows field errors and a linked summary', async () => {
    await mount(`<form data-component="form-validation" action="#">
      <div data-error-summary tabindex="-1" hidden><ul data-error-summary-list></ul></div>
      <div data-field><label for="e">Email</label><input id="e" type="email" required data-msg-required="Enter your email"><p data-error hidden></p></div>
      <button>Send</button></form>`);
    $<HTMLFormElement>('form').requestSubmit();
    const input = $('#e');
    const error = $('[data-error]');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(error.id);
    expect(error.textContent).toBe('Enter your email');
    expect($('[data-error-summary]').hidden).toBe(false);
    expect($('[data-error-summary-list] a').getAttribute('href')).toBe('#e');
    $<HTMLInputElement>('#e').value = 'a@b.co';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(input.getAttribute('aria-invalid')).toBe('false');
  });
});

describe('footer', () => {
  it('fills the year and switches groups by width', async () => {
    desktop = false;
    await mount(`<footer data-component="footer"><details data-footer-group open><summary>G</summary></details>
      <span data-footer-year></span></footer>`);
    expect($('[data-footer-year]').textContent).toBe(String(new Date().getFullYear()));
    expect($('footer').dataset.mode).toBe('mobile');
    expect($<HTMLDetailsElement>('details').open).toBe(false);
  });
});

describe('menu', () => {
  const html = `<nav data-component="menu" aria-label="Primary"><button data-menu-toggle hidden>Menu</button>
    <ul data-menu-list><li><a href="/x">Home</a></li>
    <li data-menu-item><button data-menu-trigger>Products</button>
      <div data-menu-panel><ul><li><a href="/a">A</a></li><li><a href="/b">B</a></li></ul></div></li>
    <li><a href="/y">About</a></li></ul></nav>`;

  it('opens a panel with ↓, moves inside it, closes on Escape', async () => {
    await mount(html);
    const trigger = $('[data-menu-trigger]');
    const panel = $('[data-menu-panel]');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.hidden).toBe(true);
    key(trigger, 'ArrowDown');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const [a, b] = panel.querySelectorAll('a');
    expect(document.activeElement).toBe(a);
    key(a, 'ArrowDown');
    expect(document.activeElement).toBe(b);
    key(b, 'Escape');
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it('moves along the bar with arrows on desktop', async () => {
    await mount(html);
    const home = $('a[href="/x"]');
    home.focus();
    key(home, 'ArrowRight');
    expect(document.activeElement).toBe($('[data-menu-trigger]'));
    key(document.activeElement!, 'End');
    expect(document.activeElement).toBe($('a[href="/y"]'));
  });

  it('collapses behind the toggle on mobile', async () => {
    desktop = false;
    await mount(html);
    const toggle = $('[data-menu-toggle]');
    expect(toggle.hidden).toBe(false);
    expect($('[data-menu-list]').hidden).toBe(true);
    toggle.click();
    expect($('[data-menu-list]').hidden).toBe(false);
    expect($('nav').hasAttribute('data-mobile-open')).toBe(true);
  });

  it('renders from a registered config', async () => {
    registerMenu('test', {
      label: 'Main',
      items: [
        { label: 'Home', href: '/' },
        { label: 'Docs', items: [{ label: 'Guide', href: '/guide', description: 'Start here' }] },
      ],
    });
    await mount('<nav data-component="menu" data-config="test"></nav>');
    expect($('nav').getAttribute('aria-label')).toBe('Main');
    expect(document.querySelectorAll('[data-menu-item]')).toHaveLength(1);
    expect($('a[href="/guide"]').getAttribute('aria-describedby')).toBe(
      $('[data-menu-description]').id,
    );
  });
});

describe('modal', () => {
  it('opens from a delegated opener, locks scroll, returns focus', async () => {
    await mount(`<button data-modal-open="d">Open</button>
      <dialog id="d" data-component="modal" aria-labelledby="t"><h2 id="t">T</h2>
      <button data-modal-close value="ok">Close</button></dialog>`);
    const opener = $('[data-modal-open]');
    opener.focus();
    opener.click();
    const dialog = $<HTMLDialogElement>('dialog');
    expect(dialog.open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
    const closed = vi.fn();
    document.addEventListener('facade:modal-close', closed, { once: true });
    $('[data-modal-close]').click();
    await flush();
    expect(dialog.open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.activeElement).toBe(opener);
    expect((closed.mock.calls[0][0] as CustomEvent).detail.returnValue).toBe('ok');
  });
});

describe('theme switcher', () => {
  it('drives Facade theme state and emits facade:themechange', async () => {
    await mount(`<fieldset data-component="theme-switcher"><legend>Theme</legend>
      <input type="radio" name="t" value="system"><input type="radio" name="t" value="light">
      <input type="radio" name="t" value="dark"></fieldset>`);
    expect($<HTMLInputElement>('[value="system"]').checked).toBe(true);
    const seen = vi.fn();
    document.addEventListener('facade:themechange', seen, { once: true });
    const dark = $<HTMLInputElement>('[value="dark"]');
    dark.checked = true;
    dark.dispatchEvent(new Event('change', { bubbles: true }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('gs-theme')).toBe('dark');
    expect((seen.mock.calls[0][0] as CustomEvent).detail).toEqual({
      theme: 'dark',
      resolved: 'dark',
    });
  });
});

describe('2.x data-icon hosts', () => {
  it('maps static specs to local sprites', () => {
    expect(iconSpec('search')).toBe('lucide:search');
    expect(iconSpec('ph:github-logo', 'fill')).toBe('ph-fill:github-logo');
    expect(iconSpec('phosphor:house')).toBe('ph:house');
    expect(iconSpec('nope:x')).toBeNull();
  });

  it('fills the host, decorative by default, labelled when asked', () => {
    document.body.innerHTML =
      '<span data-icon="search">⌕</span><span data-icon="mail" data-icon-label="Email"></span>';
    renderIcons();
    const [a, b] = document.querySelectorAll<HTMLElement>('[data-icon]:not(svg)');
    expect(a.getAttribute('aria-hidden')).toBe('true');
    expect(a.querySelector('use')!.getAttribute('href')).toBe('/icons/lucide.svg#search');
    expect(a.hasAttribute('data-icon-loaded')).toBe(true);
    expect(b.getAttribute('role')).toBe('img');
    expect(b.getAttribute('aria-label')).toBe('Email');
  });
});

describe('attribute switch', () => {
  it('applies the checked radio on load, and removes the attribute for an empty value', async () => {
    await mount(`<div id="panel"></div>
      <fieldset data-component="attr-switch" data-target="#panel" data-attr="data-density">
      <input type="radio" name="d" value="compact" checked><input type="radio" name="d" value="">
      </fieldset>`);
    const panel = $('#panel');
    expect(panel.dataset.density).toBe('compact');
    const seen = vi.fn();
    document.addEventListener('facade:attr-switch', seen, { once: true });
    const none = $<HTMLInputElement>('[value=""]');
    none.checked = true;
    none.dispatchEvent(new Event('change', { bubbles: true }));
    expect(panel.hasAttribute('data-density')).toBe(false);
    expect((seen.mock.calls[0][0] as CustomEvent).detail).toEqual({
      target: panel,
      attr: 'data-density',
      value: '',
    });
  });
});

describe('heading anchors and table of contents', () => {
  it('gives headings ids and named links, skipping data-no-anchor', async () => {
    await mount(`<article data-component="heading-anchors"><h2>What we collect?</h2>
      <h2>What we collect</h2><h3 data-no-anchor>Quiet</h3></article>`);
    const [first, second] = document.querySelectorAll('h2');
    expect([first.id, second.id]).toEqual(['what-we-collect', 'what-we-collect-2']);
    expect(first.querySelector('a')!.getAttribute('href')).toBe('#what-we-collect');
    expect(first.querySelector('.visually-hidden')!.textContent).toBe(
      'Link to section: What we collect?',
    );
    expect($('h3').querySelector('a')).toBeNull();
  });

  it('builds a nested list from plain heading text and marks the link used', async () => {
    await mount(`<article data-component="heading-anchors"><h2>One</h2><h3>Deep</h3><h2>Two</h2>
      </article><nav data-component="toc" data-source="article" data-levels="2,3"></nav>`);
    const links = [...document.querySelectorAll<HTMLAnchorElement>('nav a')];
    expect(links.map((a) => a.textContent)).toEqual(['One', 'Deep', 'Two']);
    expect($('nav > ol > li > ol > li > a').textContent).toBe('Deep');
    expect(links[0].getAttribute('aria-current')).toBe('location');
    links[2].click();
    expect(links[0].hasAttribute('aria-current')).toBe(false);
    expect(links[2].getAttribute('aria-current')).toBe('location');
  });

  it('keeps a list written in HTML', async () => {
    await mount(`<main><h2 id="a">A</h2><h2 id="b">B</h2></main>
      <nav data-component="toc"><ol><li><a href="#a">Alpha</a></li></ol></nav>`);
    expect(document.querySelectorAll('nav a')).toHaveLength(1);
  });
});

describe('responsive table', () => {
  it('restores table roles and labels cells, including rows added later', async () => {
    await mount(`<table data-component="sortable-table responsive-table"><thead><tr>
      <th scope="col">Order</th><th scope="col" data-sort="number">Total</th></tr></thead>
      <tbody><tr><th scope="row">#1</th><td>$2</td></tr></tbody></table>`);
    const cell = $('td');
    expect($('table').getAttribute('role')).toBe('table');
    expect($('tbody th').getAttribute('role')).toBe('rowheader');
    expect(cell.getAttribute('role')).toBe('cell');
    expect(cell.dataset.label).toBe('Total');
    $('tbody').insertAdjacentHTML(
      'beforeend',
      '<tr><th scope="row">#2</th><td data-label="Sum">$3</td></tr>',
    );
    await flush();
    const added = document.querySelectorAll<HTMLElement>('td')[1];
    expect(added.getAttribute('role')).toBe('cell');
    expect(added.dataset.label).toBe('Sum');
  });
});
