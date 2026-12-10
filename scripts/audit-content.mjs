import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const trailsDir = path.join(rootDir, 'src', 'content', 'trails');
const reviewsDir = path.join(rootDir, 'src', 'content', 'reviews');

function hasNonNullField(md, field) {
  const re = new RegExp(`^${field}:\\s*(.+)$`, 'm');
  const match = md.match(re);
  if (!match) return false;
  const val = match[1].trim();
  return val !== 'null' && val !== '""' && val !== "''";
}

function hasBlockField(md, field) {
  const re = new RegExp(`^${field}:\\s*$`, 'm');
  return re.test(md);
}

const trailFiles = fs
  .readdirSync(trailsDir)
  .filter((f) => f.endsWith('.md'))
  .sort();

const reviewedTrails = new Set();
if (fs.existsSync(reviewsDir)) {
  for (const file of fs.readdirSync(reviewsDir).filter((f) => f.endsWith('.md'))) {
    const content = fs.readFileSync(path.join(reviewsDir, file), 'utf8');
    const m = content.match(/^trail:\s*"?([^"\n]+)"?/m);
    if (m) reviewedTrails.add(m[1].trim());
  }
}

const stats = {
  total: trailFiles.length,
  website: 0,
  trail_map_url: 0,
  gpx_files: 0,
  routes: 0,
  facilities: 0,
  reviewed: 0,
};

const missingWebsite = [];

for (const file of trailFiles) {
  const id = file.replace(/\.md$/, '');
  const md = fs.readFileSync(path.join(trailsDir, file), 'utf8');

  if (hasNonNullField(md, 'website')) stats.website += 1;
  else missingWebsite.push(id);

  if (hasNonNullField(md, 'trail_map_url')) stats.trail_map_url += 1;
  if (hasBlockField(md, 'gpx_files')) stats.gpx_files += 1;
  if (hasBlockField(md, 'routes') || (hasNonNullField(md, 'routes') && !md.match(/^routes:\s*null/m))) {
    stats.routes += 1;
  }
  if (hasBlockField(md, 'facilities')) stats.facilities += 1;
  if (reviewedTrails.has(id)) stats.reviewed += 1;
}

console.log(`Content Completeness Audit (${stats.total} trails):`);
console.log(`- website:       ${stats.website}/${stats.total}`);
console.log(`- trail_map_url: ${stats.trail_map_url}/${stats.total}`);
console.log(`- gpx_files:     ${stats.gpx_files}/${stats.total}`);
console.log(`- routes:        ${stats.routes}/${stats.total}`);
console.log(`- facilities:    ${stats.facilities}/${stats.total}`);
console.log(`- reviewed:      ${stats.reviewed}/${stats.total}`);
console.log(`\nTrails missing website (${missingWebsite.length}):`);
console.log(missingWebsite.join(', '));
