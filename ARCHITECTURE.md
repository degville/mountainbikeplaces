# ARCHITECTURE.md — mountainbikeplaces.com

## 1. System Overview
A 100% static site compiled by Astro and hosted on GitHub Pages. All trail and accommodation data lives as version-controlled Markdown/JSON files in Git, validated at build time via Zod, and compiled into both human-readable landing pages and a single static GeoJSON endpoint for the interactive map.

```text
[ GitHub Repo (Markdown Content Collections) ]
                     │
                     ▼ (GitHub Actions: npm run build)
     [ Astro SSG + Zod Schema Validation ]
           ├──► Static HTML Pages (/trails/[id], /stays/[id])
           └──► Static GeoJSON (/api/markers.json)
                     │
                     ▼
     [ GitHub Pages (mountainbikeplaces.com) ]
                     │
                     ▼
     [ Client-Side Leaflet Map + OSM Tiles ]
```

## 2. Directory Structure
```text
mountainbikeplaces/
├── AGENTS.md
├── ARCHITECTURE.md
├── astro.config.mjs
├── data/
│   ├── trails-seed.json          # Initial 75 UK destinations (source for MD generation)
│   └── uk_mtb_75.geojson         # Standalone GeoJSON reference
├── public/
│   └── CNAME                     # Contains: mountainbikeplaces.com
└── src/
    ├── config/
    │   └── site.ts               # Centralized title, description, domain
    ├── content.config.ts         # Astro Content Layer & Zod schemas
    ├── content/
    │   ├── trails/               # Individual .md files per trail centre / park / epic
    │   └── stays/                # Individual .md files per campsite / bunkhouse / hotel
    ├── components/
    │   ├── Map.astro             # Leaflet + OSM interactive map with layer toggles
    │   ├── FilterBar.astro       # Category, region, uplift, and grade filters
    │   └── TrailCard.astro       # Summary card for directory views
    └── pages/
        ├── index.astro           # Master map + filterable directory
        ├── trails/[id].astro     # Static detail page + nearby stays
        ├── stays/[id].astro      # Static accommodation page + nearby trails
        └── api/
            └── markers.json.ts   # Build-time GeoJSON emitter
```

## 3. Data Schemas (`src/content.config.ts`)
```typescript
import { defineCollection, reference, z } from 'astro:content';
import { glob } from 'astro/loaders';

const trails = defineCollection({
  loader: glob({ pattern: '**/*.{md,yaml,json}', base: './src/content/trails' }),
  schema: z.object({
    name: z.string(),
    country: z.string().default('GB'),
    region: z.string(),
    category: z.enum([
      'bike_park',
      'trail_centre',
      'natural_epic',
      'dirt_jumps_pumptrack',
    ]),
    coordinates: z.tuple([z.number(), z.number()]), // [lat, lon]
    website: z.string().url().nullable().optional(),
    postcode: z.string().optional(),
    routes: z.object({
      green: z.number().default(0),
      blue: z.number().default(0),
      red: z.number().default(0),
      black: z.number().default(0),
      double_black: z.number().default(0),
      pro_line: z.boolean().default(false),
    }).nullable().optional(),
    facilities: z.object({
      uplift: z.boolean().default(false),
      bike_hire: z.boolean().optional(),
      bike_wash: z.boolean().optional(),
      workshop: z.boolean().optional(),
      cafe: z.boolean().optional(),
      parking_cost_gbp: z.number().optional(),
    }).optional(),
  }),
});

const stays = defineCollection({
  loader: glob({ pattern: '**/*.{md,yaml,json}', base: './src/content/stays' }),
  schema: z.object({
    name: z.string(),
    type: z.enum([
      'campsite',
      'campervan_stopover',
      'bunkhouse',
      'bike_hotel',
      'self_catering',
    ]),
    coordinates: z.tuple([z.number(), z.number()]), // [lat, lon]
    postcode: z.string().optional(),
    website: z.string().url().optional(),
    nearby_trails: z.array(reference('trails')),
    rider_amenities: z.object({
      secure_bike_lockup: z.boolean().default(false),
      bike_wash_bay: z.boolean().default(false),
      workshop_stand_tools: z.boolean().default(false),
      ev_charging: z.boolean().default(false),
      drying_room: z.boolean().default(false),
    }).optional(),
  }),
});

export const collections = { trails, stays };
```

## 4. Phased Roadmap
- **Phase 1 (MVP):** Seed all 75 UK destinations, deploy Leaflet + OSM map with category toggles (`Bike Park`, `Trail Centre`, `Natural Epic`, `Dirt Jumps / Pump Track`), trail grade badges, and individual `/trails/[id]` pages.
- **Phase 2 (Places to Stay):** Populate `src/content/stays/` and cross-link nearby accommodation on trail detail pages using Astro's `reference('trails')`.
- **Phase 3 (Global & Popularity):**
  - Expand `country` and `region` hierarchy for Europe, North America, and New Zealand.
  - Add lightweight popularity tracking without a traditional backend: either privacy-first analytics (Plausible/Umami) or a Cloudflare Worker + KV counter baked into a static `data/popularity.json` via a daily GitHub Actions cron job.
