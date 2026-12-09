// Mirrors the current choice into the page so it is visible while testing.
const out = document.querySelector('[data-pg-choice]');
const render = () => {
  const root = document.documentElement;
  out.textContent = `${root.dataset.gsThemeChoice} → ${root.dataset.theme}`;
};
document.addEventListener('gs:themechange', render);
render();

// Accent: showcase.css re-points the accent scale per palette.
document.querySelector('[data-pg-palette-select]').addEventListener('change', (event) => {
  const { value } = event.currentTarget;
  if (value) document.documentElement.dataset.pgPalette = value;
  else delete document.documentElement.dataset.pgPalette;
});
