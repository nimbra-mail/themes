// The site's pages as HTML, for build.mjs. The scripts in src/ add what moves.
import { ROLES, full } from './src/theme.js';

const safe = (text) => String(text).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const data = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');
const NIMBRA = 'https://nimbra.me';
export const SITE = 'https://themes.nimbra.me/';
// The picture shown when a page is shared, unless it has its own (Figma: Landing, og-image-themes-gallery).
const SHARE = { file: 'share.jpg', type: 'image/jpeg', width: 1200, height: 630, alt: 'The Nimbra logo over a wall of Nimbra windows, each in a different theme' };

// The controls are Cherry's, as on nimbra.me (src/cherry.css): its class names, on plain HTML.
const icon = (name) => `<i class="ic i-${name}" aria-hidden="true"></i>`;
const link = (href, words) => `<a class="cherry-link" href="${href}">${words}</a>`;
const button = (words, { variant = 'secondary', href, attrs = '' }) => {
  const look = `class="cherry-button nimbra-button" data-variant="${variant}" ${attrs}`;
  return href === undefined ? `<button type="button" ${look}>${words}</button>` : `<a ${look}${href ? ` href="${href}"` : ''}>${words}</a>`;
};
/// One of a few: `options` is `[value, words]`, the first picked. `data-<name>` holds the value.
const choice = (name, label, options) => `<div class="cherry-toggle-group" data-type="single" data-size="md" role="radiogroup" aria-label="${label}"><span class="cherry-toggle-group__indicator" aria-hidden="true"></span>${options.map(([value, words], i) => `<button type="button" class="cherry-toggle-group__item" role="radio" data-${name}="${value}" aria-checked="${!i}" tabindex="${i ? -1 : 0}">${words}</button>`).join('')}</div>`;
const schemes = `<div class="cherry-theme-toggle" id="scheme" data-size="sm" data-value="system" role="radiogroup" aria-label="Color scheme"><span class="cherry-theme-toggle__indicator" aria-hidden="true"></span>${[['system', 'monitor'], ['light', 'sun'], ['dark', 'moon']].map(([value, name], i) => `<button type="button" class="cherry-theme-toggle__option" role="radio" data-pick="${value}" aria-checked="${!i}" tabindex="${i ? -1 : 0}" aria-label="${value[0].toUpperCase()}${value.slice(1)}">${icon(name)}</button>`).join('')}</div>`;

const nav = ({ base, repo }, at) => `<nav class="cherry-nav-pill" data-position="fixed" data-placement="top" aria-label="Site"><ul class="cherry-nav-pill__list">${[
  [base, 'Themes', at === 'home'],
  [`${base}submit/`, '<span>Submit<span class="wider"> a theme</span></span>', at === 'submit'],
  [NIMBRA, 'Nimbra'],
  [`https://github.com/${repo}`, `${icon('github')}<span class="cherry-sr-only">GitHub</span>`],
].map(([href, words, here]) => `<li class="cherry-nav-item"><a class="cherry-nav-item__link" href="${href}"${here ? ' aria-current="page"' : ''}>${words}</a></li>`).join('')}</ul></nav>`;

const feet = ({ base, repo }) => [
  ['Themes', [['All themes', base], ['Submit a theme', `${base}submit/`], ['Source', `https://github.com/${repo}`]]],
  ['Nimbra', [['Website', NIMBRA], ['Downloads', `${NIMBRA}/downloads`], ['Changelog', `${NIMBRA}/release-notes`]]],
  ['Community', [['GitHub', 'https://github.com/nimbra-mail'], ['Discord', `${NIMBRA}/discord`]]],
].map(([title, links]) => `<div><h2>${title}</h2><ul>${links.map(([words, href]) => `<li><a class="cherry-link" data-variant="muted" href="${href}">${words}</a></li>`).join('')}</ul></div>`).join('');

const layout = (site, { title, about, path, css = 'nimbra.css', script, image = SHARE, at }, main) => {
  const { base, repo } = site;
  return `<!doctype html>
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
<meta property="og:site_name" content="Nimbra Themes">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="${SITE}${image.file}">
<meta property="og:image:type" content="${image.type}">
<meta property="og:image:width" content="${image.width}">
<meta property="og:image:height" content="${image.height}">
<meta property="og:image:alt" content="${safe(image.alt)}">
<meta name="twitter:card" content="summary_large_image">
${path == null ? '<meta name="robots" content="noindex">' : `<meta property="og:url" content="${SITE}${path}">\n<link rel="canonical" href="${SITE}${path}">`}
<meta name="repo" content="${safe(repo)}">
<link rel="icon" href="${base}favicon.ico" sizes="32x32">
<link rel="icon" href="${base}favicon-16.png" type="image/png" sizes="16x16">
<link rel="icon" href="${base}favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<link rel="preload" href="${base}fonts/InstrumentSerif-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}cherry.css">
<link rel="stylesheet" href="${base}${css}">
<link rel="stylesheet" href="${base}style.css">
<link rel="stylesheet" href="${base}replica.css">
<script src="${base}scheme.js"></script>
${script ? `<script type="module" src="${base}${script}"></script>\n` : ''}</head>
<body${css === 'nimbra.css' ? ' class="site"' : ''}>
<a class="skip" href="#main">Skip to the content</a>
<header class="top">
  <a class="brand" href="${base}" aria-label="Nimbra themes, all themes"><img class="on-dark" src="${base}icons/app-dark.png" width="32" height="32" alt=""><img class="on-light" src="${base}icons/app-light.png" width="32" height="32" alt=""><span class="serif">Nimbra <em>themes</em></span></a>
  ${nav(site, at)}
  ${schemes}
</header>
<main id="main" class="wide">
${main}
</main>
<footer class="end">
  <div class="wide"><nav class="feet" aria-label="Footer">${feet(site)}</nav></div>
  <div class="last-band"><div class="wide">
    <span>${link(`https://github.com/${repo}`, 'Source on GitHub')}</span>
    <span>Themes paste into the next version of ${link(NIMBRA, 'Nimbra')}, not released yet.</span>
  </div></div>
</footer>
</body>
</html>
`;
};

const has = (theme) => ['light', 'dark'].filter((side) => theme[side]);
const heart = ({ repo }, { slug, name }) => `<a class="heart cherry-button nimbra-button" data-variant="secondary" data-size="sm" data-slug="${slug}" data-name="${safe(name)}" aria-label="Like ${safe(name)} on GitHub" target="_blank" rel="noopener" href="https://github.com/${repo}/issues?q=${encodeURIComponent(`label:theme in:title "${name}"`)}">${icon('heart')}<span>Like</span></a>`;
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
  title: 'Nimbra Themes: community color themes for Nimbra',
  about: 'Color themes for the Nimbra email app, made by its community and photographed in the real app. Try each one live, in light and dark, or share your own.',
  path: '',
  script: 'home.js',
  at: 'home',
}, `<section class="hero">
  <p class="label">${icon('palette')}Community themes</p>
  <h1 class="serif">Every color of <em>your inbox.</em></h1>
  <p>Community themes for Nimbra, photographed in the real app. Copy a theme’s JSON and paste it into <span class="strong">Settings → Appearance → Theme as JSON</span>.</p>
</section>
<section aria-label="Themes">
  <div class="find">
    <div class="cherry-input" data-size="md"><span class="cherry-input__icon">${icon('search')}</span><input class="cherry-input__control" id="search" type="text" placeholder="Search themes" aria-label="Search community themes" autocomplete="off" spellcheck="false"><button type="button" id="clear" aria-label="Clear the search" hidden>×</button></div>
    ${choice('sort', 'Sort themes', [['trending', 'Trending'], ['liked', 'Most liked'], ['newest', 'Newest']])}
  </div>
  <ul class="grid" id="grid">${themes.map((t) => card(site, t)).join('\n')}</ul>
  <p class="none" id="none" role="status" hidden>No themes match <span class="strong" id="none-words"></span>.</p>
</section>`);

const live = (heading, sides) => `<div class="between"><h2 class="label">${heading}</h2>
  ${sides.length ? choice('side', 'Preview mode', sides.map((side) => [side, side === 'light' ? 'Light' : 'Dark'])) : ''}</div>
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
  about: `${t.about ? `${t.about.replace(/[.\s]*$/, '.')} ` : ''}${t.name} is a${has(t).length > 1 ? ' light and dark' : ` ${has(t)[0]}`} color theme for the Nimbra email app. Try it live in your browser.`,
  path: `themes/${t.slug}/`,
  css: `themes/${t.slug}/theme.css`,
  script: 'detail.js',
  image: t.shots.length ? { file: `shots/${t.slug}-${t.shots[0]}.webp`, type: 'image/webp', width: 1480, height: 882, alt: `Nimbra wearing the ${t.name} theme` } : undefined,
}, `<a class="back cherry-link" data-variant="muted" href="${site.base}">← All themes</a>
<div class="head">
  <div>
    <h1 class="serif">${safe(t.name)}</h1>
    <p>${t.by ? `by ${link(`https://github.com/${safe(t.by)}`, safe(t.by))}` : t.palette_by ? `colors by ${link(safe(t.source), safe(t.palette_by))}, fitted to Nimbra here` : credit(t)}</p>
    ${t.about ? `<p>${safe(t.about)}</p>` : ''}
    ${t.builtin ? '<span class="chip cherry-badge" data-variant="outline">Already in Nimbra</span>' : ''}
  </div>
  <div class="does">${heart(site, t)}${button('Copy theme JSON', { variant: 'accent', attrs: 'id="copy"' })}</div>
</div>
<p class="wearing">This page is wearing <span class="strong">${safe(t.name)}</span>: everything you see is drawn with the theme’s own colors.</p>
<section class="part">${live('Live preview', has(t).length > 1 ? has(t) : [])}</section>
<section class="part">
  <h2 class="label">How to install</h2>
  <ol class="steps">${t.builtin
    ? `<li>In Nimbra, open <span class="strong">Settings → Appearance → Colors</span>.</li><li>Pick <span class="strong">${safe(t.name)}</span>: it comes with the app.</li>`
    : '<li>Copy the theme JSON with the button above.</li><li>In Nimbra, open <span class="strong">Settings → Appearance</span>.</li><li>Press <span class="strong">Paste</span> next to Theme as JSON.</li>'}</ol>
  <p class="mono dim">source: ${link(`https://github.com/${site.repo}/blob/main/themes/${t.slug}.json`, `themes/${t.slug}.json`)}</p>
</section>
${has(t).map((side) => palette(t, side)).join('\n')}
<script type="application/json" id="theme">${data({ name: t.name, light: t.light, dark: t.dark })}</script>`);

export const submit = (site, themes) => layout(site, {
  title: 'Submit a theme · Nimbra Themes',
  about: 'Share your Nimbra colors with everyone: paste your theme, see it on the app’s own window, and propose it to the community gallery.',
  path: 'submit/',
  script: 'submit.js',
  at: 'submit',
}, `<section class="hero less">
  <h1 class="serif">Submit <em>your theme.</em></h1>
  <p>Paste the JSON straight from Nimbra. It is checked with the app’s own rules and shown on its window before anything leaves this page.</p>
</section>
<section class="step">
  <label class="label" for="json">1 · Paste your theme JSON</label>
  <p>In Nimbra: <span class="strong">Settings → Appearance</span>, pick your colors, then press Copy next to Theme as JSON. Or drop a file here.</p>
  <div class="cherry-textarea"><textarea class="cherry-textarea__control" id="json" spellcheck="false" placeholder='{ "name": "My theme", "dark": { "background": "#0e0e14", "accent": "#8b7cff", … } }'></textarea></div>
  <div id="said" role="status"></div>
</section>
<div id="rest" hidden>
<section class="step">${live('2 · Preview', ['light', 'dark'])}</section>
<section class="step">
  <h2 class="label">3 · Credit</h2>
  <div class="fields">
    <label class="field">GitHub username<span class="cherry-input" data-size="md"><input class="cherry-input__control" id="by" type="text" placeholder="octocat" autocomplete="off" spellcheck="false" maxlength="40"></span><small>Shown with your theme. Use the account that opens the pull request.</small></label>
    <label class="field">Description (optional, up to 120 characters)<span class="cherry-input" data-size="md"><input class="cherry-input__control" id="about" type="text" placeholder="One sentence about the theme." maxlength="120"></span></label>
  </div>
</section>
<section class="step">
  <h2 class="label">4 · Open the pull request</h2>
  <div class="last">${button('Open pull request on GitHub', { variant: 'accent', href: '', attrs: 'id="open" target="_blank" rel="noopener" role="link" aria-disabled="true"' })}${button('Copy final JSON', { attrs: 'id="final" disabled' })}<span id="why" role="status"></span></div>
  <p class="hint">GitHub opens with the file already written. Sign in, press <span class="strong">Propose new file</span>, then <span class="strong">Create pull request</span>. The theme is checked again there, and joins the gallery once accepted.</p>
</section>
</div>
<script type="application/json" id="taken">${data(themes.map((t) => t.slug))}</script>`);

export const lost = (site) => layout(site, { title: 'Not found · Nimbra Themes', about: 'There is no page at this address.' }, `<section class="hero"><h1 class="serif">No theme <em>here.</em></h1><p>There is no page at this address. ${link(site.base, 'See all themes')}.</p></section>`);
export const moved = (to) => `<!doctype html><meta charset="utf-8"><title>Moved</title><meta http-equiv="refresh" content="0; url=${to}"><link rel="canonical" href="${to}"><a href="${to}">This theme has moved</a>\n`;
