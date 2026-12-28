# අන්දරවැව ධර්මදූත ආශ්‍රමය — Website

A responsive Sinhala Buddhist-themed website built with HTML5, CSS3, and JavaScript.

## Files
- `index.html` — main page
- `css/styles.css` — layout, theme, responsive rules, animations
- `js/data.js` — editable events, videos, gallery, contact placeholders, hero video config
- `js/main.js` — navigation, hero media, rendering, lightbox, accessibility helpers
- `assets/logo.png` — original uploaded Ashram logo used in header, hero, and footer
- `assets/hero-fallback.svg` — fallback hero background if video cannot load
- `assets/gallery/` — add original Ashram photos here

## Run locally
Because the site uses Google Drive embeds, open it through a local/static server rather than double-clicking the file when possible:

```bash
cd andarawawa-dharmadutha-ashramaya
python3 -m http.server 8080
```

Then visit: `http://localhost:8080`

## Important: Google Drive video background
Google Drive `/preview` embeds are convenient for galleries, but they are **not reliable for seamless HTML5 autoplay + loop** as a full-screen hero background. For guaranteed autoplay/loop:

1. Export/download Google Drive Video 6 as MP4.
2. Host the MP4 on a direct HTTPS MP4/CDN URL.
3. Set that URL in `js/data.js`:

```js
heroVideoDirectUrl: "https://your-cdn.example.com/video-6.mp4"
```

If `heroVideoDirectUrl` is empty, the site uses the Google Drive preview embed fallback and/or `assets/hero-fallback.svg`.

## Edit content
- Events: `js/data.js` → `events` array. Leave empty until real dates are approved.
- Videos: `js/data.js` → `videos` array. Keep the original six Google Drive IDs/order.
- Gallery photos: add images to `assets/gallery/` and update `js/data.js` → `gallery`.
- Contact/social/map: `js/data.js` → `contact` or edit placeholders in `index.html`.

## Logo
The original logo is used without redesign in:
- header top-left
- homepage hero
- footer

Keep `assets/logo.png` unchanged to preserve proportions.
