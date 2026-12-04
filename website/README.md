# myindiatrips.com without WordPress

An exact copy of the WordPress site (same pages, text, prices, layout and addresses), served by a
small Node.js server like the CRM app. No WordPress, PHP, database or plugins to update.

- `site/` the pages. Every old URL keeps its path, e.g. `/st_tour/kullu-manali-tour/`, so Google
  results and shared links keep working.
- `server.js` serves `site/` (no dependencies). `npm start`, then open http://localhost:3000.
- `test.js` smoke test: `npm test`.
- `tools/import_wp.py` rebuilds `site/` from a crawl of the live site. `tools/static.js` replaces the
  parts that needed WordPress.

## What changed compared with WordPress

- Booking, contact and newsletter forms open WhatsApp (+91 73575 75724) with the details filled in.
- The search boxes show the matching tours or activities from the full lists.
- Customer sign in / sign up is removed (it needed WordPress).
- Photos are still loaded from `/wp-content/uploads` on the hosting account, so keep that folder when
  WordPress is removed.

## Deploy on Hostinger

Same as the CRM: a Node.js website, entry file `server.js`, no build step.
