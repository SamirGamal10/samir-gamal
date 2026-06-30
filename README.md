# Samir Gamal Portfolio — GitHub Pages Deployment Guide

This is a fully static version of the portfolio — no backend, no server functions.
Everything (images, email, the contact form) runs entirely in the browser.

## Files
- `index.html` — the entire portfolio website (single file)
- `og-image.jpg` — social media preview image
- `sitemap.xml`, `robots.txt` — SEO files

## What changed from the Netlify version
- **Removed**: the in-admin Google Analytics dashboard and the "Export Full History" button,
  since both required a server-side function (`get-analytics.js`) to securely call the Google
  Analytics API — GitHub Pages cannot run that kind of server code.
- **Replaced with**: a direct link inside Admin → Analytics that opens
  `https://analytics.google.com/` in a new tab. Your GA tracking tag is still active on every
  page load and is still collecting full, real, cross-visitor data — you just view it on
  Google's own dashboard instead of inside this admin panel.
- **Kept exactly as-is**: EmailJS (contact form), Cloudinary (image uploads), bilingual EN/AR
  content, dark/light theme, the local "Export Local Stats (Excel)" button (now local-data-only,
  same-device snapshot — useful for a quick check but not a substitute for the real GA
  dashboard).

## Deploy Steps (GitHub Pages)

1. Create a new repository on GitHub (e.g. `samir-portfolio`)
2. Upload these files to the repository root:
   - `index.html`
   - `og-image.jpg`
   - `sitemap.xml`
   - `robots.txt`
3. Go to repository **Settings → Pages**
4. Under "Build and deployment", set **Source** to **Deploy from a branch**
5. Choose branch **main** (or `master`) and folder **/ (root)**
6. Click **Save**
7. After a minute or two, your site will be live at:
   `https://YOUR-GITHUB-USERNAME.github.io/REPO-NAME/`

## Update the domain in SEO tags

Once you know your final GitHub Pages URL, find-and-replace every occurrence of
`https://samir-gamal.netlify.app` in `index.html`, `sitemap.xml`, and `robots.txt` with your
actual GitHub Pages URL, so Open Graph previews, canonical links, and the sitemap all point to
the right place.

## Cloudinary (already configured ✅)
- Cloud name: `demoblkxu`
- Upload preset: `portfolio_unsigned`

No changes needed — Cloudinary uploads happen entirely from the browser and work identically
on any hosting platform.

## EmailJS (already configured ✅)
- Service ID: `service_9y52ga9`
- Template ID: `template_k17kzws`
- Public Key: `8V7pd2OFZV_w4AhfE`

No changes needed — works identically on any static host.

## Verify Everything Works
1. Open your GitHub Pages URL
2. Test the Contact form (WhatsApp + Email buttons)
3. Go to Admin → upload a photo anywhere → should upload to Cloudinary instantly
4. Go to Admin → Analytics → click "Open Google Analytics Dashboard" → should open GA in a
   new tab with your real traffic data
5. Check the browser tab — should show the circular profile photo as favicon

## A note on custom domains
GitHub Pages supports custom domains for free (e.g. `samirgamal.com` instead of the default
`.github.io` URL) — add a `CNAME` file with your domain, or configure it in
Settings → Pages → Custom domain. If you want help with that, just ask.
