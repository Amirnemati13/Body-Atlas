(() => {
  const key = 'body-atlas-theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: light)');
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {}

  function apply() {
    const theme = saved || (system.matches ? 'light' : 'dark');
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'light' ? '#f6f5f0' : '#101214';
    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;
    const fa = root.lang === 'fa';
    toggle.title =
      theme === 'light' ? (fa ? 'حالت تیره' : 'Dark mode') : fa ? 'حالت روشن' : 'Light mode';
    toggle.setAttribute('aria-label', toggle.title);
  }
  apply();
  system.addEventListener('change', apply);
  window.addEventListener('atlas:language', apply);
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      saved = root.dataset.theme === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(key, saved);
      } catch {}
      apply();
    });
  });
})();
