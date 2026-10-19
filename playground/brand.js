import { renderStage } from '/dist/facade.js';

document.querySelectorAll('input[name="stage"]').forEach((input) => {
  input.addEventListener('change', () => {
    document.documentElement.dataset.gsStage = input.value;
    renderStage();
  });
});
