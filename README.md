# mountainbikeplaces.com

A fast, static-first, open-data web directory and interactive map of mountain bike trail centres, bike parks, natural epics, and dirt jump / pump track venues — with curated human reviews.

Live site: **[mountainbikeplaces.com](https://mountainbikeplaces.com)**

---

## Project Overview

Finding reliable, trailhead-accurate information on where to ride often means sifting through outdated forum threads, paywalled apps, or scattered forestry pages. **mountainbikeplaces.com** brings together verified trailhead coordinates, trail grade breakdowns, official PDF map links, CyclOSM contour views, terrain elevation profiles, and first-hand rider reviews in one lightweight static site.

Currently covering destinations across the UK, continental Europe, and South Africa, and architected to expand globally and include rider-friendly accommodation (`stays`).

---

## Philosophy

- **Inclusive by default:** Built for every kind of rider — from families on green forest loops to uplift bike-park riders and backcountry natural-epic explorers.
- **Open data & no paywalls:** Maps use public OpenStreetMap and CyclOSM tiles with no paid API keys, no user accounts, and no tracking cookies.
- **Curated over noisy:** Rather than open, unmoderated comment feeds, every destination update and ride review goes through the Git pull request process so coordinates, links, and reviews stay accurate and genuinely helpful.
- **Free & non-commercial:** Software is licensed under **AGPL-3.0**, and trail data, reviews, and custom artwork are licensed under **CC BY-NC-SA 4.0** so community contributions stay open and non-commercial.

---

## Architecture

The site is built with **[Astro](https://astro.build/)** — a static site generator that turns Markdown content files and page templates into plain HTML, CSS, and JavaScript at build time (`output: 'static'`). It deploys automatically to GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

**Do contributors need to know Astro?** No — if you're adding a destination, region, or ride review, you only need to write a plain Markdown file with YAML frontmatter. Astro simply validates your fields and builds the pages for you.

```text
├── public/
│   ├── CNAME                        # Custom domain (mountainbikeplaces.com)
│   └── images/                      # Brand artwork, woodcut map pins, author avatars, review photos
├── scripts/                         # Content audit, link checking, elevation fetch & seed scripts
├── src/
│   ├── config/site.ts               # Centralized site metadata & location category definitions
│   ├── content.config.ts            # Astro Content Collections & Zod validation schemas
│   ├── content/
│   │   ├── authors/                 # Reviewer profiles, riding preferences, bikes & avatars
│   │   ├── regions/                 # Hierarchical continent/country/region pages
│   │   ├── reviews/                 # Curated Markdown ride reviews with photos & characteristics
│   │   ├── stays/                   # Schema-ready directory for future rider accommodation
│   │   └── trails/                  # Individual destination Markdown files ([lat, lon] frontmatter)
│   ├── components/
│   │   ├── Map.astro                # Interactive Leaflet map with category, uplift & grade filters
│   │   ├── ElevationProfile.astro   # Inline SVG terrain profile component
│   │   ├── ReviewBlock.astro        # Full review layout with characteristics, gallery & author byline
│   │   └── ...                      # TrailCard, ReviewCard, AuthorAttributes
│   ├── data/elevation.json          # Precomputed elevation slices for trail detail pages
│   ├── layouts/Layout.astro         # Shared header, light/dark & metric/imperial toggles, footer
│   └── pages/
│       ├── index.astro              # Home landing page with map, countries, regions & reviews
│       ├── [...slug].astro          # Dynamic static routes for regions, trails & trail reviews
│       ├── api/markers.json.ts      # Static RFC 7946 GeoJSON endpoint ([lon, lat])
│       ├── authors/[id].astro       # Author profile & review archive pages
│       ├── about.astro              # Project overview page
│       ├── contribute.astro         # In-site contribution guide
│       └── disclaimer.astro       # Site & safety disclaimer
└── ARCHITECTURE.md                  # Full technical & schema specification
```

### Key Technical Details

- **Coordinate convention:** Destination Markdown files store `coordinates` as `[lat, lon]`. [`src/pages/api/markers.json.ts`](src/pages/api/markers.json.ts) flips them to RFC 7946 `[lon, lat]` when emitting GeoJSON.
- **Schema validation:** All content collections (`regions`, `trails`, `reviews`, `authors`, `stays`) are validated at build time with Zod in [`src/content.config.ts`](src/content.config.ts).
- **Zero runtime backend:** `npm run build` outputs static HTML, CSS, JS, JSON, and images into `dist/`.

See **[ARCHITECTURE.md](ARCHITECTURE.md)** for the full architecture and schema reference.

---

## Local Development

```sh
npm install       # Install dependencies
npm run dev       # Start local dev server at http://localhost:4321
npm run build     # Validate schemas & build static site into ./dist/
npm run preview   # Preview the production build locally
```

---

## Contributing

Contributions are welcome via GitHub pull requests! We review every contribution before merging to keep trailhead coordinates, official links, and ride reviews accurate and high quality.

1. Fork the repository and create a branch from `main`.
2. Add or update trail files (`src/content/trails/`), region pages (`src/content/regions/`), or curated reviews (`src/content/reviews/` paired with an author profile in `src/content/authors/`).
3. Run `npm run build` locally to confirm Astro's Zod schema validation passes with zero errors.
4. Open a pull request describing what you rode or updated.

For full guidelines, see **[CONTRIBUTING.md](CONTRIBUTING.md)** or the live guide at **[mountainbikeplaces.com/contribute](https://mountainbikeplaces.com/contribute)**.

---

## Licensing & Disclaimer

- **Code:** [GNU AGPL-3.0](https://www.gnu.org/licenses/agpl-3.0.html)
- **Content, trail data, reviews & artwork:** [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) (see [LICENSE](LICENSE))
- **Disclaimer:** Site and data are provided for educational and informational purposes only — see [mountainbikeplaces.com/disclaimer](https://mountainbikeplaces.com/disclaimer).
