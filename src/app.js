import { likes, issueFor, submission } from './community.js';
import { replica } from './replica.js';
import { ROLES, appVariables, clean, full, hex, pageVariables, read, reads, variables, write } from './theme.js';

const $ = (id) => document.getElementById(id);
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

// Where the site is: the root of its own domain, or a folder (GitHub Pages).
const BASE = new URL('.', import.meta.url).pathname;
const themes = await (await fetch(`${BASE}themes.json`)).json();
const saved = (key, value) => {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    // Private windows: the choice lasts as long as the page.
  }
  return null;
};

let hush;
let side = saved('side') ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let kind = 'all';
let worn = null; // { slug?, theme }: slug only for one of the gallery's, as it is there
const cards = new Map();

const paint = (node, theme, on) => {
  for (const [name, value] of Object.entries({ ...variables(theme, on), ...appVariables(theme, on) })) node.style.setProperty(name, value);
  node.style.setProperty('color-scheme', on);
};
/// A theme made for one side only is shown on it.
const sideOf = (theme) => (theme[side] ? side : theme.dark ? 'dark' : 'light');

/* Wearing a theme */

function wear(next, { move = false } = {}) {
  worn = next;
  const { slug, theme } = worn;
  const on = sideOf(theme);
  const change = () => {
    paint(document.documentElement, theme, on);
    for (const [name, value] of Object.entries(pageVariables(variables(theme, on)))) document.documentElement.style.setProperty(name, value);
    $('name').textContent = theme.name || 'Untitled theme';
    about(slug, theme);
    drawHeart($('like'), slug);
    $('submit-part').hidden = Boolean(slug);
    for (const [key, card] of cards) card.querySelector('.pick').setAttribute('aria-pressed', String(key === slug));
    for (const button of document.querySelectorAll('[data-side]')) {
      button.setAttribute('aria-pressed', String(button.dataset.side === on));
      button.disabled = !theme[button.dataset.side];
    }
    fill();
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (move && document.startViewTransition && !still) document.startViewTransition(change);
  else change();
}

function about(slug, theme) {
  const from = themes.find((t) => t.slug === slug);
  const words = $('about');
  words.replaceChildren();
  if (!from) {
    words.textContent = 'Yours. It is kept in this page’s address, so copy the link to keep it or send it.';
    return;
  }
  words.append(from.about);
  if (from.palette_by) {
    const link = el('a', '', from.palette_by);
    link.href = from.source;
    words.append(' Colors by ', link, ', fitted to Nimbra here.');
  }
  if (from.by) words.append(` Made by ${from.by}.`);
  if (from.builtin) words.append(' Already in Nimbra, under Colors.');
  if (!theme.light || !theme.dark) words.append(` Made for ${theme.dark ? 'dark' : 'light'} only.`);
}

/* Addresses, under BASE: /t/nord for the gallery's, /#t=… for one's own. */

const encode = (theme) => {
  const bytes = new TextEncoder().encode(JSON.stringify(JSON.parse(write(theme))));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
};
const decode = (text) => {
  const bytes = Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
  return read(new TextDecoder().decode(bytes));
};
const address = () => (worn.slug ? `${BASE}t/${worn.slug}` : `${BASE}#t=${encode(worn.theme)}`);

function fromAddress() {
  const own = location.hash.match(/^#t=([\w-]+)$/)?.[1];
  if (own) {
    try {
      return { theme: decode(own) };
    } catch {
      say('This link holds no theme Nimbra can read, so here is one that works.');
    }
  }
  const slug = location.pathname.slice(BASE.length).match(/^t\/([\w-]+)/)?.[1];
  const known = themes.find((t) => t.slug === slug);
  if (location.pathname !== BASE && !known) say('There is no theme at this address, so here is one that works.');
  const from = known ?? themes[0];
  return { slug: from.slug, theme: clean(from) };
}

/* Copying */

function say(words) {
  $('said').textContent = words;
  clearTimeout(hush);
  hush = setTimeout(() => ($('said').textContent = ''), 6000);
}
async function copy(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    say(done);
  } catch {
    openStudio(true);
    $('json').focus();
    $('json').select();
    say('The browser did not allow copying. The theme is selected below: copy it from there.');
  }
}
$('copy').addEventListener('click', () =>
  copy(write(worn.theme), 'Theme copied. In Nimbra: Settings, Appearance, then Paste next to Theme as JSON.'));
$('share').addEventListener('click', () => copy(new URL(address(), location.origin).href, 'Link copied.'));

/* The studio: change the worn theme's colors, or paste one over it. */

const swatches = ROLES.map(([key, words]) => {
  const row = el('div', 'color');
  const pick = el('input');
  pick.type = 'color';
  pick.setAttribute('aria-label', words);
  const text = el('input', 'hex');
  text.type = 'text';
  text.maxLength = 7;
  text.spellcheck = false;
  text.setAttribute('aria-label', `${words}, hex`);
  const label = el('span', '', words);
  row.append(pick, label, text);
  $('colors').append(row);
  pick.addEventListener('input', () => recolor(key, pick.value));
  text.addEventListener('input', () => {
    const color = /^#?[0-9a-f]{6}$/i.test(text.value.trim()) && hex(text.value);
    if (color) recolor(key, color);
  });
  text.addEventListener('blur', fill);
  return { key, pick, text };
});

function own(change) {
  const theme = structuredClone(worn.theme);
  change(theme);
  wear({ theme });
  keep();
}
let keeping;
function keep() {
  // Browsers limit how often an address may change: not at every step of a drag.
  clearTimeout(keeping);
  keeping = setTimeout(() => history.replaceState(null, '', address()), 250);
}
function recolor(key, color) {
  const on = sideOf(worn.theme);
  own((theme) => (theme[on] = { ...theme[on], [key]: color }));
}

function fill() {
  const { theme } = worn;
  const on = sideOf(theme);
  const colors = full(theme, on);
  for (const { key, pick, text } of swatches) {
    pick.value = colors[key];
    if (document.activeElement !== text) text.value = colors[key];
  }
  if (document.activeElement !== $('own-name')) $('own-name').value = theme.name;
  if (document.activeElement !== $('json')) {
    $('json').value = write(theme);
    $('json-error').textContent = '';
  }
  $('side-words').textContent = theme.light && theme.dark
    ? `These are its ${on} colors. Switch to ${on === 'dark' ? 'Light' : 'Dark'} at the top for the others.`
    : `This theme has ${on} colors only. In the other mode Nimbra uses its own.`;
  $('warn').textContent = reads(theme, on) ? '' : 'Some text is hard to read on its background.';
}

function openStudio(open) {
  $('studio').hidden = !open;
  $('edit').setAttribute('aria-expanded', String(open));
  $('edit').textContent = open ? 'Close colors' : 'Change its colors';
}
$('edit').addEventListener('click', () => openStudio($('studio').hidden));
$('studio').addEventListener('submit', (event) => event.preventDefault());
$('own-name').addEventListener('input', () => own((theme) => (theme.name = $('own-name').value.trim())));
$('json').addEventListener('input', () => {
  try {
    const theme = read($('json').value);
    $('json-error').textContent = '';
    wear({ theme });
    keep();
  } catch (error) {
    $('json-error').textContent = error.message;
  }
});
$('json').addEventListener('blur', () => $('json-error').textContent || fill());

$('submit').addEventListener('click', () => {
  const missing = [
    [$('own-name'), 'Give your theme a name first.', worn.theme.name],
    [$('own-name'), 'The gallery has a theme with this name: give yours another.', !themes.some((t) => t.name.toLowerCase() === worn.theme.name.toLowerCase())],
    [$('own-about'), 'Say what it looks like in one sentence first.', $('own-about').value.trim()],
  ].find(([, , fine]) => !fine);
  const hard = ['light', 'dark'].find((on) => worn.theme[on] && !reads(worn.theme, on));
  $('submit-error').textContent = missing?.[1] ?? (hard ? `Its ${hard} text is hard to read: give it more contrast first.` : '');
  if (missing) missing[0].focus();
  if (missing || hard) return;
  open(submission(worn.theme, $('own-about').value, $('own-by').value, themes), '_blank', 'noopener');
});

const make = () => {
  if (worn.slug) {
    own((theme) => (theme.name = `My ${theme.name}`));
  }
  openStudio(true);
  document.querySelector('.worn').scrollIntoView({ block: 'start' });
  $('own-name').focus({ preventScroll: true });
  $('own-name').select();
};
$('make').addEventListener('click', make);
$('none-make').addEventListener('click', make);

/* The gallery */

for (const from of themes) {
  const theme = clean(from);
  const card = el('li', 'card');
  const pick = el('button', 'pick');
  pick.type = 'button';
  pick.setAttribute('aria-label', `Put on ${from.name}`);
  const view = el('div', 'view');
  view.setAttribute('aria-hidden', 'true');
  pick.append(view);
  const foot = el('div', 'foot');
  const words = el('div');
  words.append(el('h3', '', from.name));
  if (from.palette_by) words.append(el('p', '', `Colors by ${from.palette_by}`));
  else if (from.by) words.append(el('p', '', `By ${from.by}`));
  else if (from.builtin) words.append(el('p', '', 'In Nimbra already'));
  else words.append(el('p', '', 'Drawn for this site'));
  const copyIt = el('button', 'quiet', 'Copy');
  copyIt.type = 'button';
  copyIt.setAttribute('aria-label', `Copy ${from.name}`);
  copyIt.addEventListener('click', async () => {
    await copy(write(theme), `${from.name} copied. In Nimbra: Settings, Appearance, then Paste next to Theme as JSON.`);
    copyIt.textContent = 'Copied';
    setTimeout(() => (copyIt.textContent = 'Copy'), 1500);
  });
  const heart = el('a', 'heart');
  foot.append(words, heart, copyIt);
  card.append(pick, foot);
  pick.addEventListener('click', () => {
    wear({ slug: from.slug, theme }, { move: true });
    history.pushState(null, '', address());
  });
  card.view = view;
  card.heart = heart;
  card.from = from;
  card.theme = theme;
  card.kind = from.builtin ? 'builtin' : 'shared';
  card.words = `${from.name} ${from.palette_by ?? ''}`.toLowerCase();
  cards.set(from.slug, card);
  $('grid').append(card);
}
const paintCards = () => {
  for (const card of cards.values()) {
    const on = sideOf(card.theme);
    paint(card, card.theme, on);
    // A photo of the real app; for a theme that has none yet, the window drawn here.
    if (card.from.shots.includes(on)) {
      const photo = el('img');
      Object.assign(photo, { loading: 'lazy', alt: '', width: 1480, height: 882, src: `${BASE}shots/${card.from.slug}-${on}.webp` });
      card.view.replaceChildren(photo);
    } else if (!card.view.querySelector('.nim')) replica(card.view, { live: false });
  }
};

/* Likes: hearts on GitHub (community.js) */

let liked = null; // by slug, once GitHub has answered
function drawHeart(heart, slug) {
  const from = themes.find((t) => t.slug === slug);
  heart.hidden = !from;
  if (!from) return;
  const count = liked?.get(slug)?.count;
  heart.href = issueFor(from, liked);
  heart.target = '_blank';
  heart.rel = 'noopener';
  heart.replaceChildren(el('i', 'ic like'), el('span', '', count == null ? 'Like' : String(count)));
  heart.setAttribute('aria-label', `Like ${from.name} on GitHub${count == null ? '' : `, ${count} so far`}`);
}
const drawHearts = () => {
  for (const [slug, card] of cards) drawHeart(card.heart, slug);
  drawHeart($('like'), worn?.slug);
};
async function countLikes(fresh) {
  const counted = await likes(fresh);
  if (!counted) return;
  liked = counted;
  $('by-likes').hidden = false;
  drawHearts();
}
let away = false;
document.addEventListener('click', (event) => (away ||= Boolean(event.target.closest?.('a.heart'))));
addEventListener('focus', () => {
  // Back from GitHub: the heart just given is counted.
  if (away) countLikes(true);
  away = false;
});
$('by-likes').addEventListener('click', () => {
  const on = $('by-likes').getAttribute('aria-pressed') !== 'true';
  $('by-likes').setAttribute('aria-pressed', String(on));
  const order = [...cards.values()];
  if (on) order.sort((a, b) => (liked.get(b.from.slug)?.count ?? 0) - (liked.get(a.from.slug)?.count ?? 0));
  $('grid').append(...order);
});

function sift() {
  const words = $('search').value.trim().toLowerCase();
  let left = 0;
  for (const card of cards.values()) {
    card.hidden = (kind !== 'all' && card.kind !== kind) || !card.words.includes(words);
    if (!card.hidden) left += 1;
  }
  $('none').hidden = left > 0;
}
$('search').addEventListener('input', sift);
for (const button of document.querySelectorAll('[data-kind]')) {
  button.addEventListener('click', () => {
    kind = button.dataset.kind;
    for (const other of document.querySelectorAll('[data-kind]')) other.setAttribute('aria-pressed', String(other === button));
    sift();
  });
}
for (const button of document.querySelectorAll('[data-side]')) {
  button.addEventListener('click', () => {
    side = button.dataset.side;
    saved('side', side);
    paintCards();
    wear(worn, { move: true });
  });
}

replica($('window'));
paintCards();
wear(fromAddress());
drawHearts();
countLikes();
addEventListener('popstate', () => wear(fromAddress()));
document.documentElement.classList.add('ready');
