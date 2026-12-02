function setupPracticeSteps(question) {
  const steps = [...question.querySelectorAll('details')];
  const progress = question.querySelector('progress');
  const reveal = question.querySelector('[data-next]');
  const showAll = question.querySelector('[data-all]');
  const reset = question.querySelector('[data-reset]');
  const update = () => {
    const count = steps.filter(step => step.open).length;
    progress.value = count;
    reveal.disabled = showAll.disabled = count === steps.length;
    reset.disabled = count === 0;
  };
  question.querySelector('.controls').hidden = false;
  steps.forEach(step => step.addEventListener('toggle', update));
  reveal.addEventListener('click', () => {
    const step = steps.find(item => !item.open);
    if (step) step.open = true;
    update();
  });
  showAll.addEventListener('click', () => {
    steps.forEach(step => { step.open = true; });
    update();
  });
  reset.addEventListener('click', () => {
    steps.forEach(step => { step.open = false; });
    update();
  });
  update();
}
