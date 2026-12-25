export const $ = (id) => document.getElementById(id);

/// The side the page shows: what the header's button says, else the system's.
export const scheme = () => {
  const { scheme: picked } = document.documentElement.dataset;
  if (picked !== 'system') return picked;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};
export const onScheme = (act) => {
  addEventListener('scheme', act);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', act);
};

/// Marks `one` of a group's buttons as the picked one (scheme.js has the arrow keys).
export const chosen = (buttons, one) => {
  for (const button of buttons) {
    button.setAttribute('aria-checked', String(button === one));
    button.tabIndex = button === one ? 0 : -1;
  }
  if (one) slide(one.parentElement);
};

/// Puts a group's highlight under its picked button. Cherry's CSS slides it there, once
/// `data-ready` says it has a place to slide from.
function slide(group) {
  const one = group.querySelector('[aria-checked=true]');
  // Not shown yet: placed when it is.
  if (!one?.offsetWidth) return;
  group.style.setProperty('--_x', `${one.offsetLeft}px`);
  group.style.setProperty('--_w', `${one.offsetWidth}px`);
  if ('ready' in group.dataset) return;
  group.querySelector('.cherry-toggle-group__indicator').getBoundingClientRect();
  group.dataset.ready = '';
}
// Shown, resized, or its font has loaded: the buttons have other places.
const resized = new ResizeObserver((groups) => groups.forEach(({ target }) => slide(target)));
for (const group of document.querySelectorAll('.cherry-toggle-group')) {
  slide(group);
  resized.observe(group);
}

export async function copy(button, text) {
  const words = button.dataset.words ??= button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Copying was refused';
  }
  setTimeout(() => (button.textContent = words), 1800);
}

/// The light and dark buttons over a live preview: `show(side)` when one is picked.
export function sides(theme, show) {
  const buttons = [...document.querySelectorAll('[data-side]')];
  const put = (side) => {
    const on = theme()[side] ? side : theme().dark ? 'dark' : 'light';
    for (const button of buttons) button.disabled = !theme()[button.dataset.side];
    chosen(buttons, buttons.find((button) => button.dataset.side === on));
    show(on);
  };
  for (const button of buttons) button.addEventListener('click', () => put(button.dataset.side));
  onScheme(() => put(scheme()));
  return () => put(scheme());
}
