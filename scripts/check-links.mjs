import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const trailsDir = path.join(rootDir, 'src', 'content', 'trails');

const USER_AGENT =
  'mountainbikeplaces.com-linkcheck/1.0 (+https://mountainbikeplaces.com)';
const TIMEOUT_MS = 10000;
const DELAY_MS = 400;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function extractUrls(md) {
  const urls = [];
  const website = md.match(/^website:\s*"([^"]+)"/m);
  if (website) urls.push({ field: 'website', url: website[1] });

  const pdf = md.match(/^trail_map_url:\s*"([^"]+)"/m);
  if (pdf) urls.push({ field: 'trail_map_url', url: pdf[1] });

  const gpxMatches = md.matchAll(/^\s*url:\s*"([^"]+)"/gm);
  for (const m of gpxMatches) {
    urls.push({ field: 'gpx_files', url: m[1] });
  }
  return urls;
}

async function checkUrl(url) {
  const headers = { 'User-Agent': USER_AGENT };
  for (const method of ['HEAD', 'GET']) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method,
        headers,
        redirect: 'follow',
        signal: controller.signal,
      });
      clearTimeout(timer);
      if ((res.status === 405 || res.status === 403) && method === 'HEAD') {
        continue;
      }
      return {
        ok: res.ok,
        status: res.status,
        redirected: res.redirected,
        finalUrl: res.url,
      };
    } catch (err) {
      clearTimeout(timer);
      if (method === 'HEAD') continue;
      return {
        ok: false,
        status: 'ERR',
        error: err?.cause?.code || err?.name || String(err),
      };
    }
  }
}

const files = fs
  .readdirSync(trailsDir)
  .filter((f) => f.endsWith('.md'))
  .sort();

const items = [];
for (const file of files) {
  const id = file.replace(/\.md$/, '');
  const md = fs.readFileSync(path.join(trailsDir, file), 'utf8');
  for (const entry of extractUrls(md)) {
    items.push({ id, ...entry });
  }
}

console.log(`Checking ${items.length} URLs across ${files.length} trails...\n`);

let okCount = 0;
const issues = [];
const redirects = [];

for (let i = 0; i < items.length; i += 1) {
  const item = items[i];
  const result = await checkUrl(item.url);

  if (result.ok) {
    okCount += 1;
    if (result.redirected && result.finalUrl !== item.url) {
      redirects.push({ ...item, finalUrl: result.finalUrl });
    }
  } else {
    issues.push({ ...item, ...result });
  }

  if (i + 1 < items.length) {
    await sleep(DELAY_MS);
  }
}

console.log(`OK: ${okCount}/${items.length}`);
console.log(`Redirects: ${redirects.length}`);
for (const r of redirects) {
  console.log(`  [REDIRECT] ${r.id} (${r.field}): ${r.url} -> ${r.finalUrl}`);
}

console.log(`Issues: ${issues.length}`);
for (const iss of issues) {
  console.log(
    `  [${iss.status}] ${iss.id} (${iss.field}): ${iss.url}${iss.error ? ` (${iss.error})` : ''}`
  );
}
