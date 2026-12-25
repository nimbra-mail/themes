// The community's part, with no server of the site's own. Each theme has an issue on GitHub
// (scripts/issues.mjs opens them) and its likes are the hearts and thumbs up given there.
// A new theme is a file proposed to the repository.

const repo = document.querySelector('meta[name=repo]').content;
const KEPT = 'likes';
const MINUTES = 10;

/// `slug → { count, url }`, or null when GitHub does not answer (it allows 60 questions an
/// hour from one address, so an answer is kept for a while).
export async function likes(fresh = false) {
  try {
    const kept = JSON.parse(sessionStorage.getItem(KEPT));
    if (!fresh && kept && Date.now() - kept.at < MINUTES * 60_000) return new Map(kept.all);
  } catch {
    // No storage: GitHub is asked again.
  }
  const all = new Map();
  try {
    for (let page = 1; page < 6; page += 1) {
      const answer = await fetch(`https://api.github.com/repos/${repo}/issues?labels=theme&state=all&per_page=100&page=${page}`, { cache: fresh ? 'reload' : 'default' });
      if (!answer.ok) return null;
      const issues = await answer.json();
      for (const { body, reactions, html_url: url } of issues) {
        const slug = body?.match(/<!-- theme:([a-z0-9-]+) -->/)?.[1];
        if (slug) all.set(slug, { count: (reactions?.heart ?? 0) + (reactions?.['+1'] ?? 0), url });
      }
      if (issues.length < 100) break;
    }
  } catch {
    return null;
  }
  try {
    sessionStorage.setItem(KEPT, JSON.stringify({ at: Date.now(), all: [...all] }));
  } catch {
    // As above.
  }
  return all;
}

/// Where a theme is liked: its issue, or the search that finds it.
export const issueFor = ({ slug, name }, liked) =>
  liked?.get(slug)?.url ?? `https://github.com/${repo}/issues?q=${encodeURIComponent(`label:theme in:title "${name}"`)}`;

/// GitHub's page for a new file, the theme already in it.
export function submission(theme, about, by, themes) {
  const plain = theme.name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'theme';
  let slug = plain;
  for (let n = 2; themes.some((t) => t.slug === slug); n += 1) slug = `${plain}-${n}`;
  const { name, light, dark } = theme;
  const file = { name, about: about.trim(), ...(by.trim() && { by: by.trim() }), light, dark };
  return `https://github.com/${repo}/new/main?${new URLSearchParams({ filename: `themes/${slug}.json`, value: `${JSON.stringify(file, null, 2)}\n` })}`;
}
