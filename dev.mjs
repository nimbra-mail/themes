// The site while you work on it: node dev.mjs. Builds it, serves it, and builds it again and
// reloads the page when a file changes. No dependencies.
import { execFile } from 'node:child_process';
import { readFileSync, watch } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const port = Number(process.env.PORT) || 4321;
const root = resolve('dist');
const TYPES = { '.css': 'text/css', '.html': 'text/html', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/xml' };

// The live site's headers, so what its content security policy refuses is refused here too.
const rules = JSON.parse(readFileSync('vercel.json', 'utf8')).headers.map(({ source, headers }) => [new RegExp(`^${source}$`), headers]);
const headersOf = (path) => ({
  ...Object.fromEntries(rules.filter(([source]) => source.test(path)).flatMap(([, headers]) => headers.map(({ key, value }) => [key, value]))),
  'Cache-Control': 'no-store',
});

const pages = new Set();
const build = () => new Promise((done) => {
  execFile(process.execPath, ['build.mjs'], { env: { ...process.env, BASE_PATH: '/' } }, (error, out, wrong) => {
    if (error) console.error(`\n${wrong.trim() || error.message}\nNot built: the last good version is still served.`);
    else {
      console.log(`${new Date().toLocaleTimeString()}  ${out.trim()}`);
      for (const page of pages) page.write('data: reload\n\n');
    }
    done();
  });
});

// One build at a time; a change during one starts another after it.
let timer;
let building = false;
let again = false;
async function rebuild() {
  if (building) return void (again = true);
  building = true;
  do {
    again = false;
    await build();
  } while (again);
  building = false;
}
const changed = () => {
  clearTimeout(timer);
  timer = setTimeout(rebuild, 80);
};
for (const folder of ['src', 'themes']) watch(folder, { recursive: true }, changed);
watch('.', (_, file) => ['build.mjs', 'pages.mjs'].includes(file) && changed());

const RELOAD = "new EventSource('/_dev/changes').onmessage = () => location.reload();\n";

async function answer(request, response) {
  const send = (status, headers, body) => response.writeHead(status, headers).end(request.method === 'HEAD' ? undefined : body);
  if (!['GET', 'HEAD'].includes(request.method)) return send(405, { Allow: 'GET, HEAD' });
  let path;
  try {
    path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    return send(400, {});
  }
  const headers = headersOf(path);
  if (path === '/_dev/reload.js') return send(200, { ...headers, 'Content-Type': TYPES['.js'] }, RELOAD);
  if (path === '/_dev/changes') {
    response.writeHead(200, { ...headers, 'Content-Type': 'text/event-stream' }).write('retry: 500\n\n');
    pages.add(response);
    return request.on('close', () => pages.delete(response));
  }
  let file = join(root, path);
  if (path.includes('\0') || (file !== root && !file.startsWith(root + sep))) return send(400, headers);
  const found = await stat(file).catch(() => null);
  if (found?.isDirectory()) {
    if (!path.endsWith('/')) return send(308, { ...headers, Location: encodeURI(`/${path.replace(/^\/+/, '')}/`) });
    file = join(file, 'index.html');
  }
  let status = 200;
  let body = await readFile(file).catch(() => null);
  if (!body) {
    status = 404;
    file = join(root, '404.html');
    body = await readFile(file).catch(() => 'Not built yet.');
  }
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  if (type === 'text/html') body = String(body).replace('</head>', '<script src="/_dev/reload.js" defer></script>\n</head>');
  return send(status, { ...headers, 'Content-Type': type.startsWith('text/') ? `${type}; charset=utf-8` : type }, body);
}

await rebuild();
// This computer only: put a proxy in front to open it from another.
createServer((request, response) => answer(request, response).catch((error) => {
  console.error(error);
  response.destroy();
})).on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${port} is taken: PORT=4322 node dev.mjs` : error.message);
  process.exit(1);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
