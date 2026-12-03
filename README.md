# Majestique Rhythm County

Open `index.html` for a local preview. The page uses plain HTML, CSS and JavaScript. To run it over HTTP, use `python -m http.server 8080` from this directory and open `http://localhost:8080`.

## Before publishing

1. Fill in PHONE, WHATSAPP, AGENT_RERA, DOMAIN and GTM_ID at the top of `js/main.js`. Optional footer profile URLs go in SOCIAL_LINKS below those settings. The WhatsApp number must contain 91 followed by the 10-digit number, with no spaces or plus sign.
2. Copy the supplied assets into the matching paths. Missing assets use labelled gradients. The page makes no requests for absent image or video files.
3. Run `node scripts/prepare.mjs` to refresh the local asset inventory and metadata after adding files or changing configuration. The included Vercel settings run the same preparation on deployment and serve the generated static `dist` directory.
4. Submit each form with a test enquiry once the destination is configured. It opens WhatsApp with a prefilled message for the visitor to review and send.

| Asset | Paths |
| --- | --- |
| Logos and hero | `assets/logo-rhythm-county.png`, `assets/logo-majestique.png`, `assets/hero.webp` |
| Share image | `assets/og.jpg` (1200 × 630) |
| Amenities | `assets/amenities/{gym,pool,theatre,games,kids,lobby,garden,podium}.webp` |
| Gallery | `assets/gallery/1.webp` through `10.webp` in page order |
| Floor plans | `assets/floorplans/{2bhk-669,2bhk-721,3bhk-892}.webp` |
| Map | `assets/location-map.webp` |
| Video | `assets/video/sample-flat.mp4` and `assets/video/poster.webp` |
| Optional icons | `assets/favicon.ico`, `assets/favicon-32.png`, `assets/apple-touch-icon.png` |

