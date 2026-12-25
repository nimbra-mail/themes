// The site's pages as HTML, for build.mjs. The scripts in src/ add what moves.
import { ROLES, full } from './src/theme.js';

const safe = (text) => String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const data = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const NIMBRA = 'https://nimbra.me';

const layout = ({ base, repo }, { title, about, css = 'nimbra.css', script, image }, main) => `<!doctype html>
<html lang="en" data-scheme="system">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safe(title)}</title>
<meta name="description" content="${safe(about)}">
<meta property="og:title" content="${safe(title)}">
<meta property="og:description" content="${safe(about)}">
<meta property="og:type" content="website">
${image ? `<meta property="og:image" content="https://${repo.split('/')[0]}.github.io/${repo.split('/')[1]}/${image}">\n` : ''}<meta name="repo" content="${safe(repo)}">
<link rel="icon" href="${base}icon.svg" type="image/svg+xml">
<link rel="preload" href="${base}fonts/Geist-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}${css}">
<link rel="stylesheet" href="${base}style.css">
<link rel="stylesheet" href="${base}replica.css">
<script src="${base}scheme.js"></script>
${script ? `<script type="module" src="${base}${script}"></script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to the content</a>
<header class="top"><div class="wide">
  <a class="brand" href="${base}">nimbra<span>·</span>themes</a>
  <nav aria-label="Site">
    <a href="${NIMBRA}">Nimbra</a>
    <a href="https://github.com/${repo}">GitHub</a>
    <button type="button" id="scheme" aria-label="Color scheme"><i class="ic"></i></button>
    <a class="go" href="${base}submit/">Submit<span> a theme</span></a>
  </nav>
</div></header>
<main id="main" class="wide">
${main}
</main>
<footer class="end"><div class="wide mono">
  <span>Not an official Nimbra site. <a href="https://github.com/${repo}">Source on GitHub</a>.</span>
  <span>Themes paste into the next version of <a href="${NIMBRA}">Nimbra</a>, not released yet.</span>
</div></footer>
</body>
</html>
`;

const has = (theme) => ['light', 'dark'].filter((side) => theme[side]);
const heart = ({ repo }, { slug, name }) => `<a class="heart" data-slug="${slug}" data-name="${safe(name)}" aria-label="Like ${safe(name)} on GitHub" target="_blank" rel="noopener" href="https://github.com/${repo}/issues?q=${encodeURIComponent(`label:theme in:title "${name}"`)}"><i class="ic i-heart"></i><span>Like</span></a>`;
const credit = (t) => (t.by ? `by ${safe(t.by)}` : t.palette_by ? `colors by ${safe(t.palette_by)}` : t.builtin ? 'by Nimbra' : 'by nimbra·themes');
/// `draw(side)` for the side the page shows; the only one there is, for a theme with one.
const perSide = (theme, draw) => {
  const sides = has(theme);
  return sides.length === 1 ? draw(sides[0], '') : sides.map((side) => draw(side, `on-${side}`)).join('');
};
const dots = (theme) => perSide(theme, (side, when) => {
  const c = full(theme, side);
  return `<svg class="dots ${when}" width="77" height="13" aria-hidden="true">${['background', 'sidebar', 'star', 'accent', 'gradient_end'].map((role, i) => `<circle cx="${6.5 + i * 16}" cy="6.5" r="6" fill="${c[role]}"/>`).join('')}</svg>`;
});

const card = (site, t) => `<li class="card" data-slug="${t.slug}" data-added="${t.added}" data-words="${safe([t.name, t.by, t.palette_by, t.about].filter(Boolean).join(' ').toLowerCase())}">
<a class="over" href="${site.base}themes/${t.slug}/">
${has(t).every((side) => t.shots.includes(side))
    ? `<div class="view">${perSide(t, (side, when) => `<img class="${when}" loading="lazy" width="1480" height="882" alt="" src="${site.base}shots/${t.slug}-${side}.webp">`)}</div>`
    : `<div class="view" aria-hidden="true" data-drawn="${safe(JSON.stringify({ light: t.light, dark: t.dark }))}"></div>`}
<div class="foot"><h3>${safe(t.name)}</h3><div>${dots(t)}</div><p>${credit(t)}</p><span class="tiny">${has(t).join(' · ')}<span class="count"></span></span></div>
</a>
${heart(site, t)}
</li>`;

export const home = (site, themes) => layout(site, {
  title: 'nimbra·themes, community themes for Nimbra',
  about: 'Color themes for the Nimbra email app, photographed in the real app. Copy one and paste it in Nimbra.',
  script: 'home.js',
}, `<section class="hero">
  <h1>Every color of your inbox.</h1>
  <p>Community themes for Nimbra, photographed in the real app. Copy a theme’s JSON and paste it into <span class="strong">Settings → Appearance → Theme as JSON</span>.</p>
</section>
<section aria-labelledby="themes">
  <div class="find">
    <h2 id="themes" class="label">Community themes</h2>
    <div class="seek"><input id="search" type="text" placeholder="Search themes" aria-label="Search community themes" autocomplete="off" spellcheck="false"><button type="button" id="clear" aria-label="Clear the search" hidden>×</button></div>
    <div class="pills" role="group" aria-label="Sort themes">
      <button type="button" data-sort="trending" aria-pressed="true">Trending</button><button type="button" data-sort="liked" aria-pressed="false">Most liked</button><button type="button" data-sort="newest" aria-pressed="false">Newest</button>
    </div>
  </div>
  <ul class="grid" id="grid">${themes.map((t) => card(site, t)).join('\n')}</ul>
  <p class="none" id="none" role="status" hidden>No themes match <span class="strong" id="none-words"></span>.</p>
</section>`);

const live = (heading, sides) => `<div class="between"><h2 class="label">${heading}</h2>
  ${sides.length ? `<div class="pills" role="group" aria-label="Preview mode">${sides.map((side) => `<button type="button" data-side="${side}" aria-pressed="false">${side}</button>`).join('')}</div>` : ''}</div>
  <div class="preview" id="preview" role="group" aria-label="Nimbra on sample mail"></div>
  <p class="mono dim">A working copy of Nimbra on sample mail. Explore it: nothing you do here leaves your browser.</p>`;

const GROUPS = [['window', ['background', 'text']], ['sidebar', ['sidebar', 'sidebar_text']], ['accent', ['accent', 'gradient_end']], ['status', ['alert', 'star', 'done']]];
const words = Object.fromEntries(ROLES);
const palette = (theme, side) => {
  const c = full(theme, side);
  return `<section class="part"><h2 class="label">${side} palette</h2>${GROUPS.map(([group, roles]) => `<div class="group"><h3 class="mono">${group}</h3><ul class="swatches">${roles.map((role) => `<li><svg width="32" height="32" aria-hidden="true"><rect x=".5" y=".5" width="31" height="31" rx="6" fill="${c[role]}"/></svg><span>${words[role]}<span class="mono">${c[role]}</span></span></li>`).join('')}</ul></div>`).join('')}</section>`;
};

export const detail = (site, t) => layout(site, {
  title: `${t.name}, a Nimbra theme`,
  about: t.about || `${t.name}, a color theme for the Nimbra email app.`,
  css: `themes/${t.slug}/theme.css`,
  script: 'detail.js',
  image: t.shots.length && `shots/${t.slug}-${t.shots[0]}.webp`,
}, `<a class="back mono" href="${site.base}">← all themes</a>
<div class="head">
  <div>
    <h1>${safe(t.name)}</h1>
    <p>${t.by ? `by <a href="https://github.com/${safe(t.by)}">${safe(t.by)}</a>` : t.palette_by ? `colors by <a href="${safe(t.source)}">${safe(t.palette_by)}</a>, fitted to Nimbra here` : credit(t)}</p>
    ${t.about ? `<p>${safe(t.about)}</p>` : ''}
    ${t.builtin ? '<span class="chip mono">already in Nimbra</span>' : ''}
  </div>
  <div class="does">${heart(site, t)}<button type="button" class="main" id="copy">Copy theme JSON</button></div>
</div>
<p class="wearing">This page is wearing <span class="strong">${safe(t.name)}</span>: everything you see is drawn with the theme’s own colors.</p>
<section class="part">${live('Live preview', has(t).length > 1 ? has(t) : [])}</section>
<section class="part">
  <h2 class="label">How to install</h2>
  <ol class="steps">${t.builtin
    ? `<li>In Nimbra, open <span class="strong">Settings → Appearance → Colors</span>.</li><li>Pick <span class="strong">${safe(t.name)}</span>: it comes with the app.</li>`
    : '<li>Copy the theme JSON with the button above.</li><li>In Nimbra, open <span class="strong">Settings → Appearance</span>.</li><li>Press <span class="strong">Paste</span> next to Theme as JSON.</li>'}</ol>
  <p class="mono dim">source: <a href="https://github.com/${site.repo}/blob/main/themes/${t.slug}.json">themes/${t.slug}.json</a></p>
</section>
${has(t).map((side) => palette(t, side)).join('\n')}
<script type="application/json" id="theme">${data({ name: t.name, light: t.light, dark: t.dark })}</script>`);

export const submit = (site, themes) => layout(site, {
  title: 'Submit a theme, nimbra·themes',
  about: 'Paste a Nimbra theme, see it on the app, and propose it to the gallery.',
  script: 'submit.js',
}, `<section class="hero less">
  <h1>Submit your theme.</h1>
  <p>Paste the JSON straight from Nimbra. It is checked with the app’s own rules and shown on its window before anything leaves this page.</p>
</section>
<section class="step">
  <label class="label" for="json">1 · Paste your theme JSON</label>
  <p>In Nimbra: <span class="strong">Settings → Appearance</span>, pick your colors, then press Copy next to Theme as JSON. Or drop a file here.</p>
  <textarea id="json" spellcheck="false" placeholder='{ "name": "My theme", "dark": { "background": "#0e0e14", "accent": "#8b7cff", … } }'></textarea>
  <div id="said" role="status"></div>
</section>
<div id="rest" hidden>
<section class="step">${live('2 · Preview', ['light', 'dark'])}</section>
<section class="step">
  <h2 class="label">3 · Credit</h2>
  <div class="fields">
    <label class="field">GitHub username<input id="by" type="text" placeholder="octocat" autocomplete="off" spellcheck="false" maxlength="40"><small>Shown with your theme. Use the account that opens the pull request.</small></label>
    <label class="field">Description (optional, up to 120 characters)<input id="about" type="text" placeholder="One sentence about the theme." maxlength="120"></label>
  </div>
</section>
<section class="step">
  <h2 class="label">4 · Open the pull request</h2>
  <div class="last"><a class="round first" id="open" target="_blank" rel="noopener" role="link" aria-disabled="true">Open pull request on GitHub</a><button type="button" class="round" id="final" disabled>Copy final JSON</button><span id="why" role="status"></span></div>
  <p class="hint">GitHub opens with the file already written. Sign in, press <span class="strong">Propose new file</span>, then <span class="strong">Create pull request</span>. The theme is checked again there, and joins the gallery once accepted.</p>
</section>
</div>
<script type="application/json" id="taken">${data(themes.map((t) => t.slug))}</script>`);

export const lost = (site) => layout(site, { title: 'Not found, nimbra·themes', about: 'There is no page at this address.' }, `<section class="hero"><h1>No theme here.</h1><p>There is no page at this address. <a href="${site.base}">See all themes</a>.</p></section>`);
export const moved = (to) => `<!doctype html><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"><a href="${to}">This theme has moved</a>\n`;
