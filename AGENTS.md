# AGENTS.md — mountainbikeplaces.com

## Project Overview
**mountainbikeplaces.com** is a fast, static-first, open-data web directory and interactive map of mountain bike trail centres, bike parks, and natural epic rides. It starts with 75 UK destinations and is architected to expand globally and include rider-friendly accommodation (`stays`).

## Brand & Tone Guidelines
- **Inclusive by default:** Welcome all rider types—from families on green forest loops to downhill uplift riders. Avoid overly aggressive or exclusionary extreme-sports jargon.
- **Decoupled branding:** Keep site title, domain, and metadata centralized in `src/config/site.ts` and `astro.config.mjs` so the working title (`mountainbikeplaces.com`) can be rebranded effortlessly later.

## Tech Stack & Constraints
- **Framework:** Astro (static output mode: `output: 'static'`).
- **Styling:** Clean, responsive CSS (or Tailwind CSS if installed during scaffold). Prioritize map usability on both desktop and mobile.
- **Mapping:** Leaflet.js with public OpenStreetMap tiles (`https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`). **Do not** require paid API keys (no Mapbox/CartoDB keys).
- **Data Layer:** Astro Content Collections (`src/content.config.ts`) validated with Zod.
- **Hosting:** GitHub Pages with custom domain (`mountainbikeplaces.com`).

## Coordinate Convention (Critical)
- In Astro Markdown frontmatter / `trails-seed.json`, `coordinates` are stored as `[lat, lon]` (e.g., `[51.7224, -3.4013]`).
- When emitting GeoJSON (`src/pages/api/markers.json.ts`), always flip to RFC 7946 `[lon, lat]` (e.g., `[-3.4013, 51.7224]`).

## Initial Seeding Workflow
1. Scaffold a new Astro project (`npm create astro@latest`) with TypeScript strict mode.
2. Implement `src/content.config.ts` using the Zod schemas defined in `ARCHITECTURE.md`.
3. Write a small Node/Python migration script to convert `data/trails-seed.json` into individual Markdown files under `src/content/trails/<id>.md`.
4. Build the static GeoJSON endpoint at `src/pages/api/markers.json.ts`.
5. Build the interactive Leaflet map component (`src/components/Map.astro`) with client-side layer filtering (`trail_centre`, `bike_park`, `natural_epic`, `dirt_jumps_pumptrack`, and future `stays`).
6. Generate static detail pages at `src/pages/trails/[id].astro`.

## Verification Rules
- Always run `npm run build` after modifying schemas, content files, or endpoints to verify Zod validation passes with zero errors.
- Verify that `/api/markers.json` outputs valid GeoJSON with all 75 features.
