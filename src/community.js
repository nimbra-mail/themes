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

/// Fills every heart on the page (`a.heart[data-slug]`) and tells `then` the counts. Asked
/// again when one comes back from giving a heart on GitHub.
export async function hearts(then = () => {}) {
  const count = async (fresh) => {
    const all = await likes(fresh);
    if (!all) return;
    for (const heart of document.querySelectorAll('a.heart')) {
      const liked = all.get(heart.dataset.slug);
      if (!liked) continue;
      heart.href = liked.url;
      heart.lastElementChild.textContent = String(liked.count);
      heart.setAttribute('aria-label', `Like ${heart.dataset.name} on GitHub, ${liked.count} so far`);
    }
    then(new Map([...all].map(([slug, liked]) => [slug, liked.count])));
  };
  let away = false;
  document.addEventListener('click', (event) => (away ||= Boolean(event.target.closest?.('a.heart'))));
  addEventListener('focus', () => {
    if (away) count(true);
    away = false;
  });
  await count(false);
}

export const slugOf = (name) =>
  name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/// GitHub's page for a new file, the theme already in it.
export const submission = (slug, file) =>
  `https://github.com/${repo}/new/main?${new URLSearchParams({ filename: `themes/${slug}.json`, value: `${file}\n` })}`;
