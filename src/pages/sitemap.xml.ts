import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../config/site';
import {
  authorUrl,
  regionReviewsUrl,
  regionUrl,
  trailMatchesRegion,
  trailReviewsUrl,
  trailUrl,
} from '../lib/trails';

export const GET: APIRoute = async () => {
  const [regions, trails, authors] = await Promise.all([
    getCollection('regions'),
    getCollection('trails'),
    getCollection('authors'),
  ]);

  const paths = new Set<string>([
    '/',
    '/about',
    '/contribute',
    '/disclaimer',
  ]);

  for (const region of regions) {
    const hasTrails = trails.some((t) =>
      trailMatchesRegion(t.data.region.id, region.id)
    );
    if (!hasTrails) continue;
    paths.add(regionUrl(region.id));
    paths.add(regionReviewsUrl(region.id));
  }

  for (const trail of trails) {
    paths.add(trailUrl(trail));
    paths.add(trailReviewsUrl(trail));
  }

  for (const author of authors) {
    paths.add(authorUrl(author.id));
  }

  const urls = [...paths]
    .sort()
    .map((p) => `  <url><loc>${SITE.url}${p}</loc></url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
