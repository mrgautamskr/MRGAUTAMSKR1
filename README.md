# MRGAUTAMSKR — Portfolio & Résumé

Personal portfolio and CV website for **Gautam Sarkar** — web developer & creative coder from India.

Static site: plain HTML, CSS and vanilla JavaScript. No frameworks, no build step, no backend, no API keys.

## Run locally

Requires Node.js 18+.

```bash
cd MRGAUTAMSKR
npm start
```

Open **http://localhost:4321**. Use a different port with `PORT=5000 npm start` (PowerShell: `$env:PORT=5000; npm start`).

You can also open `index.html` directly, though the tiny local server is recommended so fonts, PDFs and clipboard work consistently.

## What's inside

- **Hero** — animated Canvas 2D particle garden, layered portrait collage, live rotating stamp.
- **About** — introduction, at-a-glance card, animated counters.
- **Selected work** — Walora, Caption Studio, Love-Words and New Year, each with a full case-study dialog.
- **Toolkit** — frontend, backend, AI/automation and creative-code stack.
- **Playground** — a tiny clickable flower garden drawn entirely with Canvas 2D maths.
- **Contact** — copy-email, social links and a mailto composer form (no data stored anywhere).
- **Résumé** — printable `resume.html` plus a ready-to-share PDF at `assets/docs/Gautam-Sarkar-Resume.pdf`.
- **Themes** — dark and light mode, remembered in `localStorage`.
- **Motion & a11y** — skip link, focus states, reduced-motion support, responsive from 320px up.

## Files

```
MRGAUTAMSKR/
├── index.html              main single-page portfolio
├── styles.css              all styles, themes and responsive rules
├── script.js               theme, hero canvas, garden, dialog, form
├── resume.html             print-ready A4 résumé
├── server.mjs              zero-dependency local static server
├── package.json            npm start script
├── robots.txt
├── site.webmanifest
└── assets/
    ├── docs/Gautam-Sarkar-Resume.pdf
    ├── fonts/              local woff2 fonts (no Google Fonts requests)
    ├── img/avatar.jpg
    ├── shots/              real project screenshots
    ├── favicon.svg
    └── og-cover.jpg        social share image
```

## Editing content

- **Page copy, projects and links** live in `index.html`.
- **Case-study details** (modal content) live in the `CASE_STUDIES` object in `script.js`.
- **Colours, spacing and typography** are CSS custom properties at the top of `styles.css`.
- **Résumé** content lives in `resume.html`.

### Updating the PDF résumé

1. Edit `resume.html` and check it in the browser (it is A4-sized).
2. Press the **Print** button, or open `resume.html`, then choose **Save as PDF** with:
   - Paper size: A4
   - Margins: None
   - Background graphics: enabled
3. Save over `assets/docs/Gautam-Sarkar-Resume.pdf`.

The included PDF was generated from `resume.html` with headless Chrome at A4.

## Deploying

This is a static site, so any static host works — upload the folder as-is:

- **Vercel / Netlify / Cloudflare Pages** — no build command, output directory is the project root.
- **GitHub Pages** — push the folder to a repository and enable Pages from the branch root.

After deploying, update the `og:image` and `twitter:image` URLs in `index.html` to absolute URLs on your domain for best social previews.

## Notes

- All project facts, links and screenshots come from the public projects (Walora, Caption Studio, Love-Words, New Year) and the public GitHub profile.
- Education and formal work experience were intentionally not invented. Add them to `resume.html` (and regenerate the PDF) when you want to include them.
- Caption Studio is a local-first project with no public URL, so it links to a walkthrough request instead of a live site.
