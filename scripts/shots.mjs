// Photographs themes in the real app, on its sample mail: node scripts/shots.mjs <nimbra> [slug…]
//
// <nimbra> is a macOS build of the app. Its sidebar lets the desktop through, so build it with
// `sidebar_alpha` in src/theme.rs returning 1. Each photo runs in a home folder of its own:
// your mail and settings are never read. Needs cwebp (brew install webp) and the terminal's
// permission to record the screen.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { clean, full } from '../src/theme.js';

const [app, ...only] = process.argv.slice(2);
if (!app) throw new Error('usage: node scripts/shots.mjs <nimbra> [slug…]');
const work = mkdtempSync(join(tmpdir(), 'nimbra-shots-'));
const finder = join(work, 'window');
writeFileSync(`${finder}.swift`, `import CoreGraphics
let pid = Int(CommandLine.arguments[1])!
let all = CGWindowListCopyWindowInfo([.optionAll], kCGNullWindowID) as! [[String: Any]]
for w in all where w[kCGWindowOwnerPID as String] as? Int == pid {
  let b = w[kCGWindowBounds as String] as! [String: Double]
  if b["Width"]! > 900 && b["Height"]! > 500 { print(w[kCGWindowNumber as String]!); break }
}`);
execFileSync('swiftc', ['-o', finder, `${finder}.swift`]);
mkdirSync('src/shots', { recursive: true });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function shoot({ slug, theme, side }) {
  const home = join(work, `${slug}-${side}`);
  const folder = join(home, 'Library/Application Support/Nimbra');
  mkdirSync(folder, { recursive: true });
  const colors = (on) => ({ ...full(theme, on), sidebar_icons_plain: theme[on]?.sidebar_icons_plain === true });
  writeFileSync(join(folder, 'settings.json'), JSON.stringify({
    theme: side,
    theme_colors: 'custom',
    custom_colors: { light: colors('light'), dark: colors('dark') },
    language: 'en-US',
  }));
  const run = spawn(resolve(app), [], {
    stdio: 'ignore',
    env: { ...process.env, HOME: home, NIMBRA_DEMO: '1', NIMBRA_THEME: side, NIMBRA_LIST_WIDTH: '430', NIMBRA_OPEN: '0', NIMBRA_SHIFT: '1400' },
  });
  try {
    const png = join(home, 'shot.png');
    let last = 0;
    // Until two photos in a row weigh the same: the email's own page has loaded.
    for (let tries = 0; tries < 14; tries += 1) {
      await wait(1500);
      const id = execFileSync(finder, [String(run.pid)]).toString().trim();
      if (!id) continue;
      execFileSync('screencapture', ['-x', '-o', '-l', id, png]);
      const size = statSync(png).size;
      if (tries > 2 && size > 100000 && Math.abs(size - last) < 400) break;
      last = size;
    }
    execFileSync('cwebp', ['-quiet', '-q', '86', '-resize', '1480', '0', png, '-o', `src/shots/${slug}-${side}.webp`]);
    console.log(`${slug} ${side}`);
  } finally {
    run.kill();
  }
}

const jobs = readdirSync('themes').map((file) => file.slice(0, -5))
  .filter((slug) => !only.length || only.includes(slug))
  .flatMap((slug) => {
    const theme = clean(JSON.parse(readFileSync(`themes/${slug}.json`, 'utf8')));
    return ['light', 'dark'].filter((side) => theme[side]).map((side) => ({ slug, theme, side }));
  });
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let job; (job = jobs.shift()); ) await shoot(job);
}));
rmSync(work, { recursive: true });
