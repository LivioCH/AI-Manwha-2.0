# Manhwa AI — 4-panel comic generator

Turn a product description into a 2×2 marketing comic with speech balloons.
UI in English, 繁體中文 and Bahasa Indonesia.

**Flow:** web form → n8n workflow → Gemini writes the 4-panel script and dialogue → Cloudflare Workers AI (FLUX.1-schnell) draws the panels → Supabase stores the images and result → the result page overlays dialogue balloons and exports a 2×2 PNG.

## What's in this repo
- `index.html`, `form.html`, `generating.html`, `result.html`, `gallery.html`: the web front end (plain HTML/CSS/JS, no build step)
- `i18n.js`: translations; `app.css`: design system
- `supabase/`: database schema and row-level-security policies
- `assets/`: sample comics used on the landing page

## Notes
- The n8n workflows (with their credentials and API keys) are intentionally not included.
- Generation runs through a self-hosted n8n instance, so the deployed site cannot create new comics for outside visitors. The gallery shows comics that were already generated.
- `config.js` contains only the public Supabase URL and publishable key; access is restricted by row-level security.
- `my.html`, `auth.html`, `dashboard.*` are an earlier demo of member login (browser-local storage only).
