import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const trailsDir = path.join(rootDir, 'src', 'content', 'trails');
const outPath = path.join(rootDir, 'data', 'elevation.json');

const SPAN_KM = 6;
const SAMPLE_COUNT = 19;
const TRAILS_PER_BATCH = 5; // 5 * 19 = 95 coordinates max per Open-Meteo call

function parseCoordinates(markdown) {
  const match = markdown.match(/^coordinates:\s*\[\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\]/m);
  if (!match) return null;
  return [Number(match[1]), Number(match[2])];
}

function buildWestEastTransect(lat, lon, spanKm, count) {
  const halfKm = spanKm / 2;
  const kmPerDegLon = 111.32 * Math.cos((lat * Math.PI) / 180);
  const deltaLon = halfKm / kmPerDegLon;
  const lats = [];
  const lons = [];
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1);
    const offset = -deltaLon + t * (2 * deltaLon);
    lats.push(Number(lat.toFixed(5)));
    lons.push(Number((lon + offset).toFixed(5)));
  }
  return { lats, lons };
}

async function fetchElevations(lats, lons) {
  const url = `https://api.open-meteo.com/v1/elevation?latitude=${lats.join(',')}&longitude=${lons.join(',')}`;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return data.elevation.map((v) => Math.round(v));
    }
    if (res.status === 429 && attempt < 2) {
      console.log('Rate-limited (429), waiting 65s...');
      await sleep(65000);
      continue;
    }
    throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const existing = fs.existsSync(outPath)
  ? JSON.parse(fs.readFileSync(outPath, 'utf8'))
  : {};

const pending = fs
  .readdirSync(trailsDir)
  .filter((f) => f.endsWith('.md'))
  .sort()
  .map((file) => {
    const id = file.replace(/\.md$/, '');
    const content = fs.readFileSync(path.join(trailsDir, file), 'utf8');
    const coords = parseCoordinates(content);
    return coords ? { id, coords } : null;
  })
  .filter((item) => item && !existing[item.id]);

for (let i = 0; i < pending.length; i += TRAILS_PER_BATCH) {
  const batch = pending.slice(i, i + TRAILS_PER_BATCH);
  const batchLats = [];
  const batchLons = [];

  for (const item of batch) {
    const { lats, lons } = buildWestEastTransect(
      item.coords[0],
      item.coords[1],
      SPAN_KM,
      SAMPLE_COUNT
    );
    batchLats.push(...lats);
    batchLons.push(...lons);
  }

  const elevations = await fetchElevations(batchLats, batchLons);

  batch.forEach((item, idx) => {
    const points = elevations.slice(
      idx * SAMPLE_COUNT,
      (idx + 1) * SAMPLE_COUNT
    );
    const minM = Math.min(...points);
    const maxM = Math.max(...points);
    existing[item.id] = {
      spanKm: SPAN_KM,
      direction: 'W → E',
      minM,
      maxM,
      reliefM: maxM - minM,
      points,
    };
  });

  fs.writeFileSync(outPath, JSON.stringify(existing, null, 2) + '\n', 'utf8');

  if (i + TRAILS_PER_BATCH < pending.length) {
    await sleep(4500);
  }
}

console.log(
  `Saved elevation transects for ${Object.keys(existing).length} trails to data/elevation.json`
);
