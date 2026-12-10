# Contributing to mountainbikeplaces.com

Contributions are welcome via GitHub pull requests! All additions and edits are
reviewed before publishing to keep coordinates, trail grades, and reviews
accurate and helpful for riders.

## What You Can Contribute
- **Trail & Destination Updates:** Fix trailhead `[lat, lon]` coordinates, add
  missing route counts, or link to an official website, trail map PDF, or GPX
  file (link only — please do not copy or upload copyrighted PDFs).
- **New Destinations & Regions:** Add new trails under `src/content/trails/`
  and, if needed, standardized region entries under `src/content/regions/`.
- **Curated Ride Reviews:** Add a Markdown review under `src/content/reviews/`
  and an author profile under `src/content/authors/`.

## Before Opening a Pull Request
1. Verify `[lat, lon]` coordinates point to the main trailhead, visitor centre,
   or lift base.
2. Run `npm run build` locally to confirm Astro's Zod schemas pass with zero
   errors.
3. By contributing, you agree to license code contributions under **AGPL-3.0**
   and content/data/review contributions under **CC BY-NC-SA 4.0** (see
   [LICENSE](LICENSE)).
