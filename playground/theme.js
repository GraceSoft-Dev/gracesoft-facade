// Mirrors the current choice into the page so it is visible while testing.
const out = document.querySelector('[data-pg-choice]');
const render = () => {
  const root = document.documentElement;
  out.textContent = `${root.dataset.gsThemeChoice} → ${root.dataset.theme}`;
};
document.addEventListener('gs:themechange', render);
render();
