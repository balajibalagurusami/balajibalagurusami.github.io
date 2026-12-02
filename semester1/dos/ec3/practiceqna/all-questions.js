(() => {
  const overview = document.querySelector('#all-questions');
  const questions = [...overview.querySelectorAll('details[data-page]')];
  let typesetting = Promise.resolve();

  async function loadQuestion(question, showSteps = false) {
    if (showSteps) question.dataset.showSteps = 'true';
    if (question.dataset.state === 'loaded' && showSteps) question.querySelector('[data-all]').click();
    if (question.dataset.state) return;

    const content = question.querySelector('[data-content]');
    question.dataset.state = 'loading';
    content.setAttribute('aria-live', 'polite');
    content.textContent = 'Loading question…';

    try {
      const response = await fetch(question.dataset.page);
      if (!response.ok) throw new Error('Question request failed');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const section = page.querySelector('[data-question]');
      if (!section) throw new Error('Question section missing');
      // The index already uses the question anchor ID.
      section.removeAttribute('id');
      content.replaceChildren(section);
      content.removeAttribute('aria-live');
      setupPracticeSteps(section);
      question.dataset.state = 'loaded';
      if (question.dataset.showSteps) section.querySelector('[data-all]').click();

      if (window.MathJax?.startup?.promise) {
        typesetting = typesetting.catch(() => {}).then(async () => {
          await window.MathJax.startup.promise;
          await window.MathJax.typesetPromise([section]);
        });
        typesetting.catch(console.error);
      }
    } catch {
      delete question.dataset.state;
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Retry';
      retry.addEventListener('click', () => loadQuestion(question));
      content.replaceChildren('Unable to load this question. ', retry);
    }
  }

  overview.hidden = false;
  document.querySelector('#worked-link').hidden = false;
  questions.forEach((question) => question.addEventListener('toggle', () => {
    if (question.open) loadQuestion(question);
  }));
  document.querySelector('#open-questions').addEventListener('click', () => {
    questions.forEach((question) => { question.open = true; });
  });
  document.querySelector('#open-solutions').addEventListener('click', () => {
    questions.forEach((question) => {
      question.open = true;
      loadQuestion(question, true);
    });
  });
  document.querySelector('#close-questions').addEventListener('click', () => {
    questions.forEach((question) => { question.open = false; });
  });

  function openLinkedQuestion() {
    const match = location.hash.match(/^#q([1-9]|[12][0-9]|3[012])$/);
    if (match) location.replace('practiceqna/q' + match[1].padStart(2, '0') + '.html');
  }

  window.addEventListener('hashchange', openLinkedQuestion);
  openLinkedQuestion();
})();
