export const SITE = {
  name: 'mountainbikeplaces.com',
  title: 'mountainbikeplaces.com — UK Mountain Bike Trails, Bike Parks & Natural Epics',
  description:
    'A fast, open-data directory and interactive map of mountain bike trail centres, bike parks, natural epics, and pump tracks across the UK and beyond.',
  domain: 'mountainbikeplaces.com',
  url: 'https://mountainbikeplaces.com',
} as const;

export const CATEGORIES = {
  trail_centre: {
    label: 'Trail Centre',
    color: '#1e6b6b',
  },
  bike_park: {
    label: 'Bike Park',
    color: '#b86b1b',
  },
  natural_epic: {
    label: 'Natural Epic',
    color: '#6b3d5c',
  },
  dirt_jumps_pumptrack: {
    label: 'Dirt Jumps / Pump Track',
    color: '#7a5230',
  },
} as const;

export type TrailCategory = keyof typeof CATEGORIES;
