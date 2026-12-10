# MountainBikePlaces.com — Woodcut Brand Identity & Integration Guide

Hand-carved woodcut / linocut visual identity for **MountainBikePlaces.com**, packaged for drop-in Astro and Leaflet integration.

---

## 1. Colour Palette (CSS Custom Properties)

Add these tokens to your global stylesheet (`src/styles/global.css`):

```css
:root {
  /* Core Woodblock Surfaces & Ink */
  --color-ink: #1a1a18;            /* Primary woodblock charcoal ink */
  --color-ink-muted: #4a4a44;      /* Secondary body / metadata text */
  --color-parchment: #f4f0e6;      /* Primary warm paper background */
  --color-parchment-alt: #eae4d5;  /* Cards, subtle surface dividers */
  --color-charcoal-bg: #1c1e1b;    /* Dark mode / footer / banner surface */

  /* Block-Print Category Ink Accents (match Leaflet pins) */
  --color-bike-park: #b6422a;      /* Woodblock Rust / Terracotta */
  --color-trail-centre: #2b5b7a;   /* Woodblock Slate Indigo */
  --color-natural-epic: #234f32;   /* Woodblock Pine Green */
  --color-stay: #b37a1e;           /* Woodblock Warm Ochre */
}
```

---

## 2. Asset Inventory (`public/`)

### Brand Lockups (`public/images/brand/`)
| File | Dimensions | Usage |
| :--- | :--- | :--- |
| `logo-main.png` (also `logo-wordmark.png`) | `1623×530` (transparent) | **Primary main logo** — woodcut mountain ridge, cyclist & *"MOUNTAIN BIKE PLACES"* (light mode) |
| `logo-main-light.png` (also `logo-wordmark-light.png`) | `1623×530` (transparent) | **Primary main logo** in warm cream ink for dark headers/banners |
| `logo-dark-banner.png` | `1600×520` (RGB) | Dark charcoal header / social preview banner featuring the main logo |
| `logo-lockup-horizontal.png` / `-light.png` | `1485×266` (transparent) | Alternate compact navbar lockup (circular badge + text side-by-side) |
| `logo-wordmark-text.png` | `1190×124` (transparent) | Compact text-only woodblock wordmark |
| `logo-wordmark-tagline.png` / `-light.png` | `1198×293` (transparent) | Wordmark + *"TRAIL CENTRES • BIKE PARKS • PLACES TO STAY • EST. 2026"* |
| `logo-badge.png` / `-light.png` | `958×957` (transparent) | Circular woodcut emblem (footer, About page, watermarks) |
| `logo-stacked-full.png` | `1206×1279` (transparent) | Full vertical stacked badge + tagline lockup |
| `logo-pin.png` | `322×450` (transparent) | High-res standalone charcoal woodcut map pin |

### Leaflet Map Markers (`public/images/markers/`)
Each marker is provided in **2× retina web size (`57×80px`, render at `29×40px`)** and full-resolution **`-hires.png` (`322×450px`)**, with an opaque parchment-cream interior so basemap labels never bleed through:
* `marker-bike-park.png` — Woodblock Rust (`#B6422A`)
* `marker-trail-centre.png` — Woodblock Slate Indigo (`#2B5B7A`)
* `marker-natural-epic.png` — Woodblock Pine Green (`#234F32`)
* `marker-stay.png` — Woodblock Warm Ochre (`#B37A1E`)
* `marker-default.png` — Woodblock Charcoal (`#1A1A18`)

### Favicons (`public/`)
* `favicon.ico` (16 / 32 / 48px)
* `favicon-16x16.png`
* `favicon-32x32.png`
* `apple-touch-icon.png` (`180×180` on `#F4F0E6` parchment)

---

## 3. Astro `<head>` & Navbar Integration

```astro
<!-- src/layouts/BaseLayout.astro -->
<head>
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <meta name="theme-color" content="#f4f0e6" />
</head>
```

```astro
<!-- Primary Header / Hero Logo -->
<a href="/" aria-label="MountainBikePlaces.com Home">
  <img
    src="/images/brand/logo-main.png"
    alt="Mountain Bike Places"
    class="h-14 w-auto dark:hidden"
  />
  <img
    src="/images/brand/logo-main-light.png"
    alt="Mountain Bike Places"
    class="hidden h-14 w-auto dark:block"
  />
</a>
```

---

## 4. Leaflet Custom Woodcut Markers (`src/components/Map.astro`)

```javascript
const createPinIcon = (slug) =>
  L.icon({
    iconUrl: `/images/markers/marker-${slug}.png`,
    iconSize: [29, 40],      // 57x80 source rendered at 2x retina crispness
    iconAnchor: [14, 40],    // Exact bottom tip of the teardrop pin
    popupAnchor: [0, -38],
  });

const markerIcons = {
  bike_park: createPinIcon('bike-park'),
  trail_centre: createPinIcon('trail-centre'),
  natural_epic: createPinIcon('natural-epic'),
  stay: createPinIcon('stay'),
  default: createPinIcon('default'),
};
```
