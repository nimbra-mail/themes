// Opens the issue where a theme is liked, for each theme that has none. Run by the workflow
// after a push: GITHUB_REPOSITORY and GITHUB_TOKEN are set there.
import { readFileSync, readdirSync } from 'node:fs';

const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, SITE: site } = process.env;
const ask = async (path, options = {}) => {
  const answer = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    ...options,
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
  });
  if (!answer.ok) throw new Error(`${path}: ${answer.status} ${await answer.text()}`);
  return answer.json();
};

const known = new Set();
for (let page = 1; ; page += 1) {
  const issues = await ask(`issues?labels=theme&state=all&per_page=100&page=${page}`);
  for (const { body } of issues) known.add(body?.match(/<!-- theme:([a-z0-9-]+) -->/)?.[1]);
  if (issues.length < 100) break;
}
for (const file of readdirSync('themes').filter((name) => name.endsWith('.json')).sort()) {
  const slug = file.slice(0, -5);
  if (known.has(slug)) continue;
  const { name, about } = JSON.parse(readFileSync(`themes/${file}`, 'utf8'));
  await ask('issues', {
    method: 'POST',
    body: JSON.stringify({
      title: name,
      labels: ['theme'],
      body: `${about ? `${about}\n\n` : ''}**Like this theme:** add a ❤️ to this message, with the smiley just below. The gallery counts them.\n\n[See it in the gallery](${site}themes/${slug}/)\n\n<!-- theme:${slug} -->`,
    }),
  });
  console.log(`opened ${slug}`);
  // GitHub asks for a pause between things it notifies people of.
  await new Promise((done) => setTimeout(done, 1000));
}
