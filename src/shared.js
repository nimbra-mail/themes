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
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.side === on));
      button.disabled = !theme()[button.dataset.side];
    }
    show(on);
  };
  for (const button of buttons) button.addEventListener('click', () => put(button.dataset.side));
  onScheme(() => put(scheme()));
  return () => put(scheme());
}
