import type { CollectionEntry } from 'astro:content';

export function trailUrl(trail: CollectionEntry<'trails'>): string {
  return `/${trail.data.region.id}/${trail.id}`;
}

export function trailReviewsUrl(trail: CollectionEntry<'trails'>): string {
  return `/${trail.data.region.id}/${trail.id}/reviews`;
}

export function regionUrl(regionId: string): string {
  return `/${regionId}`;
}

export function regionReviewsUrl(regionId: string): string {
  return `/${regionId}/reviews`;
}

export function authorUrl(authorId: string): string {
  return `/authors/${authorId}`;
}

export function formatLabel(value: string): string {
  const lastSegment = value.split('/').pop() ?? value;
  return lastSegment
    .split(/[-_]/g)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function trailMatchesRegion(
  trailRegionId: string,
  targetRegionId: string
): boolean {
  return (
    trailRegionId === targetRegionId ||
    trailRegionId.startsWith(`${targetRegionId}/`)
  );
}

export function getRegionAncestors(
  regionId: string,
  regionMap: Map<string, CollectionEntry<'regions'>>
): CollectionEntry<'regions'>[] {
  const chain: CollectionEntry<'regions'>[] = [];
  let current = regionMap.get(regionId);
  while (current) {
    chain.unshift(current);
    current = current.data.parent
      ? regionMap.get(current.data.parent.id)
      : undefined;
  }
  return chain;
}

export interface RatingStats {
  average: number;
  count: number;
}

export function computeTrailRatings(
  reviews: CollectionEntry<'reviews'>[]
): Map<string, RatingStats> {
  const totals = new Map<string, { sum: number; count: number }>();
  for (const review of reviews) {
    const trailId = review.data.trail.id;
    const entry = totals.get(trailId) ?? { sum: 0, count: 0 };
    entry.sum += review.data.rating;
    entry.count += 1;
    totals.set(trailId, entry);
  }

  const result = new Map<string, RatingStats>();
  for (const [trailId, { sum, count }] of totals.entries()) {
    result.set(trailId, {
      average: Math.round((sum / count) * 10) / 10,
      count,
    });
  }
  return result;
}

export interface PopulatedRegion {
  region: CollectionEntry<'regions'>;
  count: number;
}

export function getPopulatedRegions(
  regions: CollectionEntry<'regions'>[],
  trails: CollectionEntry<'trails'>[],
  filterFn?: (region: CollectionEntry<'regions'>) => boolean
): PopulatedRegion[] {
  return regions
    .filter((r) => (filterFn ? filterFn(r) : true))
    .map((region) => ({
      region,
      count: trails.filter((t) => trailMatchesRegion(t.data.region.id, region.id))
        .length,
    }))
    .filter((item) => item.count > 0)
    .sort(
      (a, b) =>
        b.count - a.count ||
        a.region.data.title.localeCompare(b.region.data.title)
    );
}

export function haversineKm(
  [lat1, lon1]: [number, number],
  [lat2, lon2]: [number, number]
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface NearbyTrail {
  trail: CollectionEntry<'trails'>;
  distanceKm: number;
}

export function getNearbyTrails(
  target: CollectionEntry<'trails'>,
  allTrails: CollectionEntry<'trails'>[],
  limit = 4
): NearbyTrail[] {
  return allTrails
    .filter((t) => t.id !== target.id)
    .map((trail) => ({
      trail,
      distanceKm: Math.round(
        haversineKm(target.data.coordinates, trail.data.coordinates)
      ),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}

const FACILITY_LABELS: Record<string, string> = {
  uplift: 'Uplift service',
  bike_hire: 'Bike hire',
  bike_wash: 'Bike wash',
  workshop: 'Workshop / mechanics',
  cafe: 'Cafe / refreshments',
  pumptrack: 'Pump track',
  dirt_jumps: 'Dirt jumps',
  skills_area: 'Skills area',
};

export function formatFacilities(
  facilities?: CollectionEntry<'trails'>['data']['facilities']
): string[] {
  if (!facilities) return [];
  const items: string[] = [];
  for (const [key, label] of Object.entries(FACILITY_LABELS)) {
    if (facilities[key as keyof typeof facilities] === true) {
      items.push(label);
    }
  }
  if (typeof facilities.parking_cost_gbp === 'number') {
    items.push(
      facilities.parking_cost_gbp === 0
        ? 'Free parking'
        : `Parking: £${facilities.parking_cost_gbp}`
    );
  }
  return items;
}


