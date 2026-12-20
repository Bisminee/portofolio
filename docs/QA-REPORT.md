# QA report: what was actually run

Date: 5 November 2026
Environment: Windows, PHP 8.3.30, Composer 2.9.5, Laravel 12.70.2, Filament 4.16.0, SQLite.

## Automated checks

### PHPUnit

Command: `php artisan test`

Result: **12 passed, 83 assertions**, 0 failures.

Coverage of:

- Home page returns 200 and shows the name, title, all major sections, and six activities.
- All five seeded case files are published and their repository URLs appear.
- The activities section renders six records in the required priority order.
- Robosarema is typed as **Community**; Manager Off Air and Creative Media are separate PL FM records.
- PL FM, Polinema Mengajar, and Robosarema use high-resolution official logos as card thumbnails; activity cards display no image-label overlay.
- Activity images use `object-fit: contain`, so logos, posters, and photos are no longer cropped or stretched.
- Robosarema starts December 2024 and remains ongoing; the competition date is 18 September 2026; Polinema Mengajar keeps its supplied period.
- Pending and unpublished activities are hidden.
- The Sera-Z case shows **In progress** and no longer contains the stale "not started" claim.
- Unpublished projects are hidden.
- Custom 404 page returns 404 and shows the intended copy.
- Static export writes `index.html`, `404.html`, activity images, assets, and the correct canonical URL.
- `/studio` redirects unauthenticated visitors to the login page.
- A seeded admin can open the Filament dashboard.

### Static deployment

Command:

```bash
php artisan portfolio:export --base-url=https://bisminee.github.io/portofolio/
```

Then pushed to `main`; the Pages workflow completed successfully.

Live verification:

- `https://bisminee.github.io/portofolio/`: **200**, correct title, CSS and fonts applied.
- `https://bisminee.github.io/portofolio/css/portfolio.css?v=1.12.0`: **200**, `text/css`.
- `https://bisminee.github.io/portofolio/js/site.js?v=1.12.0`: **200**.
- `https://bisminee.github.io/portofolio/images/activities/robosarema-arena.webp`: **200**, `image/webp`.
- `https://bisminee.github.io/portofolio/images/activities/keju-artisan-cheese-pull.webp`: **200**, `image/webp`.
- `https://bisminee.github.io/portofolio/does-not-exist`: **404** with the custom page.
- Canonical URL: `https://bisminee.github.io/portofolio/`.
- Live axe audit: **0 violations** in EN and ID.
- Live Chrome test: **0 console errors**, **0 failed requests**, no horizontal overflow at 1440 px or 390 px.
- Mobile “Activities” anchor lands at **83 px** with the menu closed.
- Six activity cards render in the required order; all six photos load; the Robosarema and competition cards cross-link.
- Live ID content includes `Kegiatan & Keterlibatan`, `Aktivitas`, and `Desember 2024 – Sekarang`.

### Code style

Command: `vendor/bin/pint --test`

Result: **passed** (`{"tool":"pint","result":"passed"}`) after one formatting pass.

### Dependency audit

Command: `composer audit`

Result: **No security vulnerability advisories found** after upgrading Filament from 4.0.0 to 4.16.0. The earlier 4.0.0 install had 12 advisories across 4 packages, including two high-severity MFA issues. Because this site does not enable Filament MFA, the practical exposure was limited, but the dependency was upgraded anyway.

### Production caches

Commands:

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize
```

Result: all caches built without errors (views compiled in ~17 s), then cleared with `php artisan optimize:clear` for local development.

## Browser checks

Tooling: headless Chrome (Puppeteer) at 1440×1000, 820×1100, and 390×844 (2× DPR).

| Check | Result |
| --- | --- |
| Console errors | 0 |
| Page errors | 0 |
| Failed network requests | 0 |
| Horizontal overflow at 1440 px | None (scrollWidth 1440) |
| Horizontal overflow at 1024 px | None |
| Horizontal overflow at 820 px | None (scrollWidth 820) |
| Horizontal overflow at 390 px | None (scrollWidth 390) |
| Horizontal overflow at 320 px | None |
| All in-page anchors resolve | 6/6 |
| Desktop anchor lands below sticky nav | Section top 80 px (activities) |
| Mobile menu opens, locks scroll, updates `aria-expanded` | Pass |
| Mobile menu closes on link, unlocks scroll | Pass |
| Mobile anchor lands below header | Section top 83 px |
| External links (GitHub + release APK) | 8/8 returned HTTP 200 |
| Images loaded | 12/12 after scrolling each section (6 projects + 6 activities) |
| Activities rendered | 6/6 in the specified order |
| Activity photos and alts | Loaded; English and Indonesian alts verified; `object-fit: contain` prevents cropping |
| PL FM / Polinema / Robosarema marks | Official high-resolution logos; no overlay label text |
| Activity evidence links | 6/6 point to the shared Drive documentation folder |
| Activity periods | Robosarema Dec 2024 – Present; competition 18 Sep 2026; Polinema Dec 2025 – Nov 2026 |
| Featured activity artwork | Stays aligned when details open; no mobile overlap |
| Case-file index | All five closed project cards use equal 400 px rows; only the opened file expands |
| Editorial layout | Hero fills the first screen; About, Practice, and Timeline use the paper ground; Projects, Outside, and Contact use ink |
| Parts grid | Hero, section heads, About, Work, Practice, Outside, Timeline, and Contact share one 12-column grid with a 7/5 split, 3/9 project rows, 6/6 featured activity, and 2/10 timeline |
| Case clues and progress | Each project has an opening question; the counter and progress bar update from 0/5 to 5/5 as files are opened |
| Detective loupe | Fine-pointer cursor is a gold magnifier; hovering case artwork opens a 144 px evidence lens with an `Exhibit` label |
| Motion | Hero name stays static; the calligraphic signature is static; section heads stay at rest |

### Filament studio smoke test

Logged in as the local seeded account and checked:

- `/studio` dashboard: 200, no console errors.
- `/studio/projects`: 5 rows, team/coursework badges, featured/live indicators.
- `/studio/projects/1/edit`: all sections rendered; existing repeater items hydrated correctly.
- `/studio/activities`: 6 rows, priority order, periods, approval and live status.
- `/studio/activities/1/edit`: identity, bilingual content, images, evidence, and related activity fields render; existing values hydrate correctly.
- Saving an activity preserves `image_path` as a string and `gallery` as an array (verified against SQLite).

The legacy `beyond_skills` resource is hidden from studio navigation; its public section was replaced by Activities & Involvement.

### Accessibility

Tool: axe-core 4.x, WCAG 2.0/2.1 A and AA rule set, run on the full desktop page.

Result: **0 violations** after fixing two findings:

1. `aria-label` on the decorative ticker container (`aria-prohibited-attr`), replaced with `aria-hidden="true"`.
2. Accessible-name mismatch on the brand link (`label-content-name-mismatch`), removed the redundant `aria-label`.

Additional manual checks:

- Skip-to-content link present and focusable.
- Semantic landmarks: `header`, `nav`, `main`, `section` with accessible names, `footer`.
- One `h1`; section `h2`s in order; project `h3`s.
- Project thumbnails are original illustrations; four project captures appear inside the expanded project details, like the activity galleries. Activity photos use genuine documentation and bilingual alt text.
- Keyboard: menu toggle, links, and native `<details>` case files operable; Escape closes the mobile menu.
- `prefers-reduced-motion` disables the hero entrance, loupe, and ticker, and forces non-animated anchor scrolling. With JavaScript disabled, all content remains visible.
- Focus-visible outline uses antique gold with a 3 px offset.
- Text contrast uses bone `#F0E6D2` on obsidian/charcoal and gold `#B99A63` for secondary labels; red is not used for small body text on dark backgrounds.

## Responsive review

Screenshots were captured and inspected at:

- Desktop 1440 px: hero, about, projects, skills, activities, journey, contact, an opened case file.
- Tablet 1024 px and 820 px: navigation fit, activities, timeline.
- Mobile 390 px and 320 px: hero, open navigation, language switch, activities, contact, full page.

Fixes made during review:

- Featured case artwork no longer stretches when the case file is expanded; it stays a 4:3 plate and becomes sticky on desktop.
- Mobile anchor navigation now unlocks body scroll before scrolling, landing the section below the header (84 px).
- Mobile navigation now occupies the full viewport below the header.
- Timeline dates now sit on a single centre axis; measured delta 0 px at every width.
- About drop-cap changed to a legible “M” instead of a red “I” bar.

## UI refinement pass, 4 November 2026

A second polish pass was applied to the existing Laravel/Blade build.

### Hero name shadow

- Applied the same two-layer shadow to both `.hero-line` elements.
- Computed desktop value: `rgb(159, 37, 45) 5px 5px 0px, rgba(0, 0, 0, 0.65) 10px 10px 0px`.
- Computed mobile value: `rgb(159, 37, 45) 3px 3px 0px, rgba(0, 0, 0, 0.65) 6px 6px 0px`.
- Both lines returned identical computed shadows; typography and line-height unchanged.

### Hero halftone

- Moved the pattern to the hero's upper-left origin.
- Bone-tone dots at `7px` spacing, with a radial mask that fades from opaque at the top-left through 54% to transparent at 78%.
- Pattern sits behind the hero content (`z-index` unchanged) and does not capture pointer events.
- Verified computed mask and screenshots at desktop/mobile; no text obstruction.

### EN / ID language switch

- Added a compact segmented switch to the navigation, plus a full-width variant inside the mobile menu.
- Centralized all Indonesian copy in `config/translations.php`; components use `data-i18n` keys instead of inline conditionals.
- Project prose uses `data-project-text` / `data-project-field`; timeline uses `data-journey-field`.
- Switching updates navigation, headings, hero, case files, details, skills, activities, timeline, contact, footer, 404, metadata, image alt text, and ARIA labels.
- Preference stored as `portfolio-language` in localStorage; restored on reload.
- The Indonesian page title is `Bisma Adhiaksa | Pengembang Mobile & Web`.
- No overflow at **1440, 1024, 820, 768, 390, or 320 px**.
- Persistence verified: ID survived reload; switching EN restored the original English prose.
- 404 metadata and copy switch correctly.
- axe-core: **0 violations** in both EN and ID.
- Indonesian copy was revised contextually, not word-for-word; project names, technology identifiers, and URLs remain untouched. The Sera-Z team size was corrected to **five people** in both languages.

### Timeline alignment

- Rebuilt the date rail with one CSS variable: `--rail` is `160px` desktop, `132px` tablet, `96px` mobile.
- The vertical line is placed at `calc(var(--rail) / 2)`; each date is centred in the same rail and masks the line with its own background.
- Measured date-centre vs. line-centre delta: **0 px for all seven entries at all tested widths**.
- Removed the separate offset dot; the date chip is now the marker on the centre axis.

### Role identifiers

- Added compact `IoT`, `C`, `C++` tags beneath the existing role line.
- Styled with existing gold/bone/ink tokens, mono type, and a restrained red accent on `IoT`.

### Seamless marquee

- Replaced the single track with **two identical `.ticker-group` elements**.
- Each group repeats the technology sequence six times; each has the same gap and trailing padding.
- Animation: `translate3d(0,0,0)` → `translate3d(-50%,0,0)`, `120s linear infinite`.
- Measured group widths: **4,913 px each**; track **9,825 px**.
- At `119,999ms` (the sequence boundary), group 1's right edge and group 2's left edge met with **gap 0**.
- Language switching did not restart the animation: currentTime advanced from 667 ms to 1,267 ms across the switch.
- Reduced motion: `animation-name: none`, `scroll-behavior: auto`.

### Live deployment verification (4 November 2026)

The refined build was pushed to `main` and deployed by GitHub Pages.

- Deployment workflow: **success**.
- Live HTML contains the language switch, translation payload, and CSS `?v=1.1.0`.
- EN title: `Bisma Adhiaksa | Mobile & Web Developer`; ID title: `Bisma Adhiaksa | Pengembang Mobile & Web`.
- Live EN/ID switch and localStorage persistence: pass.
- Live status badge: `Sedang dikerjakan` in ID.
- Live axe-core: **0 violations** in EN and ID.
- Live timeline date-centre delta: **0 px** for all seven entries.
- Live marquee: group widths **4,913 px**, duration **120s**, boundary gap **0**.
- Live mobile 390 px: no overflow; language switch works inside the menu.
- Live 404: HTTP **404** with the custom page, switching correctly to Indonesian.
- Console errors and failed requests: **0**.

## Not tested / not claimed

- No Docker build was executed locally (Docker is not installed in this environment). The Dockerfile is optional for self-hosting or a paid Docker host.
- No real mobile device or Safari test.
- No automated visual-regression baseline.
- Indonesian copy was authored and reviewed for consistency but should still receive a final native-speaker pass by the owner.
- No load/performance budget test beyond local asset sizes.

## Final command results

| Command | Result |
| --- | --- |
| `php artisan test` | 14 passed, 165 assertions |
| `vendor/bin/pint --test` | passed |
| `composer audit` | no advisories |
| `php artisan optimize` | config, routes, views, events, Blade icons, Filament cached |
| `php artisan portfolio:export` | static site built; translation JSON included |
| Local static-server test (`127.0.0.1:8081`) | 200; CSS/fonts loaded; EN/ID persistence and 404 pass |
| Headless Chrome QA | 0 console errors, 0 axe violations, no horizontal overflow |
| SQLite state after tests | 5 projects, 6 activities, 0 legacy Beyond Code entries |


## Anti-slop remediation pass, 18 December 2026

Audit mode: AFTER. Scope: source, local headless Chrome at 1440x1000 and 320x800, and the static export.

- `DESIGN.md` added with identity, palette, typography, parts grid, project/activity rules, motion, theme reason, one-line reasons, and accepted owner decisions (including the R-14 featured project hierarchy).
- Em dash characters removed from rendered HTML, translation payload, CSS content, SVG titles, source copy, and project documentation.
- Mobile controls: all 41 controls measured at least 44 x 44 px; footer target minimum gap 4 px; mobile menu links 56 px high with 5 to 6 px separation; language buttons 44 x 44 px; GitHub menu link 44 px high.
- Images: all 31 rendered images declare width and height; 31/31 loaded after scrolling and opening all details.
- R-14: featured projects (POS Tahu Morojoyo and Sera-Z) use a 3/9 plate split and larger title; supporting coursework uses 2/10 with compact padding. Closed cards remain 400 px high at 1440, 1280, 1100, 1024, 961, and 901 px.
- Click-through: 18/18 internal anchors resolved; project details counted 0/5 to 5/5 and showed the completion message; 6/6 activity details opened with full-width bodies; EN/ID switching persisted across reload; Escape closed the mobile menu and returned focus; 0 console errors.
- Overflow: 0 px horizontal overflow at 320, 360, 375, 390, 414, 768, 900, 901, 1024, 1280, and 1440 px, both closed and with all details open.
- Keyboard: skip link received first Tab with a 2 px gold outline and 44 px height; project summaries opened and closed with Enter; language buttons switched with Enter.
- Tests: 14 passed, 157 assertions; Pint passed.
- Not measured: Lighthouse scores and real-device performance numbers are not claimed.

## Editorial motion pass, 18 December 2026

- Local anime.js 5.1.0 bundle (MIT, 131,263 bytes raw, 45,554 bytes gzip) and `motion.js` (12,037 bytes raw, 2,683 bytes gzip) load with `defer`; no CDN and no render-blocking script in `<head>`.
- `DESIGN.md` updated with Premium editorial personality, motion tokens, signature moments, anime.js scope, and fallback rules.
- Removed unused ticker CSS, keyframes, and reduced-motion references.
- Headless Chrome verification at 1440x1000 and 320x800:
  - Hero plate animates in and settles at opacity 1; all 6 section heads reveal once and clear inline motion styles; hero name and signature stay static.
  - Project details animate body blocks and gallery images; 6/6 activity details open with full-width bodies; progress runs 0/5 to 5/5 with completion message settling at opacity 1.
  - Mobile menu panel and items stagger in; Escape closes the panel to `display: none`, unlocks body scroll, and returns focus to the trigger.
  - Reduced motion: `motion-ready` is not added, hero and 6 headings stay visible, details and progress update immediately, mobile menu opens and closes instantly, 0 console errors.
  - Anime.js blocked fallback: `motion-ready` is not added and all content remains visible.
  - JavaScript disabled: content stays visible and native `<details>` opens.
- Existing checks rerun: 0 console errors, 0 horizontal overflow from 320 to 1440px, 18/18 internal anchors, 31/31 images loaded, 41 mobile controls at least 44x44, 0 em dash.
- Tests: 14 passed, 165 assertions; Pint passed.
- Not measured: Lighthouse scores and real-device performance numbers are not claimed.

## Timeline alignment and contrast pass, 19 December 2026

- The desktop timeline rail now uses the shared parts-grid geometry, `calc((100% - var(--part-gap)) / 12)`, so the line runs through the centre of the 2fr period column instead of the old 160px rail offset.
- The line is 2px solid `--paper-muted` (`#5d5547`) on paper (`#e8dfcc`): contrast 5.55:1.
- Year chips now use `--bone` (`#f0e6d2`) on `--paper-ink` (`#181613`): contrast 14.58:1, with a 3px red print offset. Font size increased to 11.52px desktop and 10.88px mobile, weight 700, minimum width 4.25rem, and stronger padding.
- Measured centre delta between every year chip and the rail line: 0px to 0.01px at 1440, 1280, 1100, 1024, 961, 901, 900, 768, 680, 390, and 320px.
- No chip text clipping, no out-of-viewport timeline elements, and 0px horizontal overflow at every measured width.
- CSS asset version bumped to `1.15.0`; static export regenerated; tests 14 passed, 165 assertions; Pint passed.

## Hero field tags pass, 19 December 2026

- Restored compact field tags beneath the hero role line: `IoT`, `C`, and `C++`, inside a labelled list (`Fields and languages` / `Bidang dan bahasa`).
- Added a one-time staggered entrance in `motion.js` (55ms stagger, 300ms duration, reduced motion skipped) and CSS hover feedback: lift 2px, gold fill on ink for `C` and `C++` (7.13:1), red fill on bone for `IoT` (6.11:1), red print shadow, and an animated underline sweep.
- Added hover feedback to the role chip and set `pointer-events: none` on the static hero title, because the large `BISMA ADHIAKSA` line box was intercepting hover over the role line beneath it.
- Verified at 1440x950 and 320x760: 3/3 tags visible at opacity 1, ID aria-label switches to `Bidang dan bahasa`, hover states apply and reset, 0 console errors, 0 horizontal overflow; hero name and signature animations remain `none`.
- Reduced motion: `motion-ready` is not added and all 3 tags stay visible.
- CSS and `motion.js` asset versions bumped to `1.16.0`; static export regenerated; tests 14 passed, 165 assertions; Pint passed.

## Dossier thumbnail pass, 19 December 2026

- Rebuilt the five project exhibit plates, placeholder, profile portrait, and OG cover with free-license tools: `@svgdotjs/svg.js` 3.2.11 (MIT), `roughjs` 4.6.6 (MIT), `svgo` 4.1.0 (MIT), `sharp` 0.35.6 (Apache-2.0), `svgdom` 0.1.30 (MIT), and `puppeteer-core` 26.3.0 (Apache-2.0) for local-font OG rendering.
- Added optional generator and documentation at `tools/thumbnail-studio/`; the public site still has no Node build step at runtime.
- New visual system: paper grain, double ink frame, centred case header, red file tab, registration marks, footer caption, red seals/stamps, tape, offset paper shadows, halftone patches, and rough ink accents.
- Project plates:
  - POS Tahu Morojoyo: receipt, face-check terminal, tofu cubes, branch nodes, and `OPEN TILL` control.
  - Sera-Z: phone camera framing a shirt, palette bars, colour swatch card, neural path nodes, and `v1.0.0` tag.
  - Flutter Architecture Lab: stacked UI, Domain, and Data sheets, layer connectors, phone screen, test flask, checkmark, and `WEEK 07` stamp.
  - Machine Learning Practicals: scatter plot with labelled HDBSCAN cluster, confusion matrix card, ruled notebook, and `DATASET` label.
  - Java Data Structures Lab: linked-list nodes with a removed middle node, binary tree, LIFO stack, FIFO queue, and `LAB 05` stamp.
- Profile portrait: `FIELD PORTRAIT · FILE 00` plate with header, red tab, arch illustration, keystone, ravens, red moon, and plaque leaving the calligraphy overlay clear.
- OG cover: 1200x630 PNG (45,191 bytes) rendered with local Anton, Lora, and JetBrains Mono from `og-cover.svg`; includes the `IoT`, `C`, `C++`, `Flutter`, `Laravel`, `PHP`, and `Dart` tags.
- Updated English and Indonesian alt text in `ProjectSeeder`, `config/translations.php`, and `config/site.php`; refreshed the local database.
- Verified in the real page at 1440x1000 and 320x760: 5/5 project images loaded, closed cards remain 400px high on desktop, 0 console errors, 0 horizontal overflow; OG PNG confirmed 1200x630.
- Tests and Pint rerun after export; no new runtime dependency was added to the portfolio.

## Illustration readability and signature revision, 19 December 2026

- Applied the approved anti-slop illustration revision to all five project plates, the placeholder, the hero portrait, and the OG cover.
- Removed from the project plates and portrait: case header strips, footer captions, vertical margin labels, red seals and stamps, duplicate case tabs, and all microtext. Each project plate now carries one case marker only: the red numbered tab on the left.
- Project plates and the portrait now contain 0 `<text>` elements and 0 `font-family` references. Tab numerals (1 to 5 and 00) are Anton glyph outlines baked into SVG paths; the placeholder keeps the single `UNFILED` word; the OG cover keeps its typography because `og-cover.png` is rendered with the local Anton, Lora, and JetBrains Mono files.
- Focal hierarchy:
  - POS: face-check frame, keypad, till button icon, and receipt marks centred; `BRANCH NODES`, `OPEN TILL`, seal, stamp, and hachure removed.
  - Sera-Z: `v1.0.0` tag, outfit tag text, swatch caption, and `ON-DEVICE` label replaced by a hanger icon, garment icon, and a centred six-chip swatch grid.
  - Flutter: sheet titles and block labels replaced by structure marks; folder tabs kept; layer arrows moved to x=314 so they clear the tabs; single connector to the phone; `WEEK 07` stamp, seal, and duplicate connector removed.
  - Machine Learning: plot titles, `HDBSCAN`, `DATASET`, notebook labels, seal, stamp, and hachure removed; matrix grid centred in its card; result check badge centred in the notebook footer.
  - Java: `REMOVE MIDDLE NODE`, `TREE`, `LIFO`, `FIFO`, seal, stamp, tape, and decorative strokes removed; linked list, tree, stack, and queue remain on the grid.
- Portrait: removed `FIELD PORTRAIT`, `ORIGINAL INK`, and `PORTRAIT FILE` text, vertical labels, and margin strokes; archivist panel lightened to `#1C1A19` with gold hood rim light and bone shoulder folds; lower plaque cleared on the right for the signature label.
- Placeholder: sub-lines and `TO BE FILED` text removed; `UNFILED` centred in the folder; `?` rebuilt as a geometric path scaled to 0.8 and centred inside the ring.
- Centering and safe margins (pixel measurement on rendered SVGs):
  - Project tabs 1 to 5 and portrait tab 00: centre delta at most 0.5 px on both axes; tab numerals 34 px tall, `00` 38 px wide.
  - Placeholder `UNFILED`: centre delta (1.5, 0.5) px. `?` glyph: bbox centre delta (0, -1) px, max glyph radius 29.2 px against inner ring minimum radius 41.2 px, margin 12.1 px.
  - OG role bar: centre delta (-1, +1) px; 7 tags: at most 0.7 px horizontal and 0.5 px vertical; vertical `CASE FILES` tab: (0, 0); card header: (-1, +0.5) px; seal `00`: bbox centre delta (-0.63, 0) px, max glyph radius 13.73 px against inner ring minimum radius 19.76 px, radial margin 6.03 px.
- Static signature: `.hero-plate` is a size container; `.plate-signature` is a static ink label in the right half of the portrait plaque with a 1 px gold border, gold inner hairline, ink fill, blood-red print offset shadow, and dark text-shadow on gold Great Vibes. No animation, transition, transform, or hover (computed animation `none`, transition `0s`, transform `none`). Verified at 1440, 1024, 901, 680, 480, and 320 px: the label is 121x27 px at 1440 (font 19.58 px) and 71x15 px at 320 (font 11.39 px); its tightest margins to the plaque are 2.61 px top and 2.63 px bottom at 1440, 1.84 px top, 1.08 px bottom, and 3.05 px right at 320, with at least 18.27 px between its left edge and the plaque midpoint. Reduced motion and JavaScript disabled: signature visible and static, hero plate opacity 1.
- Alt text rewritten in `ProjectSeeder.php`, `config/translations.php`, and `config/site.php`: EN projects 104 to 113 characters, ID projects 101 to 107, portrait 106 in both languages. Local database refreshed with `migrate:fresh --seed --force`.
- Real page checks at 1440x1000 and 320x760, plus a width sweep from 320 to 1440 px:
  - 0 console errors and 0 px horizontal overflow at 320, 360, 375, 390, 414, 768, 900, 901, 1024, 1280, and 1440 px.
  - Closed project cards stay 400 px high at 901, 1024, 1280, and 1440 px; artwork columns measure 320 px (featured) and 213 px (supporting) at 1440 px; card artwork is 278 px wide at 320 px.
  - Opening a project hides its artwork and the details fill the card (1278 of 1280 px at desktop, 278 of 280 px at mobile); progress reads `1 / 5 FILES OPENED`.
  - All 31 rendered images declare width and height; 24 unique image sources resolve HTTP 200; 5/5 project plates and the hero portrait load; hero tags still hover and `IoT`, `C`, `C++` stay visible in both languages.
  - Exported `site/index.html` includes CSS `?v=1.17.0` and the new alt text; `site/404.html` includes CSS `?v=1.17.0`; `site/images` hashes match `public/images`.
- Static checks: 8 SVG files parse as XML; project plates and portrait have 0 `<text>` elements; placeholder has 1 (`UNFILED`); the OG SVG has 20 cover text elements. OG PNG is 1200x630, 44,891 bytes. Em dash scan over 83 source, documentation, and export files returned 0 hits (excluding vendor Filament JavaScript).
- Tests: 14 passed, 165 assertions; Pint passed.
- Not measured: Lighthouse scores, real-device performance, and browsers other than headless Chrome. The signature label uses container query units (`cqw`), supported in Chrome 105+, Safari 16+, and Firefox 110+.

## Practice skill hover pass, 20 December 2026

- Added a hover state to every skill chip in the Practice section (27 chips across 4 panels). On hover a chip lifts 2px, swaps to an ink background with paper text (`#181613` / `#e8dfcc`, 13.64:1), sets an ink border, and shows a 3px `--paper-red` (`#8d292d`) base bar through an inset shadow so chips flush against the panel edge are not clipped.
- Transitions use the existing motion tokens (160ms `--motion-quick`, `--ease-ink` for transform and shadow, ease for colors). Under reduced motion the transition collapses to 0.01ms while the hover state still applies.
- Verified at 1440, 900, and 320 px: 27/27 chips reach the hover state at 1440 (ink `rgb(24, 22, 19)`, paper `rgb(232, 223, 204)`, `translateY(-2px)`, inset red bar) with no clipping against the panels, including the left-edge `PHP` chip and the bottom-edge `Technical documentation` chip; the state resets when the pointer leaves; 0 console errors and 0 px horizontal overflow.
- CSS asset version bumped to `1.18.0`; static export regenerated; tests 14 passed, 165 assertions; Pint passed.

## Halftone screen across chapters pass, 20 December 2026

- Extended the halftone screen to every chapter: hero, About, Projects, Practice, Outside the code, Timeline, Contact, and the footer. Each section now carries two diagonal dot blooms on `::before` and `::after`; the hero keeps its existing top-left `.hero-halftone` field and gains a bottom-right gold bloom, and the footer gains a top-right gold bloom.
- Shared screen: 7px dot lattice (1.05px dots, 1.3px edge) fading through one radial mask (`ellipse 92% 92%` at the corner, stops at 0, 26%, 55%, 80% to transparent, no hard rectangular edge). Bloom boxes are `clamp(210px, 42vw, 600px)` by `clamp(170px, 26vw, 380px)`: measured 600x374 at 1440, 430x266 at 1024, 378x234 at 900, 286x177 at 680, and 210x170 at 390 and 320. Footer bloom height is 100% of the footer.
- Tones: ink chapters use bone dots `rgba(240, 230, 210, 0.15)` at top-left and gold dots `rgba(185, 154, 99, 0.22)` at bottom-right; paper chapters use ink dots `rgba(24, 22, 19, 0.17)` at top-right and paper-red dots `rgba(141, 41, 45, 0.3)` at bottom-left; footer uses gold dots `rgba(185, 154, 99, 0.2)` at top-right.
- Seam pairing alternates right, left, right, left from hero to footer (hero/About right, About/Projects left, Projects/Practice right, Practice/Outside left, Outside/Timeline right, Timeline/Contact left, Contact/footer right), and each bloom's lattice is anchored to its matching corner (`background-position` left/right top/bottom) so halftone flows across the ink/paper flip instead of stopping at the border.
- Layering: halftone pseudo-elements are `z-index: 0` with `pointer-events: none`; `.section > .shell`, `.hero > .shell`, and `.site-footer > .shell` are `position: relative; z-index: 1` so all content and controls stay above the dots.
- Verified at 1440, 1024, 900, 680, 390, and 320 px: every chapter container reports its two expected bloom pseudo-elements with radial masks (footer one), 0 console errors, 0 px horizontal overflow, and page heights unchanged from before the pass (desktop 10173 px at 1440, mobile 18455 px at 390). Full-page and seam screenshots checked visually at desktop and mobile, including both hero halftone fields, all six section seams, and the footer.
- Regression checks rerun: signature label geometry unchanged at 1440 to 320 px (121x27 px label, margins 2.61 px top and 2.63 px bottom at 1440); Practice skill chip hover still reaches the ink state with none clipped (27/27).
- CSS asset version bumped to `1.19.0`; static export regenerated; tests 14 passed, 165 assertions; Pint passed.
- Not measured: Lighthouse scores, real-device performance, and browsers other than headless Chrome. The masks use `mask-image` with a corner custom property, matching the modern-browser baseline already required by the signature label (`cqw`).

## Case Tab brand mark redesign, 20 December 2026

- Replaced the shield/pennant brand mark (CSS `clip-path` plus live Anton text, which cut the gold border along the bottom chevron) with the Case Tab mark: a 44x48 SVG file tab in blood red (`#9F252D`) with a full 2px gold border (`#B99A63`), a gold dog-ear fold at the bottom-right with a 1.4px ink stroke, a 13x1.8 gold rule at the bottom-left, and `BA` baked from Anton outlines (SIL Open Font License) into one bone-coloured path (`#F0E6D2`).
- Added `resources/views/components/brand-mark.blade.php`, used by the header (`nav.blade.php`, `.brand-mark` 40px wide, 43.63px tall) and the footer (`footer.blade.php`, `.footer-mark` 42px wide, 45.81px tall); removed the old `.footer-mono` rule. Header height stays 75px on desktop and 67px on mobile.
- Rebuilt `public/favicon.svg` from the same geometry scaled 1.15 into a 64x64 ink tile with no `<text>` element and no Impact fallback; the favicon link now carries `?v=2` for cache busting.
- Verified at 1440x1000 and 320x760: the mark renders as inline SVG with 3 paths and 0 `<text>` elements in header and footer, the old text monogram is gone, 0 console errors, 0 px horizontal overflow; header, footer, and favicon were checked visually, including a 16px favicon downsample. Exported `site/index.html`, `site/404.html`, and `site/favicon.svg` carry the new mark.
- CSS asset version bumped to `1.20.0`; static export regenerated; tests 14 passed, 165 assertions; Pint passed.
- Not measured: favicon caching in previously visited browsers (mitigated with `?v=2`) and real-device rendering beyond the 16px downsample.

## Profile content and channels update, 20 December 2026

- Education added to About field notes as a full-width row: `Politeknik Negeri Malang`, with `Information Technology Department · D4 Informatics Engineering` in English and `Jurusan Teknologi Informasi · Prodi D4 Teknik Informatika` in Indonesian. The About aside note now omits only employment details.
- Removed the requested copy in both languages:
  - Projects section lead ("Five builds..." / "Lima proyek...") and the Projects footer note ("Every file links..." / "Setiap berkas terhubung..."); the footer keeps only the right-aligned `Browse all repositories` link, and the `projects.lead` and `projects.footnote` translation keys are removed.
  - Practice lead tail "No percentages." / "Tanpa persentase." and the entire "Evidence base..." / "Basis bukti..." footnote, including its markup, translation key, and CSS rules.
  - Activities lead second sentence "Documentation is linked where it exists." / "Dokumentasi ditautkan jika tersedia.".
  - Timeline section lead ("Repository activity..." / "Aktivitas repositori...").
- Practice skills: Languages now has 7 chips (added `C`, `C++`); Data & infrastructure has 6 chips (added `IoT`); 30 chips total across the four panels, and the 30/30 hover sweep still passes with none clipped.
- Contact channels: added linked Instagram (`https://www.instagram.com/bisma_.a/`, value `@bisma_.a`) and LinkedIn (`https://www.linkedin.com/in/bisma-adhiaksa-679966332/`, value `Bisma Adhiaksa`) rows after GitHub, with Instagram and LinkedIn icons added to `site-icon.blade.php`; channel rows are 63 px high on mobile (above the 44 px tap target). Contact lead, text, and fineprint now refer to GitHub, Instagram, and LinkedIn in both languages. The conversation line reads "Open to conversations about mobile development, web systems, IoT, and full-stack collaboration." (ID: "Terbuka untuk percakapan tentang pengembangan mobile, sistem web, IoT, dan kolaborasi full-stack.").
- Verified in EN and ID: all removed strings absent, education and channel links present, 0 console errors, 0 px horizontal overflow at 320, 360, 375, 390, 414, 680, 768, 900, 901, 1024, 1280, and 1440 px; closed project cards stay 400 px at desktop; About, Practice, Projects footer, and Contact checked visually at desktop and mobile.
- CSS asset version bumped to `1.21.0`; static export regenerated; tests 14 passed, 165 assertions; Pint passed.
- Not measured: external destination availability beyond the saved URLs (LinkedIn profile URL located publicly; Instagram handle supplied by the owner).
