// Playground-only controls: stage, accent picker, toast and loading demos.
import { renderStage, setButtonLoading, setFieldError, toast } from '/dist/facade.js';

const root = document.documentElement;

// ── Stage ────────────────────────────────────────────────────────────
const stageSelect = document.querySelector('[data-pg-stage]');
stageSelect?.addEventListener('change', () => {
  root.dataset.gsStage = stageSelect.value;
  renderStage();
});

// ── Register, density, direction ─────────────────────────────────────
for (const select of document.querySelectorAll('[data-pg-attr]')) {
  select.addEventListener('change', () => {
    if (select.value) root.setAttribute(select.dataset.pgAttr, select.value);
    else root.removeAttribute(select.dataset.pgAttr);
  });
}

// ── Accent (CSSOM setProperty is allowed under a strict style-src CSP) ─
const picker = document.querySelector('[data-pg-accent]');
const report = document.querySelector('[data-pg-accent-report]');

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function applyAccent(hex) {
  if (hex) root.style.setProperty('--gs-accent', hex);
  else root.style.removeProperty('--gs-accent');
  // Button text on an accent fill is --gs-accent-contrast (#fdfbf6 in light): ≥ 4.5:1.
  const ratio = (luminance('#fdfbf6') + 0.05) / (luminance(hex || '#372aac') + 0.05);
  if (report) {
    report.textContent = `${ratio.toFixed(2)}:1 vs button text ${ratio >= 4.5 ? '✓ OK' : '✗ too light'}`;
  }
}

picker?.addEventListener('input', () => applyAccent(picker.value));
document.querySelector('[data-pg-accent-reset]')?.addEventListener('click', () => {
  if (picker) picker.value = '#372aac';
  applyAccent(null);
});

// ── Demos ────────────────────────────────────────────────────────────
document.addEventListener('click', (event) => {
  const t = event.target.closest('[data-pg-toast]');
  if (t) {
    const variant = t.dataset.pgToast;
    const messages = {
      success: ['Saved', 'Your settings were updated.'],
      info: ['Heads up', 'A new version is available.'],
      danger: ['Upload failed', 'The file is larger than 25 MB.'],
      brand: ['New in Capture', 'Projects can now be shared with a link.'],
    };
    const [title, message] = messages[variant];
    toast(message, { variant, title });
  }
  const l = event.target.closest('[data-pg-loading-demo]');
  if (l) {
    setButtonLoading(l, true, { label: 'Loading…' });
    setTimeout(() => setButtonLoading(l, false, { doneLabel: 'Done' }), 1500);
  }
});

// Demo form: validate the email and pretend to save.
document.querySelector('[data-pg-form]')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const email = form.elements.namedItem('email');
  const field = email.closest('.gs-field');
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value);
  setFieldError(field, valid ? null : 'Enter a valid email address, like name@example.com.');
  setTimeout(
    async () => {
      const { resetFormLoading } = await import('/dist/facade.js');
      resetFormLoading(form);
      if (valid) toast('Settings saved.', { variant: 'success' });
      else email.focus();
    },
    valid ? 800 : 0,
  );
});
