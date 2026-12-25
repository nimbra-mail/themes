// What a theme is, and how Nimbra works the rest of its colors out from it. Shared by the
// page and the build. It follows Nimbra's own rules (src/theme_json.rs and src/theme.rs).

export const ROLES = [
  ['background', 'Background'],
  ['text', 'Text'],
  ['sidebar', 'Sidebar'],
  ['sidebar_text', 'Sidebar text'],
  ['accent', 'Accent'],
  ['gradient_end', 'Gradient end'],
  ['alert', 'Delete and alerts'],
  ['star', 'Stars and reminders'],
  ['done', 'Done'],
];

// Nimbra's own colors stand in for the ones a theme leaves out.
const NIMBRA = {
  light: ['#ffffff', '#17161c', '#f4f2ee', '#17161c', '#6e5cf6', '#ff7ab6', '#e4528f', '#e58a2e', '#1faf7c'],
  dark: ['#0e0e14', '#f5f3ef', '#101017', '#f5f3ef', '#8b7cff', '#ff7ab6', '#ff7ab6', '#ffb86b', '#5ee6b0'],
};

const MOST = 64 * 1024;

export const hex = (value) => {
  if (typeof value !== 'string') return null;
  const digits = value.trim().replace(/^#+/, '').toLowerCase();
  if (/^[0-9a-f]{6}$/.test(digits)) return `#${digits}`;
  if (/^[0-9a-f]{3}$/.test(digits)) return `#${[...digits].map((c) => c + c).join('')}`;
  return null;
};

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const shown = (text) => {
  const line = String(text).replace(/\p{Cc}/gu, '').trim();
  return [...line].length > 40 ? `${[...line].slice(0, 40).join('')}…` : line;
};

/// The theme in an object: `{ name, light, dark }` with only the fields Nimbra knows. Throws
/// an Error with words to show.
export function clean(file) {
  const theme = { name: typeof file.name === 'string' ? shown(file.name) : '' };
  let found = false;
  for (const side of ['light', 'dark']) {
    const from = file[side];
    if (!isObject(from)) continue;
    const to = {};
    for (const [key] of ROLES) {
      const value = from[key];
      if (value == null || (typeof value === 'string' && !value.trim())) continue;
      const color = hex(value);
      if (!color) throw new Error(`${side}.${key} is “${shown(value)}”, not a color like #6e5cf6.`);
      to[key] = color;
      found = true;
    }
    if (from.sidebar_icons_plain === true) to.sidebar_icons_plain = true;
    if (Object.keys(to).length) theme[side] = to;
  }
  if (!found) throw new Error('There is no theme in this text. Copy a theme’s JSON, then paste it here.');
  return theme;
}

export function read(text) {
  const from = text.indexOf('{');
  const to = text.lastIndexOf('}');
  let file = null;
  if (from >= 0 && to > from && to - from < MOST) {
    try {
      file = JSON.parse(text.slice(from, to + 1));
    } catch {
      // Said below, as for JSON that is no theme.
    }
  }
  return clean(isObject(file) ? file : {});
}

/// What Copy gives: the JSON Nimbra pastes.
export const write = (theme) => {
  const { name, light, dark } = theme;
  return JSON.stringify({ ...(name && { name }), ...(light && { light }), ...(dark && { dark }) }, null, 2);
};

/// A side's nine colors by role, all filled in.
export function full(theme, side) {
  const from = theme[side] ?? {};
  const all = Object.fromEntries(ROLES.map(([key], i) => [key, from[key] ?? NIMBRA[side][i]]));
  if (!from.sidebar_text) all.sidebar_text = all.text;
  return all;
}

const rgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
const toHex = (parts) => `#${parts.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, t) => toHex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));

const luminance = (color) => {
  const [r, g, b] = rgb(color).map((v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/// `ink` moved toward `toward` until it reads on every one of `grounds`.
const readable = (ink, grounds, toward, ratio = 4.55) => {
  for (let t = 0; t <= 1; t += 0.04) {
    const color = mix(ink, toward, t);
    if (grounds.every((ground) => contrast(color, ground) >= ratio)) return color;
  }
  return toward;
};

/// CSS variables for one side of a theme.
export function variables(theme, side) {
  const dark = side === 'dark';
  const c = full(theme, side);
  const ink = dark ? '#ffffff' : '#000000';
  const [hover, selected] = dark ? [0.045, 0.13] : [0.035, 0.09];
  const surface = c.background;
  const raised = dark ? mix(surface, c.text, 0.04) : mix(surface, '#ffffff', 0.6);
  const picked = mix(surface, c.accent, selected);
  const sidePicked = mix(c.sidebar, c.accent, selected);
  const grounds = [surface, raised, picked, c.sidebar];
  const pole = dark ? '#ffffff' : '#000000';
  const plain = theme[side]?.sidebar_icons_plain === true;
  return {
    '--surface': surface,
    '--raised': raised,
    '--hover': mix(surface, ink, hover),
    '--picked': picked,
    '--line': mix(surface, ink, dark ? 0.09 : 0.09),
    '--line-strong': mix(surface, ink, dark ? 0.2 : 0.2),
    // What a control's edge needs to be seen: 3:1.
    '--edge': readable(mix(surface, c.text, 0.3), [surface, raised], pole, 3.05),
    '--text': c.text,
    '--text-2': readable(mix(surface, c.text, 0.8), grounds, pole),
    '--text-3': readable(mix(surface, c.text, 0.58), grounds, pole),
    '--side': c.sidebar,
    '--side-text': c.sidebar_text,
    '--side-dim': readable(mix(c.sidebar, c.sidebar_text, 0.62), [c.sidebar, sidePicked], pole),
    '--side-picked': sidePicked,
    '--side-line': mix(c.sidebar, ink, 0.08),
    '--accent': c.accent,
    '--accent-text': readable(c.accent, [surface, raised, picked, c.sidebar], pole),
    '--from': readable(c.accent, ['#ffffff'], '#000000'),
    '--to': readable(c.gradient_end, ['#ffffff'], '#000000'),
    '--alert': c.alert,
    '--alert-text': readable(c.alert, [surface, raised], pole),
    '--star': c.star,
    '--done': c.done,
    '--i1': plain ? c.sidebar_text : c.accent,
    '--i2': plain ? c.sidebar_text : c.alert,
    '--i3': plain ? c.sidebar_text : c.star,
    '--i4': plain ? c.sidebar_text : c.done,
  };
}

/// The page's own colors, for the words of a card that is painted in another theme.
export const pageVariables = (v) => ({
  '--page-side': v['--side'],
  '--page-text': v['--side-text'],
  '--page-dim': v['--side-dim'],
  '--page-edge': v['--edge'],
});

/// Whether the words picked read well on what they sit on, as Nimbra's own editor warns.
export const reads = (theme, side) => {
  const c = full(theme, side);
  return Math.min(contrast(c.text, c.background), contrast(c.sidebar_text, c.sidebar)) >= 4.5;
};

/* The replica's colors: Nimbra's own arithmetic (custom_palette and of_palette in
   src/theme.rs), so a theme looks here as it does in the app. */

const toHsl = (color) => {
  const [r, g, b] = rgb(color).map((v) => v / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const [l, d] = [(max + min) / 2, max - min];
  if (!d) return [0, 0, l];
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, d / (1 - Math.abs(2 * l - 1)), l];
};
const fromHsl = ([h, s, l]) => {
  const a = s * Math.min(l, 1 - l);
  return toHex([0, 8, 4].map((n) => {
    const k = (n + h * 12) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  }));
};
/// `ink` moved along its own hue, just enough to read on all of `grounds`.
const lift = (ink, grounds, dark, ratio = 4.55) => {
  const readsAll = (color) => grounds.every((ground) => contrast(color, ground) >= ratio);
  if (readsAll(ink)) return ink;
  const [h, s, from] = toHsl(ink);
  const end = dark ? 1 : 0;
  let [faint, enough] = [from, end];
  if (!readsAll(fromHsl([h, s, end]))) return fromHsl([h, s, end]);
  for (let i = 0; i < 16; i += 1) {
    const mid = (faint + enough) / 2;
    if (readsAll(fromHsl([h, s, mid]))) enough = mid;
    else faint = mid;
  }
  return fromHsl([h, s, enough]);
};

export function appVariables(theme, side) {
  const dark = side === 'dark';
  const c = full(theme, side);
  const plain = theme[side]?.sidebar_icons_plain === true;
  const ink = dark ? '#ffffff' : '#000000';
  const [hover, selected] = dark ? [0.045, 0.13] : [0.035, 0.09];
  const raised = dark ? mix(c.background, c.text, 0.04) : mix(c.background, '#ffffff', 0.6);
  const row = mix(c.background, c.accent, selected);
  const sideRow = mix(c.sidebar, c.accent, selected);
  const over = (ground) => mix(ground, ink, hover);
  const grounds = [c.background, raised, c.sidebar].flatMap((g) => [g, over(g)]).concat(row, over(row));
  const levels = (text, under, on) => [text, mix(under, text, 0.8), lift(mix(under, text, 0.58), on, dark), lift(mix(under, text, 0.37), on, dark)];
  const [, text2, text3, faint] = levels(c.text, c.background, grounds);
  const [, side2, side3, sideFaint] = levels(c.sidebar_text, c.sidebar, [c.sidebar, sideRow, over(sideRow)]);
  const alpha = (color, a) => `${color}${Math.round(a * 255).toString(16).padStart(2, '0')}`;
  const sideInk = toHsl(c.sidebar_text)[2] > 0.5 ? '#ffffff' : '#000000';
  return {
    '--n-surface': c.background,
    '--n-raised': raised,
    '--n-hover': alpha(ink, hover),
    '--n-selected': alpha(c.accent, selected),
    '--n-border': alpha(ink, 0.07),
    '--n-border-strong': alpha(ink, dark ? 0.13 : 0.12),
    '--n-kbd': alpha(ink, dark ? 0.06 : 0.04),
    '--n-kbd-edge': alpha(ink, dark ? 0.1 : 0.09),
    '--n-text': c.text,
    '--n-text2': text2,
    '--n-text3': text3,
    '--n-faint': faint,
    '--n-accent': c.accent,
    '--n-end': c.gradient_end,
    '--n-error': lift(c.alert, [c.background, raised, over(raised)], dark),
    '--n-alert': c.alert,
    '--n-star': c.star,
    '--n-done': c.done,
    '--n-sky': mix(c.accent, c.done, 0.5),
    '--n-side': c.sidebar,
    '--n-side-text': c.sidebar_text,
    '--n-side-text2': side2,
    '--n-side-text3': side3,
    '--n-side-faint': sideFaint,
    '--n-side-hover': alpha(sideInk, sideInk === '#ffffff' ? 0.045 : 0.035),
    '--n-side-border': alpha(sideInk, 0.07),
    ...Object.fromEntries([c.accent, c.alert, c.star, mix(c.accent, c.done, 0.5)].map((color, i) => [`--n-tag${i + 1}`, plain ? side2 : color])),
    '--n-shadow': dark ? '#00000073' : '#00000024',
    // An email is a white page in a light theme, and takes the window's color in a dark one.
    '--n-mail': dark ? c.background : '#ffffff',
    '--n-mail-text': dark ? '#ffffff' : '#000000',
    '--n-note': dark ? '#3a2f1f' : '#fff6e5',
  };
}
