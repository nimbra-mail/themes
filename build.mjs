// Checks every theme in themes/ and writes the site to dist/: no dependencies.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { SITE, detail, home, lost, moved, submit } from './pages.mjs';
import { clean, reads, variables } from './src/theme.js';

// The folder the site is served from: / on themes.nimbra.me.
const base = process.env.BASE_PATH || '/';
// Where likes and new themes go.
const repo = process.env.GITHUB_REPOSITORY || 'nimbra-mail/themes';

// The day each theme was added: its file's first commit, or today before that.
const added = {};
try {
  const log = execFileSync('git', ['log', '--diff-filter=A', '--name-only', '--format=@%aI', '--', 'themes'], { encoding: 'utf8' });
  let day;
  for (const line of log.split('\n')) {
    if (line.startsWith('@')) day = line.slice(1);
    else if (line) added[line.slice(7, -5)] = day;
  }
} catch {
  // Not a git checkout.
}

const problems = [];
const themes = readdirSync('themes').filter((file) => file.endsWith('.json')).sort().map((file) => {
  const slug = file.slice(0, -5);
  const wrong = (why) => problems.push(`themes/${file}: ${why}`);
  if (!/^[a-z0-9-]+$/.test(slug)) wrong('name the file in small letters, digits and dashes');
  try {
    const from = JSON.parse(readFileSync(`themes/${file}`, 'utf8'));
    const theme = clean(from);
    if (!theme.name) wrong('it has no name');
    const { about = '', by, palette_by, source, builtin } = from;
    if (typeof about !== 'string' || about.length > 120) wrong('"about" is one sentence of up to 120 characters');
    if (by != null && !/^[a-z\d][a-z\d-]{0,38}$/i.test(by)) wrong('"by" is a GitHub username');
    if (source && !/^https:\/\//.test(source)) wrong('"source" is an https:// address');
    if (palette_by && !source) wrong('"palette_by" needs a "source"');
    for (const side of ['light', 'dark']) if (theme[side] && !reads(theme, side)) wrong(`its ${side} text is hard to read (under 4.5:1)`);
    const shots = ['light', 'dark'].filter((side) => existsSync(`src/shots/${slug}-${side}.webp`));
    return { slug, ...theme, about, by, palette_by, source, builtin, shots, added: added[slug] ?? new Date().toISOString() };
  } catch (error) {
    wrong(error.message);
    return { slug, name: slug };
  }
});
themes.forEach(({ slug, name }, i) => {
  if (themes.findIndex((t) => t.name?.toLowerCase() === name?.toLowerCase()) < i) problems.push(`themes/${slug}.json: another theme is called ${name}`);
});
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
// Until likes sort them: the site's own, then ports, then those already in Nimbra.
const rank = (t) => (t.builtin ? 2 : t.palette_by ? 1 : 0);
themes.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));

/// The stylesheet that puts a theme on a page, following the header's scheme button.
const wearing = (theme, colors = (side) => variables(theme, side)) => {
  const rules = (side) => `color-scheme:${side};--cherry-light:${side === 'light' ? 'initial' : ' '};--cherry-dark:${side === 'dark' ? 'initial' : ' '};${Object.entries(colors(side)).map(([k, v]) => `${k}:${v}`).join(';')}`;
  const only = !theme.light ? 'dark' : !theme.dark ? 'light' : null;
  const swap = (shown, hidden) => [`.on-${shown}{display:block}`, `.on-${hidden}{display:none}`];
  const under = (root, list) => list.map((rule) => `${root} ${rule}`).join('');
  const all = (root, side, other) => `${root}{${rules(only ?? side)}}${under(root, swap(side, other))}`;
  return `${all(':root', 'light', 'dark')}
@media (prefers-color-scheme:dark){${all(':root[data-scheme=system]', 'dark', 'light')}}
${all(':root[data-scheme=dark]', 'dark', 'light')}\n`;
};

// Written beside dist/ and put in its place whole, so a page is never served half built.
const out = 'dist.new';
rmSync(out, { recursive: true, force: true });
cpSync('src', out, { recursive: true });
const put = (folder, html, theme) => {
  mkdirSync(`${out}/${folder}`, { recursive: true });
  writeFileSync(`${out}/${folder}/index.html`, html);
  if (theme) writeFileSync(`${out}/${folder}/theme.css`, wearing(theme));
};
const site = { base, repo };
// The gallery and the submit page wear nimbra.me's own colors (its app/globals.css).
const NAMES = ['surface', 'raised', 'line', 'edge', 'text', 'dim', 'accent', 'on-accent', 'focus', 'alert', 'good', 'glow'];
const OWN = {
  light: ['#e7e3dd', '#ffffff', '#00000012', '#0000001f', '#17161c', '#55535e', '#6e5cf6', '#ffffff', '#6e5cf6', '#b81d5e', '#146e4e', '#e4528f'],
  dark: ['#050508', '#17171f', '#ffffff12', '#ffffff21', '#f5f3ef', '#b4b2bc', '#8b7cff', '#ffffff', '#8b7cff', '#ff7ab6', '#5ee6b0', '#ff7ab6'],
};
const own = (side) => Object.fromEntries(NAMES.map((name, i) => [`--${name}`, OWN[side][i]]));
writeFileSync(`${out}/nimbra.css`, wearing({ light: true, dark: true }, own));
put('.', home(site, themes));
put('submit', submit(site, themes));
for (const theme of themes) {
  put(`themes/${theme.slug}`, detail(site, theme), theme);
  // Its first address.
  put(`t/${theme.slug}`, moved(`${base}themes/${theme.slug}/`));
}
writeFileSync(`${out}/404.html`, lost(site));
// For search engines: every page, once.
const pages = ['', 'submit/', ...themes.map((t) => `themes/${t.slug}/`)];
writeFileSync(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((page) => `<url><loc>${SITE}${page}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(`${out}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
rmSync('dist', { recursive: true, force: true });
renameSync(out, 'dist');
console.log(`${themes.length} themes`);
