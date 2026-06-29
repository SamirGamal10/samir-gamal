# Samir Gamal Portfolio — Deployment Guide

## Files
- `index.html` — the portfolio website
- `netlify/functions/get-analytics.js` — secure backend that fetches Google Analytics data
- `netlify.toml` — Netlify configuration (now passes through ?days= query param)
- `package.json` — Node dependencies for the function

## Deploy Steps

1. Go to https://app.netlify.com and sign up / log in
2. Click "Add new site" → "Deploy manually"
3. Drag and drop this ENTIRE FOLDER (not just index.html) onto the upload area
4. Wait for deployment to finish — you'll get a live URL

## Set Environment Variables (REQUIRED for Analytics to work)

After deployment:
1. Go to Site settings → Environment variables
2. Add these THREE variables:

   | Key | Value |
   |-----|-------|
   | `GA_CLIENT_EMAIL` | ga-reader@samir-portfolio-499906.iam.gserviceaccount.com |
   | `GA_PRIVATE_KEY` | (paste the full private key from your JSON file, including BEGIN/END lines) |
   | `GA_PROPERTY_ID` | 542231844 |

3. Click "Save"
4. Re-upload the folder (drag & drop again on the Deploys page) to apply the new variables

## Cloudinary (already configured ✅)

Image uploads in Admin (Hero, About, Nav, Splash, Project screenshots, Certificate photos,
Skill icons) go to Cloudinary instead of browser storage:
- Cloud name: `demoblkxu`
- Upload preset: `portfolio_unsigned`

Note: Experience and Services entries no longer have image upload fields (removed per request) —
they always display with their icon/emoji instead.

## Analytics — Google Analytics is now the single source of truth

- The dashboard (Admin → Analytics) has a date range selector: 7 / 30 / 90 / 365 days.
- "📥 Export Full History (Excel)" always fetches the full 365-day GA history live at click
  time — regardless of what range is currently selected on screen — so the export reflects
  data from day one of deployment, not just a recent window.
- The local "💾 Local Browser Stats" section below it still exists as a same-device fallback
  (useful for instant testing before GA data populates), but GA is the authoritative,
  cross-visitor source.
- GA4's own data retention setting (commonly 14 months by default) is the real ceiling on how
  far back data can go — requesting 365 days simply returns everything GA actually has up to
  that limit.

## Projects — GitHub required, Demo optional

- Each project now requires a GitHub repository URL (clicking the whole card opens it).
- The Live Demo URL field is optional — when filled in, a separate "🚀 Live Demo" link appears
  next to the GitHub link without overriding it.

## Favicon

A circular favicon generated from the hero photo is now embedded directly in the HTML
(16x16, 32x32, and 180x180 apple-touch-icon, all inlined as base64 — no extra files needed).

## Verify Everything Works

1. Open your live site
2. Go to Admin → Analytics tab → pick a range → click "🔄 Refresh" → real numbers should appear
3. Click "📥 Export Full History (Excel)" → should download a 6-sheet workbook with the full GA
   history plus local stats
4. Go to Admin → Projects → confirm GitHub URL is required, Demo URL is optional
5. Try the Contact form (WhatsApp + Email buttons)
6. Check the browser tab — should show the circular profile photo as favicon

## SEO Notes (from before)
- Structured data (JSON-LD) included for rich Google search results
- hreflang tags configured for English/Arabic
- Images below the fold use lazy loading for faster page speed
