// All actions still go through Studio's release review and confirmation.
(() => {
  const form = document.querySelector('#release-form');
  const next = document.querySelector('#release-step-next span:first-child');
  const submit = document.querySelector('#review-release span:first-child');
  if (!form || !next || !submit) return;
  const names = {published:'Review release', scheduled:'Review schedule', draft:'Review draft'};
  function label() {
    const mode = form.querySelector('[name="release-mode"]:checked')?.value;
    const text = names[mode] || names.published;
    submit.textContent = text;
    if (document.body.dataset.releaseStep === 'review') next.textContent = text;
  }
  form.addEventListener('change', label);
  new MutationObserver(label).observe(document.body,{attributes:true, attributeFilter:['data-release-step']});
  label();

  // Report the first invalid field in its actual step, including collapsed extras.
  let revealing = false;
  form.addEventListener('invalid', event => {
    if (revealing) return;
    revealing = true;
    setTimeout(() => { revealing = false; }, 0);
    const field = event.target;
    const group = field.closest('.release-extras');
    if (group) group.open = true;
    if (!matchMedia('(max-width:720px)').matches) return;
    const step = field.id === 'cover-file' ? 'artwork' : field.id === 'audio-file' ? 'audio'
      : field.closest('.publish-card') ? 'review' : 'details';
    if (document.body.dataset.releaseStep !== step) document.querySelector('[data-release-step-button="'+step+'"]')?.click();
    requestAnimationFrame(() => field.closest('label')?.scrollIntoView({block:'center'}));
  }, true);
})();
