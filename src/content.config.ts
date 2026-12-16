import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const regions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/regions' }),
  schema: z.object({
    title: z.string(),
    level: z.enum(['continent', 'country', 'region']),
    iso_code: z.string().optional(),
    parent: reference('regions').optional(),
    center: z.tuple([z.number(), z.number()]), // [lat, lon]
    zoom: z.number().default(6),
    description: z.string(),
  }),
});

const authors = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/authors' }),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),
    location: z.string().optional(),
    region: z.string().optional(),
    local_trails: z.string().optional(),
    preferences: z.array(z.string()).optional(),
    bikes: z.array(z.string()).optional(),
    avatar: z.string().optional(),
    website: z.string().url().optional(),
  }),
});

const trails = defineCollection({
  loader: glob({ pattern: '**/*.{md,yaml,json}', base: './src/content/trails' }),
  schema: z.object({
    name: z.string(),
    country: z.string().default('GB'),
    region: reference('regions'),
    area: z.string().optional(),
    category: z.enum([
      'bike_park',
      'trail_centre',
      'natural_epic',
      'dirt_jumps_pumptrack',
    ]),
    coordinates: z.tuple([z.number(), z.number()]), // [lat, lon]
    website: z.string().url().nullable().optional(),
    trail_map_url: z.string().url().nullable().optional(),
    gpx_files: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().min(1),
          description: z.string().optional(),
          distance_km: z.number().optional(),
          elev_gain_m: z.number().optional(),
          min_ele_m: z.number().optional(),
          max_ele_m: z.number().optional(),
          profile: z.array(z.number()).optional(),
        })
      )
      .optional(),
    postcode: z.string().optional(),
    routes: z
      .object({
        green: z.number().default(0),
        blue: z.number().default(0),
        red: z.number().default(0),
        black: z.number().default(0),
        double_black: z.number().default(0),
        pro_line: z.boolean().default(false),
      })
      .nullable()
      .optional(),
    facilities: z
      .object({
        uplift: z.boolean().default(false),
        bike_hire: z.boolean().optional(),
        bike_wash: z.boolean().optional(),
        workshop: z.boolean().optional(),
        cafe: z.boolean().optional(),
        pumptrack: z.boolean().optional(),
        dirt_jumps: z.boolean().optional(),
        skills_area: z.boolean().optional(),
        parking_cost_gbp: z.number().optional(),
      })
      .optional(),
  }),
});

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reviews' }),
  schema: z.object({
    title: z.string(),
    trail: reference('trails'),
    author: reference('authors'),
    date: z.coerce.date(),
    rating: z.number().min(1).max(5),
    summary: z.string(),
    characteristics: z
      .object({
        surface: z.string().optional(),
        fitness: z.enum(['easy', 'moderate', 'challenging', 'strenuous']).optional(),
        technical: z.enum(['beginner', 'intermediate', 'advanced', 'expert']).optional(),
        wet_weather: z
          .enum(['all_weather', 'drains_well', 'muddy_when_wet'])
          .optional(),
        highlights: z.array(z.string()).optional(),
      })
      .optional(),
    images: z
      .array(
        z.object({
          src: z.string(),
          alt: z.string(),
          caption: z.string().optional(),
        })
      )
      .optional(),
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
    rider_amenities: z
      .object({
        secure_bike_lockup: z.boolean().default(false),
        bike_wash_bay: z.boolean().default(false),
        workshop_stand_tools: z.boolean().default(false),
        ev_charging: z.boolean().default(false),
        drying_room: z.boolean().default(false),
      })
      .optional(),
  }),
});

export const collections = { regions, authors, trails, reviews, stays };
