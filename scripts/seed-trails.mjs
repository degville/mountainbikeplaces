import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const seedPath = path.join(rootDir, 'data', 'trails-seed.json');
const outDir = path.join(rootDir, 'src', 'content', 'trails');
const staysDir = path.join(rootDir, 'src', 'content', 'stays');

const AREA_TO_REGION = {
  highlands: 'europe/uk/scotland',
  scottish_borders: 'europe/uk/scotland',
  wales_north: 'europe/uk/wales',
  wales_south: 'europe/uk/wales',
  north_england: 'europe/uk/england',
  lake_district: 'europe/uk/england',
  midlands: 'europe/uk/england',
  south_west: 'europe/uk/england',
  south_east: 'europe/uk/england',
  east_anglia: 'europe/uk/england',
  northern_ireland: 'europe/uk/northern-ireland',
};

function yamlScalar(value) {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  return JSON.stringify(String(value));
}

function toFrontmatter(trail) {
  const regionRef = AREA_TO_REGION[trail.region] ?? trail.region;
  const lines = ['---'];
  lines.push(`name: ${yamlScalar(trail.name)}`);
  lines.push(`country: ${yamlScalar(trail.country ?? 'GB')}`);
  lines.push(`region: ${yamlScalar(regionRef)}`);
  if (AREA_TO_REGION[trail.region]) {
    lines.push(`area: ${yamlScalar(trail.region)}`);
  }
  lines.push(`category: ${yamlScalar(trail.category)}`);
  lines.push(`coordinates: [${trail.coordinates[0]}, ${trail.coordinates[1]}]`);

  if (trail.website !== undefined) {
    lines.push(`website: ${yamlScalar(trail.website)}`);
  }

  if (trail.trail_map_url !== undefined) {
    lines.push(`trail_map_url: ${yamlScalar(trail.trail_map_url)}`);
  }

  if (Array.isArray(trail.gpx_files) && trail.gpx_files.length > 0) {
    lines.push('gpx_files:');
    for (const gpx of trail.gpx_files) {
      lines.push(`  - label: ${yamlScalar(gpx.label)}`);
      lines.push(`    url: ${yamlScalar(gpx.url)}`);
    }
  }

  if (trail.postcode) {
    lines.push(`postcode: ${yamlScalar(trail.postcode)}`);
  }

  if (trail.routes === null) {
    lines.push('routes: null');
  } else if (trail.routes && typeof trail.routes === 'object') {
    lines.push('routes:');
    for (const [k, v] of Object.entries(trail.routes)) {
      lines.push(`  ${k}: ${yamlScalar(v)}`);
    }
  }

  if (trail.facilities && typeof trail.facilities === 'object') {
    lines.push('facilities:');
    for (const [k, v] of Object.entries(trail.facilities)) {
      lines.push(`  ${k}: ${yamlScalar(v)}`);
    }
  }

  lines.push('---');
  return lines.join('\n');
}

const raw = fs.readFileSync(seedPath, 'utf8');
const trails = JSON.parse(raw);

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(staysDir, { recursive: true });

let count = 0;
for (const trail of trails) {
  const frontmatter = toFrontmatter(trail);
  const body = trail.notes && trail.notes.trim() ? `\n${trail.notes.trim()}\n` : '\n';
  const filePath = path.join(outDir, `${trail.id}.md`);
  fs.writeFileSync(filePath, `${frontmatter}${body}`, 'utf8');
  count += 1;
}

console.log(`Generated ${count} trail Markdown files in ${path.relative(rootDir, outDir)}`);
