// Copies the parts of the Cherry design system this site uses into src/cherry.css, the same
// ones nimbra.me is made of: node scripts/cherry.mjs <@cherry-design-system/react's folder>
//
// Only its CSS, so the site still needs nothing installed. src/style.css gives it the colors
// of the theme the page wears.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PARTS = ['tokens', 'base', 'badge', 'button', 'input', 'link', 'nav-pill', 'textarea', 'theme-toggle', 'toggle-group'];

const [from] = process.argv.slice(2);
if (!from) throw new Error('usage: node scripts/cherry.mjs <@cherry-design-system/react>');
const { version } = JSON.parse(readFileSync(join(from, 'package.json'), 'utf8'));
const licence = readFileSync(join(from, 'LICENSE'), 'utf8').match(/Copyright.*/)[0];
const all = readFileSync(join(from, 'dist/styles.css'), 'utf8').split(/^\/\* ([a-z-]+)\.css \*\/$/m);
const parts = PARTS.map((name) => {
  const at = all.indexOf(name);
  if (at < 0) throw new Error(`Cherry ${version} has no ${name}.css`);
  return `/* ${name}.css */${all[at + 1].trimEnd()}\n`;
});
writeFileSync('src/cherry.css', `/* @cherry-design-system/react ${version}, MIT License. ${licence}
   Copied by scripts/cherry.mjs: change it there, not here. */
@layer cherry;

${parts.join('\n')}`);
console.log(`Cherry ${version}: ${PARTS.join(', ')}`);
