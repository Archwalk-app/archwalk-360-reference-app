import assert from 'node:assert/strict';
import http from 'node:http';
const demo = process.cwd().endsWith('archwalk-360-reference-app');
const base = process.env.SEO_TEST_URL || (demo ? 'http://127.0.0.1:3031' : 'http://127.0.0.1:3030');
const host = demo ? 'demo.archwalk.app' : 'archwalk.app';
const origin = 'https://' + host;
const article = '/blog/how-to-create-a-360-virtual-tour';
let checks = 0;
async function get(path, hostname = host) {
  // Node fetch can ignore Host overrides; use HTTP directly to exercise host guards.
  return new Promise((resolve, reject) => {
    http.get(base + path, { headers: { Host: hostname, 'User-Agent': 'Googlebot' } }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve(new Response(Buffer.concat(chunks), {
        status: response.statusCode, headers: response.headers,
      })));
    }).on('error', reject);
  });
}
function okay(condition, label) { assert.ok(condition, label); checks++; }
const sitemap = await get('/sitemap.xml');
okay(sitemap.status === 200, 'sitemap 200');
const xml = await sitemap.text();
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
okay(urls.length > 0, 'sitemap entries');
okay(urls.every(url => url.startsWith(origin + '/') && !url.includes('?')), 'production canonical URLs only');
if (demo) assert.deepEqual(urls, [origin + '/viewer', origin + '/viewer/credits']);
else okay(urls.includes(origin + '/blog') && urls.includes(origin + article), 'blog and article in sitemap');
const robots = await get('/robots.txt');
okay(robots.status === 200, 'robots 200');
const rules = await robots.text();
okay(rules.includes('Allow: /') && rules.includes('Sitemap: ' + origin + '/sitemap.xml'), 'robots allow public crawl and production sitemap');
const bodies = new Map();
for (const url of urls) {
  const path = new URL(url).pathname;
  const response = await get(path);
  okay(response.status === 200, path + ' 200');
  okay(!response.headers.has('x-robots-tag'), path + ' production header indexable');
  const html = await response.text(); bodies.set(path, html);
  const canonical = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"[^>]*>/g)].map(m=>m[1]);
  assert.deepEqual(canonical.map(value => new URL(value).href), [url], path + ' one exact canonical'); checks++;
  okay(!/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html), path + ' HTML indexable');
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
    const data = JSON.parse(match[1]); okay(data['@context'] === 'https://schema.org', path + ' valid JSON-LD');
  }
}
const privatePaths = demo ? ['/editor','/plugin','/plugin/rooms/101','/demo-login','/login','/api/demo/login','/api/archwalk/plugin'] : ['/auth/login','/dashboard','/aw360/v/test','/api/test'];
for (const path of privatePaths) {
  const response = await get(path);
  okay(response.headers.get('x-robots-tag')?.includes('noindex'), path + ' noindex including redirects/errors');
}
for (const hostname of ['preview.vercel.app', 'staging.archwalk.app', 'localhost']) {
  const response = await get(demo ? '/viewer' : '/blog', hostname);
  okay(response.headers.get('x-robots-tag')?.includes('noindex'), hostname + ' preview noindex');
}
const assets = new Set();
const publicPaths = new Set(urls.map(url => new URL(url).pathname));
for (const path of demo ? ['/viewer','/viewer/credits'] : ['/','/360','/capture','/blog',article]) {
  const html = bodies.get(path);
  okay(Boolean(html), path + ' crawlable HTML');
  for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(m[1].replaceAll('&amp;','&'), origin + path);
    if (url.origin !== origin || url.pathname.startsWith('/_next/') || url.pathname === '/') continue;
    if (publicPaths.has(url.pathname) || /\.(?:webp|jpg|png|json)$/.test(url.pathname)) assets.add(url.pathname);
  }
}
for (const path of assets) okay((await get(path)).status === 200, path + ' link/asset not broken');
if (demo) {
  const root = await get('/');
  okay(root.status === 308 && root.headers.get('location') === '/viewer', 'permanent root redirect');
  const html = bodies.get('/viewer');
  okay(html.includes('content="https://demo.archwalk.app/viewer"'), 'OG production URL');
  okay(html.includes('content="https://demo.archwalk.app/museum/great-drawing-room.webp"'), 'OG production image');
  okay(bodies.get('/viewer/credits').includes('Creative Commons Attribution'), 'photo license retained');
} else {
  for (const path of ['/360','/capture','/blog']) okay(bodies.get(path).includes('href="'+article+'"'), path + ' crawlable article link');
  okay(bodies.get('/').includes('href="/blog"'), 'home to blog crawl path');
  for (const path of ['/archwalk-360/pricing','/capture','/developers/archwalk-360',article]) okay(bodies.get('/360').includes('href="'+path+'"'), 'product contextual link ' + path);
  okay(bodies.get('/360').includes('<title>360 Virtual Tour Software – Create, Host &amp; Embed | ArchWalk</title>'), 'product title');
  okay(bodies.get(article).includes('https://demo.archwalk.app/viewer'), 'article demo CTA');
}
console.log(`${checks} production SEO assertions passed; ${urls.length} sitemap URLs, ${assets.size} linked pages/assets checked.`);
