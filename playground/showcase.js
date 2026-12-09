// Simulated sites: demo forms stay on the page.
import { toast } from '/dist/facade.js';

document.querySelectorAll('[data-sc-demo-form]').forEach((form) => {
  form.addEventListener('submit', (event) => event.preventDefault());
  for (const done of ['facade:form-valid', 'facade:stepper-submit'])
    form.addEventListener(done, (event) => {
      event.preventDefault();
      toast('This is a simulation, so nothing was sent.', { title: 'Done', variant: 'success' });
    });
});
