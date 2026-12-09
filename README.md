# whereonearth.fashion

Production static site for the **Atacama Fast-Fashion Textile Waste Observatory**, styled with the `earth-genome` theme.

## Structure
- `index.html` — Landing page, Project Background, Historical Maps (GEE App 1 + 0.6m slider), Future Scope, Contact, and Report a Dump Site (`#report`).
- `styles.css` — Earth Genome dark theme (`#111513` / `#c4f82a`).
- `config.js` — Central configuration for GEE App URLs, KoboToolbox form URL, and optional contact form endpoint.
- `app.js` — Hash routing (`#report`), GEE/Kobo embed wiring, 0.6m split-panel slider, and contact form handler.
- `assets/` — Web-optimized Atacama satellite imagery.
- `CNAME` — Custom domain (`whereonearth.fashion`) for GitHub Pages.

## Wired Services
- **GEE App 1 (2017–2026 Split-View):** `https://textile-dump-detection.projects.earthengine.app/view/acatamatextilesplitview17to26`
- **KoboToolbox Form (Online-Only Enketo):** `https://ee.kobotoolbox.org/dr1NwdWK` (supports `?d[Map_click]=<lat>%20<lon>`)

## Pending Configuration in `config.js`
1. **GEE App 2 (`APP2_SUBMIT_DUMP_URL`):**
   Publish `Oct-updated/gee_apps/app2_submit_dump.js` from the GEE Code Editor, then paste the `.earthengine.app` URL into `APP2_SUBMIT_DUMP_URL` in `config.js`. Once set, the **2026 Potential Dumps Map (GEE)** tab becomes the default on `#report`.
2. **Contact Form (`CONTACT_FORM_ENDPOINT` or `CONTACT_EMAIL`):**
   Set a Formspree/Web3Forms endpoint or email address in `config.js` to route contact form submissions.

## Deploy to `yitingkchen/whereonearth`
```powershell
cd C:\Users\kay\Geospatial\GEE-Textile_Scans\whereonearth_website
git init -b main
git remote add origin https://github.com/yitingkchen/whereonearth.git
git add .
git commit -m "feat: initial whereonearth.fashion site wired to GEE App 1 & KoboToolbox"
git push -u origin main
```
