(() => {
  const key = 'wilp-practice-theme';
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {}

  function applyTheme() {
    const dark = preference === 'dark' || (preference !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const button = document.querySelector('#theme-toggle');
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.textContent = dark ? 'Light mode' : 'Dark mode';
    }
  }

  applyTheme();
  window.addEventListener('storage',e=>{if(e.key===key&&(e.newValue==='dark'||e.newValue==='light')){preference=e.newValue;applyTheme();}});
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('#theme-toggle');
    applyTheme();
    if (!button) return;
    const header=button.closest('header');
    if(header&&!button.closest('.wilp-theme-row')){const row=document.createElement('div');row.className='wilp-theme-row';const label=header.querySelector('small');header.prepend(row);if(label)row.append(label);row.append(button);}
    const style=document.createElement('style');style.textContent="\n/* Shared practice theme toggle */\nheader .wilp-theme-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}header .wilp-theme-row small{flex:1 1 180px}header #theme,header #theme-toggle{min-height:40px;white-space:nowrap;padding:8px 12px;border-radius:8px;font:650 .9rem system-ui,sans-serif;cursor:pointer} @media print{#theme,#theme-toggle{display:none!important}}\n";document.head.append(style);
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

/* Keep the same subject switcher on individual DOS practice questions. */
document.addEventListener('DOMContentLoaded',()=>{
 if(!/\/semester1\/dos\/ec3\/practiceqna\//.test(location.pathname))return;
 const old=document.querySelector('nav[aria-label="Course resources"]');
 if(old)old.outerHTML="<nav class=\"wilp-practice-subjects\" aria-label=\"Switch practice subject\"><a class=\"wilp-subject-button\" href=\"/semester1/ass/ec3/practiceqna.html\" title=\"Advanced Steel Structures\" aria-label=\"Advanced Steel Structures practice\">ASS</a><span class=\"wilp-subject-button\" aria-current=\"page\" title=\"Dynamics of Structures\">DOS</span><a class=\"wilp-subject-button\" href=\"/semester1/fea/ec3/practiceqna.html\" title=\"Finite Element Analysis\" aria-label=\"Finite Element Analysis practice\">FEA</a><a class=\"wilp-subject-button\" href=\"/semester1/asms/ec3/practiceqna.html\" title=\"Advanced Structural Mechanics and Stability\" aria-label=\"Advanced Structural Mechanics and Stability practice\">ASMS</a></nav>";
 else if(!document.querySelector('.wilp-practice-subjects'))document.querySelector('header')?.insertAdjacentHTML('beforeend',"<nav class=\"wilp-practice-subjects\" aria-label=\"Switch practice subject\"><a class=\"wilp-subject-button\" href=\"/semester1/ass/ec3/practiceqna.html\" title=\"Advanced Steel Structures\" aria-label=\"Advanced Steel Structures practice\">ASS</a><span class=\"wilp-subject-button\" aria-current=\"page\" title=\"Dynamics of Structures\">DOS</span><a class=\"wilp-subject-button\" href=\"/semester1/fea/ec3/practiceqna.html\" title=\"Finite Element Analysis\" aria-label=\"Finite Element Analysis practice\">FEA</a><a class=\"wilp-subject-button\" href=\"/semester1/asms/ec3/practiceqna.html\" title=\"Advanced Structural Mechanics and Stability\" aria-label=\"Advanced Structural Mechanics and Stability practice\">ASMS</a></nav>");
 const style=document.createElement('style');style.textContent="/* WILP practice subject switcher */\n.wilp-practice-subjects{display:flex!important;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 16px;padding:0;border:0;background:transparent}\n.wilp-practice-subjects .wilp-subject-button{display:inline-flex;align-items:center;justify-content:center;flex:1 1 70px;max-width:140px;min-height:42px;padding:9px 14px;border:1px solid #bfd9dd;border-radius:8px;background:#e8f3f4;color:#18545b!important;font:650 .95rem/1.2 system-ui,sans-serif;text-decoration:none!important;box-shadow:none;white-space:nowrap}\n.wilp-practice-subjects .wilp-subject-button[aria-current=\"page\"]{background:#08777e!important;border-color:#08777e;color:#fff!important;font-weight:750}\n.wilp-practice-subjects a.wilp-subject-button:hover{background:#d1e9ea;border-color:#08777e}\n.wilp-practice-subjects .wilp-subject-button:focus-visible{outline:3px solid #e4a234;outline-offset:2px}\nhtml[data-theme=\"dark\"] .wilp-practice-subjects .wilp-subject-button,html[data-site-theme=\"dark\"] .wilp-practice-subjects .wilp-subject-button{background:#203a43;color:#b9e4e6!important;border-color:#3f5b65}\nhtml[data-theme=\"dark\"] .wilp-practice-subjects .wilp-subject-button[aria-current=\"page\"],html[data-site-theme=\"dark\"] .wilp-practice-subjects .wilp-subject-button[aria-current=\"page\"]{background:#7bdddc!important;color:#102c30!important;border-color:#7bdddc}\nhtml[data-theme=\"dark\"] .wilp-practice-subjects a.wilp-subject-button:hover{background:#31545d}\n@media(max-width:420px){.wilp-practice-subjects .wilp-subject-button{flex:1 1 0;min-width:0;padding:9px 6px}}\n@media print{.wilp-practice-subjects{display:none!important}}\n";document.head.append(style);
 document.querySelectorAll('a[href]').forEach(a=>{const p=new URL(a.getAttribute('href'),location.href).pathname;if(/\/quiz(?:[-_/]|\.html|$)|\/revision\.html$/.test(p))a.remove();});
});
