# AGENTS.md - Project Context for AI Agents

> This file documents the current `redesign-v2` static portfolio architecture, design tokens, self-hosted fonts, zero-FOUT/CLS rules, interactive modules, copy invariants, and deployment rules.

---

## Project Overview

**Name:** Om Tiwari - Personal Portfolio Website
**Live URL:** [https://omtiwari.dev](https://omtiwari.dev) *(CRITICAL: `omtiwari.dev` is the only valid canonical domain. `omtiwari.tech` is deprecated and must NEVER be used.)*
**GitHub:** [https://github.com/omtiwari17/my-portfolio](https://github.com/omtiwari17/my-portfolio)
**Hosting:** GitHub Pages with custom domain (`CNAME`: `omtiwari.dev`)
**Role:** Associate Software Engineer at Engineer Philosophy Web Services Pvt. Ltd., Indore (`Oct 2026 - Present`; previously Professional Trainee `Jul 2026 - Sep 2026`). B.Tech CSE, Medi-Caps University (`2026`).

**Philosophy:** Static vanilla HTML5, CSS3, and ES6+ JavaScript. Zero frameworks, zero build tools, zero external font or icon CDNs. Main content renders cleanly without JavaScript.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Structure | Semantic HTML5 (`<header>`, `<main>`, `<section>`, `<article>`, `<details>`, `<footer>`) |
| Styling | Vanilla CSS3 with CSS Custom Properties, Grid/Flexbox, static diagonal radial lighting, `@view-transition`, scroll-driven hairline, and single-page white A4 `@media print` |
| Interactivity | Vanilla ES6+ JS (`assets/js/main.js`) for mobile drawer, interactive 7-tech SVG project map, project search/filter, and contact form AJAX |
| Fonts | Self-hosted variable WOFF2: `Bricolage Grotesque` (`600-700`, headings) and `Hanken Grotesk` (`400-600`, body/UI) |
| Icons | Inline SVGs only (zero external icon CDNs, zero emojis) |
| Forms Backend | Cloudflare Worker (`https://contact-api.work-om-tiwari.workers.dev`) with client validation and honeypot (`_gotcha`); Formspree fallback kept commented |
| Assets | Cropped WebP screenshots (`*-clean.webp`), monochrome `OM` logo (`logo-512.png`), `og-banner.png` (`1200x630`), `favicon.ico`, `apple-touch-icon-180.png` |

---

## File Structure

```text
my-portfolio/
├── CNAME                    # Custom domain: omtiwari.dev
├── AGENTS.md                # AI agent context (this file)
├── README.md                # User-facing repo documentation
├── robots.txt               # Crawler directives + sitemap URL
├── sitemap.xml              # Canonical URL sitemap (omtiwari.dev)
├── llms.txt                 # Structured context for AI search engines
├── index.html               # Home: hero + credentials rail + 7-tech SVG map + Memora/WinPulse/FitMom panels + experience + closing CTA
├── projects.html            # 10 projects: Production work (FitMom Belly, Personal CRM), Main personal projects, More projects + search/filters + native <details> architecture notes
├── about.html               # Bio, At a glance facts card, 2x2 skill cards, principles, education, 6 verified credentials
├── resume.html              # Digital CV + single-page white A4 print stylesheet
├── contact.html             # Contact links + Cloudflare Worker AJAX form
├── 404.html                 # Branded 404 page with Home and Projects links
└── assets/
    ├── css/style.css        # Full design system, tokens, layouts, motion, and A4 print rules
    ├── js/main.js           # Map line drawing/hover preview/selection, filter/search, drawer, form AJAX
    ├── fonts/
    │   ├── bricolage-grotesque-latin.woff2
    │   └── hanken-grotesk-latin.woff2
    └── img/
        ├── logo-512.png / favicon.ico / apple-touch-icon-180.png  # Monochrome #EAF2F0 / #0B1517 OM mark
        ├── og-banner.png    # 1200x630 Open Graph / social preview matching site design
        ├── aws-badge-clean.webp
        ├── fitmombelly-clean.webp
        ├── k8s-deploy-clean.webp
        ├── memora-clean.webp
        ├── multi-agent-clean.webp
        └── winpulse-clean.webp
```

---

## Design System (`assets/css/style.css`)

### Color Palette (single dark theme)

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0B1517` | Primary deep obsidian-teal canvas |
| `--bg-alt` | `#0E1B1E` | Alternating section surface |
| `--card` | `#122023` | Card surface |
| `--raised` | `#1A2C30` | Active map node / raised surface |
| `--map-glow` | `#16363A` | Static diagonal ambient radial washes on `.hero`, `.page-head`, `.closing`, `.about-closing`, `Contact`, and `404` |
| `--text` | `#EAF2F0` | Primary text |
| `--muted` | `#9DB3B1` | Secondary text |
| `--dim` | `#7F9896` | Dimmed / metadata text |
| `--border` | `#2A4247` | Decorative dividers and card borders |
| `--border-control` | `#5E7A7D` | Input and secondary button borders |
| `--primary` / `--primary-hover` | `#F5B84B` / `#FFCB6B` | **Primary buttons only** (with `#0B1517` ink) |
| `--accent` | `#38BDF8` | Links, focus rings, active map lines, scroll hairline |
| `--live` | `#5FD6A0` | Live status dots and current role indicator |
| `--error` | `#FF8A7A` | Form error text |

Project panel colors: `--panel-memora: #2B2350`, `--panel-winpulse: #0F3D2E`, `--panel-fitmom: #4A2230`, `--panel-k8s: #12335C`, `--panel-agent: #4A3210`.

### Typography & Zero-FOUT / CLS Rules

- **Headings:** `Bricolage Grotesque` (`600-700`, `letter-spacing: -0.02em` to `-0.03em`).
- **Body / UI:** `Hanken Grotesk` (`400-600`, `1.0625rem` body, `line-height: 1.65`).
- Both WOFF2 files are **self-hosted** in `assets/fonts/` with `font-display: block` and metric-matched local fallback `@font-face` rules:
  - `Bricolage Fallback`: `size-adjust: 91.7%`, `ascent-override: 101.6%`, `descent-override: 29.7%`
  - `Hanken Fallback`: `size-adjust: 100.5%`, `ascent-override: 99.5%`, `descent-override: 29.3%`
- Keep `font-synthesis-weight: none; font-synthesis-style: none;` on `html` to prevent synthetic bolding and cold-cache headline reflow (`CLS = 0`).
- **Radii:** `--r-sm: 8px` (buttons/inputs), `--r-lg: 20px` (large panels and map card).
- **Container:** `max-width: 1200px`, `--gutter: clamp(1.25rem, 5vw, 3rem)`.

### Ambient Lighting Rule

- Keep the two-point diagonal `#16363A` radial wash **directly on `.hero`** (and lighter scoped washes on `.page-head`, `.closing`, `.about-closing`, `Contact`, and `404`). Do **not** hide it inside an opaque card wrapper.
- Keep middle project-panel sections flat `--bg` / `--bg-alt` so colored panels stay crisp.
- On `.hero`, keep the bottom-right ellipse fading to `0%` before the bottom edge so there is no horizontal seam into the next section.
- Always reset `.page-head { background: none !important; }` inside `@media print`.

### Brand Logo

- Monochrome `#EAF2F0` rounded squircle with `#0B1517` original `OM` glyph (`assets/img/logo-512.png`, `assets/img/favicon.ico`, `assets/img/apple-touch-icon-180.png`).

---

## Key Interactive & Page Features

- **Home 7-technology SVG project map (`assets/js/main.js`):** Connects `Django` (5), `Python` (8, counting Django*), `SQL / DBMS` (7), `Docker` (3), `Firebase` (2), `Kubernetes` (1), and `CrewAI` (1) across all 10 projects with zero orphan nodes. Redraws curved SVG paths on font load and resize; supports mouse hover trace preview (`.is-preview`) and responsive mobile layout (`3+2+2` buttons with matched nodes ordered to top).
- **Projects page (`projects.html`):** Real-time search + category filter tabs (`All`, `Python`, `Web`, `AI`, `DevOps`, `Cloud`) calculating visible counts from real DOM items (`Showing X of 10 projects`). Production work (`FitMom Belly`, `Personal CRM`) uses full-width panels (`panel-fitmom.panel-feature` with exact `16:10` screenshot and compact 2-column `panel-crm-wide`). Top 3 projects (`FitMom Belly`, `Memora`, `Live Cricket WinPulse`) include native `<details class="arch-notes">` expandable architecture notes (zero JS required).
- **Resume print stylesheet (`resume.html`):** White A4 single-page layout with `@page { size: A4 portrait; margin: 0; background: #FFFFFF; }` and `body { padding: 12mm 14mm !important; }` to suppress browser print date/title/URL/`1/1` headers and footers.
- **Motion:** Compositor-only enhancements gated behind `@media (prefers-reduced-motion: no-preference)`: map hover trace preview, `@view-transition { navigation: auto; }` (`180ms`), pure-CSS `2px` `#38BDF8` header scroll progress hairline, subtle arrow glide / `scale(0.98)` press feedback, and `2.8s` `.live-dot::after` pulse ring.

---

## Prohibited Patterns

Never introduce: terminal mockups, typing effects, canvas particles, floating blobs, glass blur cards, gradient text, skill percentages, animated counters, custom cursors, scroll hijacking, fade-up animations on every section, emojis as UI icons, fake screenshots, fake metrics, or Twitter/X profile links (keep `<meta name="twitter:...">` preview tags only).

---

## Copy & Domain Invariants

1. **Canonical domain:** `https://omtiwari.dev` ONLY (never `omtiwari.tech`).
2. **No em-dashes:** Never use `—` or `&mdash;` anywhere in HTML, CSS, JS, or docs. Use hyphens (`-`), colons, or commas instead.
3. **AWS naming:** Always write `AWS Academy` (never `AWS Certified`).
4. **Standardized availability line** (`index.html`, `about.html`, `contact.html`, `llms.txt`): `Open to software engineering roles, backend and cloud work, and collaborations.`
5. **Experience dates:** Associate Software Engineer `Oct 2026 - Present`; Professional Trainee `Jul 2026 - Sep 2026` (`3 months`).
6. **Keep unchanged:** Cloudflare Worker contact form endpoint/fields/`_gotcha`/Formspree fallback comment, Google Drive resume link, Generative AI Engineering badge link, `CNAME`, and GitHub Pages setup.
7. **Project count:** Always calculated from the real 10 projects on the page (never hard-coded stale counts).

---

## Branching & Deployment Policy

- **Production branch:** `main` (auto-deploys GitHub Pages to `omtiwari.dev`).
- **Integration branch:** `dev`.
- **Active redesign branch:** `redesign-v2`.
- **STRICT POLICY:** NEVER push, deploy, or merge into `main` or `dev` unless the user explicitly asks to do so.
