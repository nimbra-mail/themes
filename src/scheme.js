// Light, dark or the system's: set before the page is painted, changed by the header's button.
(() => {
  const root = document.documentElement;
  const order = ['system', 'light', 'dark'];
  let now = 'system';
  try {
    if (order.includes(localStorage.getItem('scheme'))) now = localStorage.getItem('scheme');
  } catch {
    // Private windows: the system's.
  }
  const put = () => {
    root.dataset.scheme = now;
    const button = document.getElementById('scheme');
    if (button) button.setAttribute('aria-label', `Color scheme: ${now} (click for ${order[(order.indexOf(now) + 1) % 3]})`);
  };
  put();
  document.addEventListener('DOMContentLoaded', () => {
    put();
    document.getElementById('scheme').addEventListener('click', () => {
      now = order[(order.indexOf(now) + 1) % 3];
      try {
        localStorage.setItem('scheme', now);
      } catch {
        // As above.
      }
      put();
      dispatchEvent(new Event('scheme'));
    });
  });
})();
