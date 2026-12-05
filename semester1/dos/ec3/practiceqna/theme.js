(() => {
  const key = 'dos-ec3-theme';
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {}

  function applyTheme() {
    const dark = preference === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const button = document.querySelector('#theme-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.textContent = dark ? 'Light mode' : 'Dark mode';
    }
  }

  applyTheme();
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('#theme-toggle');
    applyTheme();
    if (!button) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(key, preference);
      } catch {}
      applyTheme();
    });
  });
})();
