import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { computeTrailRatings, trailUrl } from '../../lib/trails';

export const GET: APIRoute = async () => {
  const [trails, reviews] = await Promise.all([
    getCollection('trails'),
    getCollection('reviews'),
  ]);
  const ratings = computeTrailRatings(reviews);

  const features = trails.map((trail) => {
    const [lat, lon] = trail.data.coordinates;
    const stats = ratings.get(trail.id);

    return {
      type: 'Feature' as const,
      id: trail.id,
      geometry: {
        type: 'Point' as const,
        // RFC 7946 requires [lon, lat]
        coordinates: [lon, lat],
      },
      properties: {
        id: trail.id,
        name: trail.data.name,
        country: trail.data.country,
        region: trail.data.region.id,
        area: trail.data.area ?? null,
        category: trail.data.category,
        website: trail.data.website ?? null,
        routes: trail.data.routes ?? null,
        facilities: trail.data.facilities ?? null,
        rating: stats?.average ?? null,
        reviewCount: stats?.count ?? 0,
        gpxCount: trail.data.gpx_files?.length ?? 0,
        url: trailUrl(trail),
      },
    };
  });

  const featureCollection = {
    type: 'FeatureCollection' as const,
    features,
  };

  return new Response(JSON.stringify(featureCollection), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
