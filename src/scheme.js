// Light, dark or the system's: set before the page is painted, changed by the header's switch.
(() => {
  const root = document.documentElement;
  let now = 'system';
  try {
    const kept = localStorage.getItem('scheme');
    if (['light', 'dark'].includes(kept)) now = kept;
  } catch {
    // Private windows: the system's.
  }
  root.dataset.scheme = now;

  // In a group of choices the arrow keys pick the next one, as a browser's own radio buttons.
  document.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const from = step && event.target.closest?.('[role=radio]');
    if (!from) return;
    event.preventDefault();
    const all = [...from.closest('[role=radiogroup]').querySelectorAll('[role=radio]:not(:disabled)')];
    const next = all[(all.indexOf(from) + step + all.length) % all.length];
    next.click();
    next.focus();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const group = document.getElementById('scheme');
    const options = [...group.querySelectorAll('[data-pick]')];
    const put = () => {
      root.dataset.scheme = now;
      group.dataset.value = now;
      for (const option of options) {
        const on = option.dataset.pick === now;
        option.setAttribute('aria-checked', String(on));
        option.tabIndex = on ? 0 : -1;
      }
    };
    put();
    for (const option of options) {
      option.addEventListener('click', () => {
        now = option.dataset.pick;
        try {
          localStorage.setItem('scheme', now);
        } catch {
          // As above.
        }
        // Every color changes at once: Cherry's own fade would leave some behind for a moment.
        root.classList.add('theme-switching');
        put();
        dispatchEvent(new Event('scheme'));
        getComputedStyle(root).color;
        setTimeout(() => root.classList.remove('theme-switching'), 50);
      });
    }
  });
})();
