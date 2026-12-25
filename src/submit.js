import { slugOf, submission } from './community.js';
import { replica } from './replica.js';
import { $, copy, sides } from './shared.js';
import { read, reads } from './theme.js';

const taken = new Set(JSON.parse($('taken').textContent));
let theme = null;
const preview = replica($('preview'));
const show = sides(() => theme, (side) => preview.wear(theme, side));

const line = (kind, ...words) => {
  const p = document.createElement('p');
  p.className = kind;
  p.append({ good: '✓ ', bad: '✗ ', note: '⚠ ' }[kind], ...words);
  return p;
};
const strong = (tag, words) => Object.assign(document.createElement(tag), { textContent: words });

function check() {
  const text = $('json').value;
  const said = [];
  theme = null;
  if (text.trim()) {
    try {
      const pasted = read(text);
      const slug = slugOf(pasted.name);
      const hard = ['light', 'dark'].filter((side) => pasted[side] && !reads(pasted, side));
      if (!slug) said.push(line('bad', 'The theme has no name: add "name": "My theme" at the top.'));
      else if (taken.has(slug)) said.push(line('bad', `The gallery has a theme named ${pasted.name}: rename yours.`));
      else if (hard.length) said.push(line('bad', `Its ${hard.join(' and ')} text is hard to read on its background: give it more contrast.`));
      else {
        theme = pasted;
        said.push(line('good', strong('strong', pasted.name), ' is valid. It will live at ', strong('code', `themes/${slug}.json`)));
        const missing = ['light', 'dark'].find((side) => !pasted[side]);
        if (missing) said.push(line('note', `No ${missing} colors. That’s fine: in ${missing} mode Nimbra uses its own.`));
      }
    } catch (error) {
      said.push(line('bad', error.message));
    }
  }
  $('said').replaceChildren(...said);
  $('rest').hidden = !theme;
  if (theme) show();
  finish();
}

const file = () => {
  const about = $('about').value.trim();
  const { name, light, dark } = theme;
  return JSON.stringify({ name, by: $('by').value.trim().replace(/^@/, ''), ...(about && { about }), light, dark }, null, 2);
};
function finish() {
  const by = $('by').value.trim().replace(/^@/, '');
  const fine = theme && /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(by);
  $('final').disabled = !fine;
  if (fine) $('open').href = submission(slugOf(theme.name), file());
  else $('open').removeAttribute('href');
  $('open').setAttribute('aria-disabled', String(!fine));
  $('why').textContent = fine ? '' : by ? 'That is not a GitHub username.' : 'Enter your GitHub username to continue.';
}
$('json').addEventListener('input', check);
for (const id of ['by', 'about']) $(id).addEventListener('input', finish);
$('final').addEventListener('click', () => copy($('final'), file()));
for (const name of ['dragover', 'drop']) {
  $('json').addEventListener(name, async (event) => {
    const dropped = event.dataTransfer?.files[0];
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    if (name === 'drop' && dropped && dropped.size < 65536) {
      $('json').value = await dropped.text();
      check();
    }
  });
}
check();
document.documentElement.classList.add('ready');
