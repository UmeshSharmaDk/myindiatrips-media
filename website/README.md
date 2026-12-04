# myindiatrips.com (new site)

Static website for My India Trips, replacing the WordPress site. No framework, no database, no plugins:
plain HTML/CSS/JS generated from the same `tours.json` that drives the banners, reels and itineraries.

## Build

```
node build.js            # production build -> dist/ (pretty URLs like /tours/manali-4n/)
PREVIEW=1 node build.js  # same, but links end in index.html so it opens from a folder or file://
```

Needs Node 18+ and ImageMagick (`convert`) for resizing photos. Photos are read from
`PHOTOS_DIR` (default: the project's `agent/assets` folder).

## Change content

- Prices, inclusions, places, Christmas/New Year surcharge: `data/tours.json`
- Day-by-day itineraries: `data/templates.json`
- FAQ, activities, about text, policies: the arrays and page functions in `build.js`
- Colours and fonts: `src/style.css`

## What it has

- Home, Tour packages, 3 tour pages, About, FAQ, Contact, Booking/cancellation/privacy
- Enquiry form that opens WhatsApp with name, phone, tour, date, people and pickup filled in
- Floating WhatsApp and call buttons on every page, correct number +91 73575 75724
- Google Tag Manager (same container as the old site), SEO meta, Open Graph, schema.org data, sitemap.xml

## Deploy (Hostinger or any static host)

Upload the contents of `dist/` to `public_html/`. Keep a backup of the WordPress site first and
add redirects from the old `/st_tour/...` URLs before switching the domain.
