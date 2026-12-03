# Majestique Rhythm County

## Run locally

Run `node tools/generate-seo.js` to refresh the static files, then run `python -m http.server 8080` from the project root. Open `http://localhost:8080`.

## Contact and domain

Set `SITE_URL`, `PHONE_DISPLAY`, `PHONE_TEL`, `WHATSAPP`, `AGENT_RERA` and `GTM_ID` in `userassets/js/site-config.js`. Use the Indian WhatsApp number with the country code and no punctuation. Add developer social links if supplied. The forms open WhatsApp with the message ready to send after validation. The SEO command updates the canonical URL and sitemap when a domain is set.

## Official media

The original filenames are preserved in `assets/source/`. The site serves the optimized copies in `assets/hero/`, `assets/optimized/`, `assets/gallery/` and `assets/images/`, along with PNGs in `assets/brand/` and `assets/rera/`. Raw originals are excluded from deployment.

| Slot | Official original |
| --- | --- |
| Project and developer logos | `project-logo.png`, `builder-logo.png` |
| Hero carousel | `render-2.jpg`, `render-3.jpg`, and the official desktop and mobile campaign banners |
| Overview and landscape feature | `render-2.jpg`, `render-3.jpg` |
| Gymnasium | `gym.jpeg` (card), `construction-3.jpg` (gallery) |
| Swimming pool | `Rhythm actul swimmimg pool.png` (card), `swimming_pool.jpeg` (gallery) |
| Mini theatre | `construction-4.jpg` |
| Indoor games | `construction-1.jpg` (card), `construction-2.jpg` (gallery) |
| Children’s play area | `site-photo.jpg` |
| Entrance exterior | `render-5.jpg` |
| Landscaped gardens and podium | `render-3.jpg` |
| Township gallery view | `render-1.jpg` |
| RERA QR codes | `rera-phase3-qr.png`, `Majestique_Rhythm_County_Phase_IV_P52100054338.png`, `Majestique_Rhythm_County_Phase_V_PR1260002501002.png` |
| Social preview | `hero-banner-desktop-2560x1270.webp` |

## Media still needed

Place supplied media at these paths and run `node tools/generate-seo.js` again. For each responsive slot, supplying the main file is enough.

| Slot | Path |
| --- | --- |
| 2 BHK floor plan, 669 sq ft | `assets/images/floor-plans/tower-1-typical.webp` |
| 2 BHK floor plan, 721 sq ft | `assets/images/floor-plans/tower-2-typical.webp` |
| 3 BHK floor plan, 892 sq ft | `assets/images/floor-plans/tower-3-typical.webp` |
| Location map image | `assets/optimized/rhythm-county-location-map-900.webp` |
| Sample-flat living room | `assets/optimized/living-room-hires-final-900.webp` |
| Sample-flat video and poster | `assets/video/reel.mp4` or `assets/video/reel.webm`, and `assets/video/poster.webp` |

The floor-plan, map, and sample-flat photo slots show enquiry cards until their images are supplied. The gallery displays real photos and architectural renders. To add a site-progress photo later, add a gallery tile with a verified photo and caption. The footer credit is text.

## Remaining placeholder assets

All filenames below are in `assets/placeholders/`. The current public page shows none of these graphics. The video poster is configured in a hidden section while the video is missing.

| Purpose | SVG files | Current use |
| --- | --- | --- |
| Amenities | `amenity-1.svg`, `amenity-2.svg`, `amenity-3.svg`, `amenity-4.svg`, `amenity-5.svg`, `amenity-6.svg`, `amenity-7.svg`, `amenity-8.svg` | Fallbacks for amenity photos |
| Existing gallery views | `gallery-1.svg`, `gallery-2.svg`, `gallery-3.svg`, `gallery-4.svg`, `gallery-5.svg`, `gallery-6.svg`, `gallery-7.svg`, `gallery-8.svg`, `gallery-9.svg` | Dormant after gallery photos were verified |
| Site progress | `gallery-10.svg` | Dormant after the placeholder tile was removed |
| Hero | `hero-1.svg`, `hero-1-portrait.svg`, `hero-2.svg`, `hero-2-portrait.svg`, `hero-3.svg`, `hero-3-portrait.svg` | Fallback files and unused portrait variants |
| Branding | `logo-project.svg`, `logo-project-404.svg`, `logo-developer.svg`, `logo-credit.svg` | Logo fallbacks and dormant credit graphic |
| Overview and feature | `overview.svg`, `feature.svg` | Fallbacks for supplied photos |
| Floor plans | `plan-1.svg`, `plan-2.svg`, `plan-3.svg` | Dormant while the enquiry cards are shown |
| Map and site visit | `map.svg`, `visit.svg` | Dormant while the enquiry cards are shown |
| Video | `video.svg` | Poster fallback in the hidden video section |

The previous site is backed up locally in `_old-version/`.
