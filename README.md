# Bisma Adhiaksa Portfolio

A printed-dossier developer portfolio built with **Laravel 12** and **Filament 4**. The public site is a single-page Blade view; case files and activities are managed in a private Filament studio at `/studio`.

**Live site:** <https://bisminee.github.io/portofolio/>, a free static snapshot deployed via GitHub Pages. The Filament studio runs locally; see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

The content is based on the public GitHub profile [github.com/Bisminee](https://github.com/Bisminee) and its repositories, reviewed in October 2026. Team projects are labelled as team projects, coursework as coursework, and no metrics or testimonials are invented.

The interface includes a persistent **EN / ID** switcher (localStorage), an evidence lens on case artwork and the portrait, a static calligraphic hero signature, a compact case-file index with per-project clue questions and an opened-file counter, reduced-motion support, an activities and involvement section, and a rail timeline. Motion follows a Premium editorial direction with paper physicality, using local anime.js timelines for dossier moments and CSS tokens for interaction states. Indonesian copy is centralized in `config/translations.php`; activity prose is bilingual in the database.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Laravel 12 (PHP 8.2+) |
| Admin | Filament 4 at `/studio` |
| Templating | Blade components and partials |
| Styling | Hand-written CSS in `public/css/portfolio.css` |
| Behaviour | Vanilla JavaScript plus local anime.js 5.1.0 for navigation, language switch, and dossier motion |
| Database | SQLite locally; the public site is a static export with no runtime database |
| Assets | Local WOFF2 fonts, original dossier SVG illustrations generated with SVG.js and Rough.js, local anime.js bundle, no external CDN |
| Build | No Node/npm step required |

## Local development

Requirements: PHP 8.2+ with `pdo_sqlite`, Composer 2.

```bash
composer install
cp .env.example .env          # Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate
touch database/database.sqlite # Windows: New-Item database/database.sqlite
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Open <http://127.0.0.1:8000>.

### Studio account

Add these to `.env` before seeding, then run `php artisan migrate:fresh --seed`:

```dotenv
ADMIN_NAME="Bisma"
ADMIN_EMAIL=you@example.test
ADMIN_PASSWORD=a-long-local-password
```

Sign in at <http://127.0.0.1:8000/studio>. Credentials are never committed; the seeder skips account creation when `ADMIN_EMAIL` or `ADMIN_PASSWORD` is missing.

## Editing content

### Case files

Studio → **Portfolio → Case files**. Each record supports:

- Case number, title, subtitle, ownership, year, featured/published flags, order.
- Summary, problem, solution, evidence note.
- Repeater lists for implementation notes, decisions, challenges, and results.
- Technology tags, repository URL, optional demo link and note.
- Artwork path and alt text.

Published records appear immediately on the home page. The `ProjectSeeder` is idempotent: it only runs when the table is empty, so studio edits are not overwritten on redeploy.

### Activities & Involvement

Studio → **Portfolio → Activities**. The six published activities support:

- Name, type, organization, role in English and Indonesian.
- Start/end dates, ongoing status, and generated period labels.
- Description and up to three highlights in both languages.
- Technologies/keywords, participation type, priority, publication state, and permission state.
- Main image plus optional gallery images.
- Evidence URL.
- Related activity slug, used for the Robosarema ↔ ROBOTIC UNLIMITED 2026 link.

The public section replaces the previous empty “Beyond Code” panel. The legacy `beyond_skills` table/resource remains in the database but is hidden from the studio navigation and no longer rendered publicly. Only activities marked **approved by owner** and **published** appear.

Images uploaded through the studio are stored in `public/images/activities/` and copied into the static export. See [docs/organization-research.md](docs/organization-research.md) for source mapping, verification status, and the documentation that was deliberately excluded for privacy or image-rights reasons.

### Profile, skills, timeline

Static copy lives in `config/site.php`. Update the profile name, email, location, skill groups, and journey entries there. An email is deliberately `null`; add one only when it is confirmed.

## Tests and quality checks

```bash
php artisan test                  # 14 tests, 165 assertions
vendor/bin/pint --test            # code style
composer audit                    # dependency advisories
php artisan optimize              # production caches
php artisan optimize:clear
```

Feature tests cover the public page, seeded projects, featured project layout, intrinsic image dimensions, absent em dashes, the activities section and order, activity dates/ongoing status, permission filtering, bilingual content, unpublished projects and activities, the 404 page, the static export (including activity images and translation data), studio authentication, and studio access.

Static checks and browser checks performed during the build are listed in [docs/QA-REPORT.md](docs/QA-REPORT.md).

## Project structure

```text
app/
  Filament/Resources/          Project, Activity, and legacy Beyond Skill resources
  Http/Controllers/HomeController.php
  Models/Project.php, Activity.php, BeyondSkill.php
config/site.php                Profile, skills, journey, section copy
config/translations.php        Centralized EN/ID interface + case-file prose
database/seeders/              Verified case files, activities, admin account
resources/views/
  home.blade.php               Page composition
  partials/                    Hero, about, projects, skills, activities, journey, contact, footer
  components/                  site-icon, section-head, legacy beyond-code
  errors/404.blade.php
public/
  css/portfolio.css            Art direction and responsive layout
  js/site.js                   Mobile navigation + active section state + i18n + progress hooks
  js/motion.js                 Anime.js dossier choreography and reduced-motion fallback
  js/vendor/                   Local anime.js 5.1.0 bundle and MIT license
  images/                      Original illustrations, activity photos, OG image, favicon
  images/activities/           Optimised activity documentation (WebP)
  fonts/                       Self-hosted WOFF2 files
DESIGN.md                      Checked-in visual direction and accepted decisions
site/                          Committed static export for GitHub Pages
docs/                          Audit, organization research, assets, deployment, QA report
tools/thumbnail-studio/        Optional SVG.js + Rough.js generator for dossier thumbnails and OG cover
Dockerfile                     Optional self-hosted/paid Docker deployment
```

## Content provenance

- **Name:** “Bisma Adhiaksa” appears in the public notebook filename `TG1_244107020216_BISMA ADHIAKSA.ipynb`. The GitHub profile itself has no display name.
- **Location:** Indonesia, as requested by the portfolio owner.
- **Email / socials:** none published; only the GitHub profile is linked.
- **Education / employment:** omitted because it is not confirmed in the public profile.
- **Project claims:** each case file cites what repository files, routes, migrations, commits, or releases actually show.

## Deployment

Primary target: **GitHub Pages**, served as a free static snapshot. Laravel and Filament run locally; the public HTML is generated with:

```bash
php artisan portfolio:export --base-url=https://bisminee.github.io/portofolio/
git add site
git commit -m "Publish static portfolio"
git push
```

The Pages workflow deploys `site/`. The online site has no PHP server and no live studio; edit locally, export, and push. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the one-time Pages setup, the exact update loop, alternatives (Netlify, Cloudflare Pages, Vercel), and troubleshooting.

Render no longer offers a free web-service tier, so it is not the chosen host. The Dockerfile remains available for optional self-hosting or a paid Docker host.

GitHub Pages cannot run Laravel or Filament directly. The static export is the free compromise; the studio stays local.

## Licence and assets

The code was produced for this portfolio. Illustrations in `public/images/` are original SVGs created for this project; no comic-book characters, trademarked logos, or scanned pages are included. Font files are self-hosted Google Fonts (SIL Open Font License). See [docs/ASSETS.md](docs/ASSETS.md) for the replacement checklist and licensing notes.
