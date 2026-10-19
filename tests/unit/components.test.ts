import { beforeEach, describe, expect, it, vi } from 'vitest';

// One module instance for the whole file: init* functions register document listeners once.
const load = () => import('../../src/js/index');

beforeEach(() => {
  document.documentElement.setAttribute('data-gs-no-auto-init', '');
  document.body.innerHTML = '';
});

describe('buttons', () => {
  it('setButtonLoading sets aria-busy/aria-disabled and announces', async () => {
    vi.useFakeTimers();
    const f = await load();
    document.body.innerHTML = '<button class="gs-btn">Save</button>';
    const btn = document.querySelector('button')!;
    f.setButtonLoading(btn, true, { label: 'Saving…' });
    expect(btn.getAttribute('aria-busy')).toBe('true');
    expect(btn.getAttribute('aria-disabled')).toBe('true');
    vi.runAllTimers();
    expect(document.querySelector('[data-gs-announcer]')!.textContent).toBe('Saving…');
    f.setButtonLoading(btn, false);
    expect(btn.hasAttribute('aria-busy')).toBe(false);
    vi.useRealTimers();
  });

  it('blocks repeat clicks while loading', async () => {
    const f = await load();
    f.initButtons();
    document.body.innerHTML = '<button class="gs-btn">Save</button>';
    const btn = document.querySelector('button')!;
    const handler = vi.fn();
    btn.addEventListener('click', handler);
    btn.click();
    f.setButtonLoading(btn, true);
    btn.click();
    btn.click();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('form[data-gs-loading] marks the submitter busy and blocks double submit', async () => {
    const f = await load();
    f.initButtons();
    document.body.innerHTML =
      '<form data-gs-loading><button class="gs-btn" type="submit">Go</button></form>';
    const form = document.querySelector('form')!;
    // Registered after Facade's listener, like an app handling the submit with fetch().
    const submits = vi.fn((e: Event) => e.preventDefault());
    document.addEventListener('submit', submits);
    form.requestSubmit();
    expect(form.querySelector('button')!.getAttribute('aria-busy')).toBe('true');
    form.requestSubmit();
    expect(submits).toHaveBeenCalledTimes(1);
    f.resetFormLoading(form);
    expect(form.querySelector('button')!.hasAttribute('aria-busy')).toBe(false);
  });
});

describe('fields', () => {
  const markup = `
    <div class="gs-field" id="f">
      <label class="gs-label">Email</label>
      <input class="gs-input" type="email">
      <p class="gs-help">We never share it.</p>
      <p class="gs-error"></p>
    </div>`;

  it('links label, help and error via for / aria-describedby', async () => {
    const f = await load();
    document.body.innerHTML = markup;
    f.initFields();
    const input = document.querySelector('input')!;
    const label = document.querySelector('label')!;
    const help = document.querySelector('.gs-help')!;
    expect(label.getAttribute('for')).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toBe(help.id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('setFieldError adds the error first in aria-describedby and sets aria-invalid', async () => {
    const f = await load();
    document.body.innerHTML = markup;
    const field = document.getElementById('f')!;
    f.setFieldError(field, 'Enter a valid email.');
    const input = document.querySelector('input')!;
    const error = document.querySelector('.gs-error')!;
    const help = document.querySelector('.gs-help')!;
    expect(input.getAttribute('aria-describedby')).toBe(`${error.id} ${help.id}`);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    f.setFieldError(field, null);
    expect(input.getAttribute('aria-describedby')).toBe(help.id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('keeps existing ids and descriptions', async () => {
    const f = await load();
    document.body.innerHTML = `
      <p id="extra">Extra</p>
      <div class="gs-field">
        <label class="gs-label" for="name">Name</label>
        <input class="gs-input" id="name" aria-describedby="extra">
        <p class="gs-help" id="name-help">Help</p>
      </div>`;
    f.initFields();
    expect(document.getElementById('name')!.getAttribute('aria-describedby')).toBe(
      'name-help extra',
    );
  });
});

describe('dialogs', () => {
  beforeEach(() => {
    // jsdom lacks showModal/close.
    HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function (this: HTMLDialogElement, v?: string) {
      this.open = false;
      if (v !== undefined) this.returnValue = v;
      this.dispatchEvent(new Event('close'));
    };
  });

  it('opens from a trigger, closes from a close button and returns focus', async () => {
    const f = await load();
    f.initDialogs();
    document.body.innerHTML = `
      <button id="open" data-gs-dialog-open="d">Open</button>
      <dialog class="gs-dialog" id="d"><button data-gs-dialog-close="cancel">Close</button></dialog>`;
    const opener = document.getElementById('open')!;
    const dialog = document.getElementById('d') as HTMLDialogElement;
    opener.focus();
    opener.click();
    expect(dialog.open).toBe(true);
    dialog.querySelector('button')!.click();
    expect(dialog.open).toBe(false);
    expect(dialog.returnValue).toBe('cancel');
    expect(document.activeElement).toBe(opener);
  });
});

describe('toast', () => {
  it('adds a toast to a polite live region without moving focus, then auto-dismisses', async () => {
    vi.useFakeTimers();
    const f = await load();
    document.body.innerHTML = '<button id="b">B</button>';
    const b = document.getElementById('b')!;
    b.focus();
    f.toast('Saved', { variant: 'success', title: 'Done', duration: 1000 });
    const region = document.querySelector('.gs-toast-region')!;
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('role')).toBe('status');
    const el = region.querySelector('.gs-toast')!;
    expect(el.classList.contains('gs-alert--success')).toBe(true);
    expect(el.textContent).toContain('Done');
    expect(el.textContent).toContain('Saved');
    expect(document.activeElement).toBe(b);
    vi.advanceTimersByTime(1200);
    expect(region.querySelector('.gs-toast')).toBeNull();
    vi.useRealTimers();
  });

  it('escapes message text', async () => {
    const f = await load();
    f.toast('<img src=x onerror=alert(1)>', { duration: 0 });
    expect(document.querySelector('.gs-toast img')).toBeNull();
  });
});

describe('nav', () => {
  const markup = `
    <header class="gs-header">
      <nav id="nav"><ul class="gs-nav"><li><a class="gs-nav__link" href="#a">A</a></li></ul></nav>
      <button data-gs-nav-toggle aria-controls="nav">Menu</button>
    </header>
    <main id="main">Main</main>`;

  it('toggles aria-expanded and data-open, closes on Escape and returns focus', async () => {
    const f = await load();
    document.body.innerHTML = markup;
    f.initNav();
    const toggle = document.querySelector<HTMLButtonElement>('[data-gs-nav-toggle]')!;
    const nav = document.getElementById('nav')!;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(nav.hasAttribute('data-open')).toBe(true);
    expect(document.activeElement).toBe(nav.querySelector('a'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(nav.hasAttribute('data-open')).toBe(false);
    expect(document.activeElement).toBe(toggle);
  });

  it('closes on outside click', async () => {
    const f = await load();
    document.body.innerHTML = markup;
    f.initNav();
    const toggle = document.querySelector<HTMLButtonElement>('[data-gs-nav-toggle]')!;
    toggle.click();
    document.getElementById('main')!.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
