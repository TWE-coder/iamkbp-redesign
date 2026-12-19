# Kiran Babu P (KBP) — Official Portfolio (`iamkbp.com`)

Launch-ready static website for **Kiran Babu P (KBP)** — Business Consultant, Serial Entrepreneur, TEDx Speaker, and Six Sigma Black Belt.

## Highlights
- **Zero build step / zero runtime dependencies** — pure semantic HTML5, layered modern CSS, and native ES module JavaScript (`26.6 KB` gzipped total).
- **Optimized WebP + SVG media** (`284.7 KB` total modern image transfer, down from `2.56 MB` original PNGs) with automatic JPEG/PNG fallbacks via `<picture>` and `image-set()`.
- **WCAG 2.2 AA Accessible** — Light & Dark themes (`color-scheme` + `light-dark()`), ≥ 4.8:1 contrast across both themes, keyboard skip link, native `<dialog>` modals, `:user-invalid` validation with ARIA live announcements, and verified `320px` reflow.
- **Production files included** — `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest`, `_headers` (Cloudflare Pages / Netlify), and `firebase.json` (Firebase Hosting).

## Local Preview
```sh
python3 -m http.server 8123 --bind 127.0.0.1
```
Open `http://127.0.0.1:8123/`.

## Optional: Temporary Hosting via Git (GitHub Pages)
This folder is initialized as a local Git repository. To publish a temporary review URL on GitHub Pages:
1. Create a GitHub repository and add it as `origin`:
   ```sh
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
2. In GitHub → **Settings → Pages**, set **Source** to **Deploy from a branch** (`main` / `/ (root)`).

## Optional: Connect a Live Contact Form Backend
By default, submitting the contact form validates all fields and creates instant pre-filled **WhatsApp** and **Email** links. To also POST submissions directly to an inbox (e.g., Formspree or a Cloudflare Worker), set `data-endpoint` on `#kbp-contact-form` in `index.html`:
```html
<form id="kbp-contact-form" data-endpoint="https://formspree.io/f/YOUR_ID" ...>
```
