import { hearts } from './community.js';
import { replica } from './replica.js';
import { $, onScheme, scheme } from './shared.js';

const grid = $('grid');
const cards = [...grid.children];
let likes = new Map();
let sort = 'trending';

const days = (card) => Math.max(0, (Date.now() - Date.parse(card.dataset.added)) / 86_400_000);
const liked = (card) => likes.get(card.dataset.slug) ?? 0;
const by = {
  // Likes weigh less as a theme gets older.
  trending: (card) => liked(card) / (days(card) + 2) ** 1.2,
  liked,
  newest: (card) => Date.parse(card.dataset.added),
};
function draw() {
  const words = $('search').value.trim();
  const order = [...cards].sort((a, b) => by[sort](b) - by[sort](a));
  // Moved only when the order is another: moving loses the keyboard's place.
  if (order.some((card, i) => card !== grid.children[i])) grid.append(...order);
  let left = 0;
  for (const card of cards) {
    card.hidden = !card.dataset.words.includes(words.toLowerCase());
    left += !card.hidden;
  }
  $('none').hidden = left > 0;
  $('none-words').textContent = `“${words}”`;
  $('clear').hidden = !words;
}
$('search').addEventListener('input', draw);
$('clear').addEventListener('click', () => {
  $('search').value = '';
  draw();
  $('search').focus();
});
for (const button of document.querySelectorAll('[data-sort]')) {
  button.addEventListener('click', () => {
    sort = button.dataset.sort;
    for (const other of document.querySelectorAll('[data-sort]')) other.setAttribute('aria-pressed', String(other === button));
    draw();
  });
}

// A theme with no photo yet is shown on the window drawn here.
const bare = [...document.querySelectorAll('[data-drawn]')].map((host) => ({ host, theme: JSON.parse(host.dataset.drawn), window: replica(host, { live: false }) }));
const dress = () => bare.forEach(({ theme, window: drawn }) => drawn.wear(theme, theme[scheme()] ? scheme() : theme.dark ? 'dark' : 'light'));
dress();
onScheme(dress);

document.documentElement.classList.add('ready');
hearts((counts) => {
  likes = counts;
  for (const card of cards) card.querySelector('.count').textContent = ` · ♥ ${liked(card)}`;
  draw();
});
