# Majestique Rhythm County

## Run locally

Run `node tools/generate-seo.js` to refresh the static files, then run `python -m http.server 8080` from the project root. Open `http://localhost:8080`.

## Contact and domain

Set `SITE_URL`, `PHONE`, `WHATSAPP`, `AGENT_RERA` and `GTM_ID` in `userassets/js/site-config.js`. Use the Indian WhatsApp number with the country code and no punctuation. Add developer social links if supplied. Phone and WhatsApp links stay inactive until configured. The forms open WhatsApp with the message ready to send after validation. The SEO command turns the root-relative canonical into a public absolute URL and adds it to the sitemap when a domain is set.

## Missing media

Copy Majestique files to the paths below and run `node tools/generate-seo.js` again. Responsive slots accept any supplied size variant and use the matching placeholder when none is available. The video accepts either of the listed formats. Filenames describe the existing layout slots. Use the caption for the image intended for that slot.

### Logos, social preview and icons

- `/apple-touch-icon.png`
- `/assets/brand/dishan-web-wings-logo-192.webp` — Dishan Web Wings
- `/assets/brand/dishan-web-wings-logo-96.webp` — Dishan Web Wings
- `/assets/brand/favicon-32.png`
- `/assets/brand/icon-192.png`
- `/assets/brand/icon-512.png`
- `/assets/brand/majestique-landmarks-logo.webp` — Majestique Landmarks
- `/assets/brand/rhythm-county-logo.webp` — Rhythm County
- `/assets/images/rhythm-county-social-1200x630.jpg`
- `/favicon.ico`

### Hero carousel

- `/assets/hero/aerial-dusk-1200.webp` — Township aerial view
- `/assets/hero/aerial-dusk-600.webp` — Township aerial view
- `/assets/hero/aerial-dusk-900.webp` — Township aerial view
- `/assets/hero/aerial-dusk-portrait-1080.webp` — Township aerial view
- `/assets/hero/aerial-dusk-portrait-750.webp` — Township aerial view
- `/assets/hero/party-lawn-twilight-1440.webp` — Landscaped grounds
- `/assets/hero/party-lawn-twilight-600.webp` — Landscaped grounds
- `/assets/hero/party-lawn-twilight-900.webp` — Landscaped grounds
- `/assets/hero/party-lawn-twilight-portrait-1080.webp` — Landscaped grounds
- `/assets/hero/party-lawn-twilight-portrait-750.webp` — Landscaped grounds
- `/assets/hero/pool-twilight-1440.webp` — Swimming pool and township
- `/assets/hero/pool-twilight-600.webp` — Swimming pool and township
- `/assets/hero/pool-twilight-900.webp` — Swimming pool and township
- `/assets/hero/pool-twilight-portrait-1080.webp`
- `/assets/hero/pool-twilight-portrait-750.webp`

### Overview, amenities, site-visit photo and map

- `/assets/optimized/butterfly-garden-day-hires-400.webp` — Swimming Pool & Sundeck
- `/assets/optimized/butterfly-garden-day-hires-600.webp` — Swimming Pool & Sundeck
- `/assets/optimized/butterfly-garden-day-hires-900.webp` — Swimming Pool & Sundeck
- `/assets/optimized/community-hall-hires-final-400.webp` — Private Mini Theatre
- `/assets/optimized/community-hall-hires-final-600.webp` — Private Mini Theatre
- `/assets/optimized/community-hall-hires-final-900.webp` — Private Mini Theatre
- `/assets/optimized/elevation-day-hires-400.webp` — Landscaped podium and grounds
- `/assets/optimized/elevation-day-hires-600.webp` — Landscaped podium and grounds
- `/assets/optimized/elevation-day-hires-700.webp` — Landscaped podium and grounds
- `/assets/optimized/elevation-day-hires-900.webp` — Landscaped podium and grounds
- `/assets/optimized/lawn-view-day-hires-400.webp` — Grand Entrance Lobby
- `/assets/optimized/lawn-view-day-hires-600.webp` — Grand Entrance Lobby
- `/assets/optimized/lawn-view-day-hires-900.webp` — Grand Entrance Lobby
- `/assets/optimized/living-room-hires-final-400.webp` — Sample flat living room
- `/assets/optimized/living-room-hires-final-600.webp` — Sample flat living room
- `/assets/optimized/living-room-hires-final-700.webp` — Sample flat living room
- `/assets/optimized/living-room-hires-final-900.webp` — Sample flat living room
- `/assets/optimized/nature-trail-day-hires-400.webp` — Landscaped Gardens & Recreation Deck
- `/assets/optimized/nature-trail-day-hires-600.webp` — Landscaped Gardens & Recreation Deck
- `/assets/optimized/nature-trail-day-hires-900.webp` — Landscaped Gardens & Recreation Deck
- `/assets/optimized/open-air-gym-day-hires-400.webp` — Gymnasium
- `/assets/optimized/open-air-gym-day-hires-600.webp` — Gymnasium
- `/assets/optimized/open-air-gym-day-hires-900.webp` — Gymnasium
- `/assets/optimized/party-lawn-area-twilight-hires-400.webp` — Children’s Play Area
- `/assets/optimized/party-lawn-area-twilight-hires-600.webp` — Children’s Play Area
- `/assets/optimized/party-lawn-area-twilight-hires-900.webp` — Children’s Play Area
- `/assets/optimized/rhythm-county-location-map-1600.webp` — Project location map, Rhythm County location map
- `/assets/optimized/rhythm-county-location-map-600.webp` — Project location map
- `/assets/optimized/rhythm-county-location-map-900.webp` — Project location map
- `/assets/optimized/semi-aerial-total-landscape_day-400.webp` — Township and landscaped grounds
- `/assets/optimized/semi-aerial-total-landscape_day-600.webp` — Township and landscaped grounds
- `/assets/optimized/semi-aerial-total-landscape_day-700.webp` — Township and landscaped grounds
- `/assets/optimized/semi-aerial-total-landscape_day-900.webp` — Township and landscaped grounds
- `/assets/optimized/senior-citizen-area-day-hires-400.webp` — Landscaped Podium
- `/assets/optimized/senior-citizen-area-day-hires-600.webp` — Landscaped Podium
- `/assets/optimized/senior-citizen-area-day-hires-900.webp` — Landscaped Podium
- `/assets/optimized/swimming-pool-twilight-hires-400.webp` — Indoor Games Room
- `/assets/optimized/swimming-pool-twilight-hires-600.webp` — Indoor Games Room
- `/assets/optimized/swimming-pool-twilight-hires-900.webp` — Indoor Games Room

### Floor plans

- `/assets/images/floor-plans/tower-1-typical-1600.webp` — 2 BHK – 669 sq ft floor plan
- `/assets/images/floor-plans/tower-1-typical.webp` — 2 BHK – 669 sq ft floor plan
- `/assets/images/floor-plans/tower-2-typical-1600.webp` — 2 BHK – 721 sq ft floor plan
- `/assets/images/floor-plans/tower-2-typical.webp` — 2 BHK – 721 sq ft floor plan
- `/assets/images/floor-plans/tower-3-typical-1600.webp` — 3 BHK – 892 sq ft floor plan
- `/assets/images/floor-plans/tower-3-typical.webp` — 3 BHK – 892 sq ft floor plan

### Gallery

- `/assets/gallery/aerial-view-dusk-hires-400.webp` — Indoor Games Room
- `/assets/gallery/aerial-view-dusk-hires-600.webp` — Indoor Games Room
- `/assets/gallery/aerial-view-dusk-hires-700.webp` — Indoor Games Room
- `/assets/gallery/aerial-view-dusk-hires-900.webp` — Indoor Games Room
- `/assets/gallery/butterfly-garden-day-hires-400.webp` — Grand Entrance Lobby
- `/assets/gallery/butterfly-garden-day-hires-600.webp` — Grand Entrance Lobby
- `/assets/gallery/butterfly-garden-day-hires-700.webp` — Grand Entrance Lobby
- `/assets/gallery/butterfly-garden-day-hires-900.webp` — Grand Entrance Lobby
- `/assets/gallery/community-hall-hires-final-400.webp` — Mini Theatre
- `/assets/gallery/community-hall-hires-final-600.webp` — Mini Theatre
- `/assets/gallery/community-hall-hires-final-700.webp` — Mini Theatre
- `/assets/gallery/community-hall-hires-final-900.webp` — Mini Theatre
- `/assets/gallery/elevation-day-hires-400.webp` — Gymnasium
- `/assets/gallery/elevation-day-hires-600.webp` — Gymnasium
- `/assets/gallery/elevation-day-hires-700.webp` — Gymnasium
- `/assets/gallery/elevation-day-hires-900.webp` — Gymnasium
- `/assets/gallery/lawn-view-day-hires-400.webp` — Landscaped Gardens
- `/assets/gallery/lawn-view-day-hires-600.webp` — Landscaped Gardens
- `/assets/gallery/lawn-view-day-hires-700.webp` — Landscaped Gardens
- `/assets/gallery/lawn-view-day-hires-900.webp` — Landscaped Gardens
- `/assets/gallery/living-room-hires-final-400.webp` — Children’s Play Area
- `/assets/gallery/living-room-hires-final-600.webp` — Children’s Play Area
- `/assets/gallery/living-room-hires-final-700.webp` — Children’s Play Area
- `/assets/gallery/living-room-hires-final-900.webp` — Children’s Play Area
- `/assets/gallery/nature-trail-day-hires-400.webp` — Podium & Grounds
- `/assets/gallery/nature-trail-day-hires-600.webp` — Podium & Grounds
- `/assets/gallery/nature-trail-day-hires-700.webp` — Podium & Grounds
- `/assets/gallery/nature-trail-day-hires-900.webp` — Podium & Grounds
- `/assets/gallery/open-air-gym-day-hires-400.webp` — Swimming Pool
- `/assets/gallery/open-air-gym-day-hires-600.webp` — Swimming Pool
- `/assets/gallery/open-air-gym-day-hires-700.webp` — Swimming Pool
- `/assets/gallery/open-air-gym-day-hires-900.webp` — Swimming Pool
- `/assets/gallery/party-lawn-area-twilight-hires-400.webp` — Site Progress
- `/assets/gallery/party-lawn-area-twilight-hires-600.webp` — Site Progress
- `/assets/gallery/party-lawn-area-twilight-hires-700.webp` — Site Progress
- `/assets/gallery/party-lawn-area-twilight-hires-900.webp` — Site Progress
- `/assets/gallery/swimming-pool-twilight-hires-400.webp` — Township View
- `/assets/gallery/swimming-pool-twilight-hires-600.webp` — Township View
- `/assets/gallery/swimming-pool-twilight-hires-700.webp` — Township View
- `/assets/gallery/swimming-pool-twilight-hires-900.webp` — Township View

### Sample-flat video

- `/assets/video/poster.webp`
- `/assets/video/reel.mp4`
- `/assets/video/reel.webm`

The previous version is backed up locally in `_old-version/`.
