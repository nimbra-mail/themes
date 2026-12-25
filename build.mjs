// Checks every theme in themes/ and writes the site to dist/: no dependencies.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { clean, reads } from './src/theme.js';

const FIRST = 'airmail';
// The folder the site is served from: / on its own domain, /nimbra-themes/ on GitHub Pages.
const base = process.env.BASE_PATH || '/';
// Where likes and new themes go.
const repo = process.env.GITHUB_REPOSITORY || 'corentinclichy/nimbra-themes';
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const problems = [];
const themes = readdirSync('themes').filter((file) => file.endsWith('.json')).sort().map((file) => {
  const slug = file.slice(0, -5);
  const wrong = (why) => problems.push(`themes/${file}: ${why}`);
  if (!/^[a-z0-9-]+$/.test(slug)) wrong('name the file in small letters, digits and dashes');
  try {
    const from = JSON.parse(readFileSync(`themes/${file}`, 'utf8'));
    const theme = clean(from);
    if (!theme.name) wrong('it has no name');
    if (typeof from.about !== 'string' || from.about.length > 120) wrong('"about" is one sentence of up to 120 characters');
    if (from.source && !/^https:\/\//.test(from.source)) wrong('"source" is an https:// address');
    if (from.palette_by && !from.source) wrong('"palette_by" needs a "source"');
    for (const side of ['light', 'dark']) if (theme[side] && !reads(theme, side)) wrong(`its ${side} text is hard to read (under 4.5:1)`);
    if (from.by != null && (typeof from.by !== 'string' || from.by.length > 40)) wrong('"by" is a name of up to 40 characters');
    const { about, by, palette_by, source, builtin } = from;
    const shots = ['light', 'dark'].filter((side) => existsSync(`src/shots/${slug}-${side}.webp`));
    return { slug, ...theme, about, by, palette_by, source, builtin, shots };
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
// The first one, then those to paste, then Nimbra's own.
const rank = (t) => (t.slug === FIRST ? 0 : t.builtin ? 2 : 1);
themes.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));

rmSync('dist', { recursive: true, force: true });
cpSync('src', 'dist', { recursive: true });
mkdirSync('dist/t');
const template = readFileSync('src/index.html', 'utf8');
const page = (more) => {
  const values = { base, repo, ...more };
  return template.replace(/{{(\w+)}}/g, (_, key) => escape(values[key]));
};
const home = page({ slug: '', title: 'Nimbra themes', description: 'Color themes for the Nimbra email app. Pick one, copy it, paste it in Nimbra.' });
writeFileSync('dist/index.html', home);
writeFileSync('dist/404.html', home);
for (const t of themes) writeFileSync(`dist/t/${t.slug}.html`, page({ slug: t.slug, title: `${t.name}, a Nimbra theme`, description: t.about }));
writeFileSync('dist/themes.json', JSON.stringify(themes));
console.log(`${themes.length} themes`);
