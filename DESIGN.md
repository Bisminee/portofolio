# Design direction: printed dossier

Reading this as: personal developer portfolio for recruiters, collaborators, and peers, in a printed dossier and working-notes style, dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.

This is the checked-in style direction for the public portfolio and the local Filament studio. The page should feel edited by a person who keeps case files, not assembled from a component kit.

## Identity

The page alternates two surfaces:

- **Ink chapters:** hero, projects, activities, contact, and footer sit on near-black with bone text.
- **Paper chapters:** About, Practice, and Timeline sit on bone paper with paper ink.

Repeated motifs are thin antique-gold rules, halftone dots, red editorial marks, numbered sections (01 to 06), file labels, and evidence notes. Each device must carry hierarchy or orientation. Do not add decorative badges, pill clusters, fake terminals, stat rows, testimonials, or generic icons.

The brand mark is the **Case Tab**: a blood-red file tab with a full antique-gold border, a gold dog-ear fold at the bottom-right, a short gold rule at the bottom-left, and `BA` drawn from Anton outlines baked into SVG paths (no live font). One Blade component renders it in the header and footer, and `favicon.svg` repeats the same geometry on an ink tile. Do not return to the clipped shield, the plain live-text monogram, or an Impact fallback in the favicon.

Copy states what the repositories and documents show. Ownership is explicit (`Team project`, `Coursework`, `Personal project`). Never invent metrics, rankings, clients, testimonials, or results.

## Palette

| Role | Token | Value | Use |
| --- | --- | --- | --- |
| Core: Ink | `--ink`, `--charcoal`, `--ink-soft` | `#101010`, `#242323`, `#171616` | Dark chapters, cards, footer, dark labels |
| Core: Paper | `--paper`, `--paper-deep`, `--paper-ink`, `--paper-muted` | `#e8dfcc`, `#ded2b8`, `#181613`, `#5d5547` | Paper chapters, paper text, paper annotations |
| Core: Antique gold | `--gold` | `#b99a63` | Rules, labels, focus outline, active language state |
| Accent: Blood red | `--blood`, `--blood-bright`, `--paper-red` | `#9f252d`, `#c03540`, `#8d292d` | Team tags, clue rule, bullet rules, editorial emphasis |
| Text neutral | `--bone`, `--bone-dim`, `--muted` | `#f0e6d2`, `#d8cbb2`, `#a99e8b` | Body and metadata text on ink |

Text rules:

- Never place gold small text on paper; use `--paper-red`, `--paper-ink`, or `--paper-muted` there.
- Contrast must stay at WCAG AA or better. Verified pairs:
  - `#5d5547` on `#e8dfcc`: 5.55:1
  - `#181613` on `#e8dfcc`: 13.64:1
  - `#a99e8b` on `#101010`: 7.20:1
  - `#b99a63` on `#101010`: 7.13:1
  - `#f0e6d2` on `#9f252d`: 6.11:1
- The palette is fixed. Do not introduce a fifth hue, neon accents, or decorative blue/purple gradients. Body radial washes and paper gradients exist only as subtle ink and paper shading.

## Typography

- **Lora** is the editorial voice: section, case, activity, contact, and timeline headings, plus body copy. Its serif forms carry the printed-dossier character and long-form readability.
- **Anton** is a marker voice, not the section-heading font: monogram, brand name, footer mark, large profile facts, and the 404 numeral.
- **JetBrains Mono** carries metadata, labels, counts, tags, and technical annotations. Keep mono text short; do not set long prose in it.
- **Great Vibes** appears once, as the static signature label seated in the hero portrait plaque.
- **Cinzel** is reserved for the gothic accent label in the intentionally blank legacy panel.

The hero name (`BISMA ADHIAKSA`) is static. Do not add a writing, typing, or letter-by-letter animation. The calligraphic signature also stays static. The role chip and field tags (`IoT`, `C`, `C++`) below the name may hover and enter with a short stagger, but the name itself never animates.

## Layout and parts grid

- Shell width is `--shell: 1280px` with `--gutter: clamp(1.25rem, 4vw, 3.25rem)`.
- From `901px` up, every section locks into the same 12-column grid with `--part-gap: clamp(1.15rem, 1.8vw, 1.6rem)`.
- Shared splits:
  - Section head: title 7 columns, lead 5 columns.
  - Hero, About, Contact: 7 / 5.
  - Featured project: artwork 3 columns, content 9 columns.
  - Supporting project: artwork 2 columns, content 10 columns.
  - Featured activity: artwork 6 columns, content 6 columns.
  - Compact activity: artwork 3 columns, content 9 columns.
  - Practice: four equal columns.
  - Timeline: period 2 columns, body 10 columns; the vertical rail runs through the exact centre of every year chip at every breakpoint.
- Below `901px`, sections stack into one column, with no horizontal overflow down to `320px`.
- Every touch control outside running prose has at least a 44 x 44 px hit area and clear spacing from adjacent controls.
- Practice skill chips are labels, not controls. On hover each chip lifts 2px, inverts to ink with paper text (13.64:1), and gains a 3px red base bar via inset shadow, so the effect works on chips sitting flush against the panel edge without clipping.
- Paper sections and ink sections alternate as chapters; spacing between sections is structural, not leftover margin.

## Project and activity rules

- Closed project cards keep a 400 px minimum row height on desktop so the index scans evenly. Opening one card expands only that card and hides its artwork; details use the full card width. This equal closed height is an explicit owner requirement.
- **Hierarchy reason (R-14):** `featured` projects (currently POS Tahu Morojoyo and Sera-Z) keep the broader 3/9 artwork plate, larger title, and roomier padding because they are the flagship system and the active-release case. Supporting coursework files use the compact 2/10 plate, smaller title, and tighter padding. Closed height stays equal, while composition, proportion, and visual weight follow content hierarchy.
- Project thumbnails are original illustrations only. Real application captures appear inside the expanded project details.
- Activity photos and logos are never cropped; use `object-fit: contain` and preserve the full image inside its frame. Activity galleries stay inside expanded details.
- Do not add `Organization Logo` text or any activity-card overlay label.
- Keep the six activities in this order: Robosarema; Steering Committee: Manager Off Air; ROBOTIC UNLIMITED 2026; Polinema Mengajar; Staff Creative Media, PL FM; Product Marketing Team, Kangdjoe (now Keju Artisan). Manager Off Air and Staff Creative Media are separate PL FM records, and Robosarema remains type `community`.
- POS remains **POS Tahu Morojoyo**. Do not rename it to SmartMed.

## Surface and depth

- Plates are sharp rectangles. Border radius stays at `0` except for the circular evidence lens.
- Shadows are offset print shadows (`--shadow-ink` and hover offsets), used on cards and contact panels to separate them from the page. Do not add soft floating shadows or glows.
- Blur is limited to the sticky header backdrop. Do not add glass cards, glass modals, or blurred panels.
- Paper texture, halftone dots, and fine rules exist to support the printed-dossier motif. They are identity, not filler decoration.
- Halftone runs through every chapter as one press screen. Ink chapters carry a bone bloom at the top-left and a gold bloom at the bottom-right; paper chapters carry an ink bloom at the top-right and a paper-red bloom at the bottom-left; the footer closes with a gold bloom at the top-right. Each bloom is a 7px dot lattice fading through a soft radial mask, never a hard rectangular edge, and is sized in `clamp()` so density stays even from 320px to 1440px. The hero keeps its top-left field and adds the matching gold bloom at the bottom-right. Paired blooms sit on the same corner side across every seam (right, left, right, left) so halftone carries across the ink/paper flip instead of stopping abruptly.

## Thumbnails

Project thumbnails and the profile portrait share one **exhibit plate** system, generated with local SVG.js, Rough.js, SVGO, Sharp, and the site's font files:

- Paper stock `#F0E6D2` with light grain, an ink outer frame, inner rule, registration marks, and restrained rough pencil accents.
- Each project plate carries one dominant case marker: a simplified red file tab with its case number on the left. No header strip, footer caption, vertical margin label, seal, stamp, or duplicate case marker.
- Project plates and the portrait are text-free vector art. Meaningful names and descriptions live in HTML alt text (101 to 113 characters, EN and ID), not inside the artwork. The placeholder keeps the single large word `UNFILED`; the OG cover keeps typography because it is rendered to a PNG with local fonts.
- Text inside a box is centred on both axes of that box, with letter-spacing compensated so the glyph block is visually centred. Text or a glyph inside a circle is centred with a safe margin from the inner ring; the placeholder `?` is a geometric path sized to leave at least 12 px inside its ring, and the OG seal is a number-only `00` sized to leave at least a quarter of the inner radius clear.
- One focal cluster dominates each composition: receipt and terminal for POS, phone and shirt for Sera-Z, the three layer sheets and phone for Flutter, the scatter plot for Machine Learning, and the linked-list group for Java. Halftone, tape, and rough marks stay secondary.
- The portrait archivist reads against the dark arch panel through a lighter panel ground, gold rim light on the hood, and bone shoulder fold lines.
- The hero signature is an HTML label seated inside the right half of the portrait's ink plaque: gold border and inner hairline, ink fill, blood-red print offset shadow, and a dark text-shadow on gold Great Vibes. It is static with no entrance animation, hover, or transition, and sizes in container query units so it stays inside the plaque from 1440 px down to 320 px.
- The Open Graph cover is the dossier cover sheet: ink ground, Anton title, centred role bar, field tags, Lora tagline, and a paper field-portrait card rendered with the site's local fonts.

## Motion

MOTION 2 is deliberate and inspection-led. The motion personality is **Premium editorial with paper physicality**: calm, precise, low-amplitude, and grounded in case-file actions (plate, stamp, margin rule, folder, loupe, seal). No bounce, elastic, 3D tilt, or playful overshoot.

| Token | Value | Use |
| --- | --- | --- |
| `--motion-quick` | 160ms | Hover, press, active tab, inner feedback |
| `--motion-standard` | 320ms | Progress bar, details height, state change |
| `--motion-slow` | 560ms | Hero plate and section index reveal |
| `--ease-ink` | cubic-bezier(0.22, 0.61, 0.36, 1) | Signature entrance and on-screen easing |
| `--ease-exit` | cubic-bezier(0.4, 0, 1, 1) | Exits and menu close |
| Stagger | 28 to 40ms | Sequential elements, total budget under 400ms |

Rules:

- **Hero dossier assembly:** the plate settles, its frame follows 60ms later, and the stamp lands last. The hero name and signature stay static.
- **Section index:** number, margin rule, title, and lead reveal once when entering the viewport. Never re-run on scroll up.
- **Folder details:** native `<details>` keeps layout and keyboard behavior. Anime.js staggers blocks and gallery images inside the opened body; closing is immediate.
- **Completion seal:** at 5/5 the counter, bar, and completion message settle with a short stamp motion. Critical state remains in text and `aria-live`.
- **Mobile menu:** the panel opens like a file tab, nav items stagger 28ms apart, and close uses the exit curve. Escape still returns focus.
- **Evidence lens:** CSS fades the lens in for 140ms; pointer tracking remains direct without smoothing.
- **Language switch:** active button state only; translated copy swaps instantly with no text animation.
- Motion uses `transform`, `opacity`, and limited `clip-path`. Never animate layout properties or more than 20 elements per viewport. Hover and press stay in CSS; anime.js handles only multi-element timelines.
- No auto-playing ticker, infinite loop, scroll-jacking, parallax, Lottie runtime, or writing animation.
- When `prefers-reduced-motion: reduce` is set, `motion.js` does not boot and all content renders in its final state. If anime.js fails to load, `motion-ready` is never added and the page stays visible.
- Mobile motion scales to 0.8x duration with 5 to 10px travel.

## Theme

The ink/paper alternation is the narrative structure, not an optional skin. The public site therefore ships one fixed editorial theme and no light/dark toggle. A global toggle would collapse the chapter contrast that defines the dossier. If a theme switch is ever added, both modes must be fully implemented and verified.

## Content sourcing

- Only verified profile, project, and activity facts are published; unsupported metrics, rankings, testimonials, and organization claims stay out.
- English copy lives in Blade and seeders; Indonesian interface and prose translations live in `config/translations.php` and the bilingual activity fields.
- The static export in `site/` is generated with `php artisan portfolio:export` and kept in sync with the source.

## One-line reasons (R-31)

| Decision | Reason |
| --- | --- |
| Ink and paper chapters | Turns the portfolio into a readable dossier with clear section rhythm. |
| Bone, ink, gold, and blood red | Four fixed roles fit the printed case-file identity and pass AA contrast. |
| Lora for headlines and body | A serif editorial voice reads as authored case notes, not a SaaS template. |
| Anton for numerals and marks | Condensed display type gives counters and file marks a stamped, physical presence. |
| 12-column parts grid | Different section compositions still align to one visible underlying system. |
| Equal closed project height with featured/supporting splits | Satisfies the owner's 400 px index requirement while giving flagship work more visual weight. |
| Original project illustrations, real captures in details | Keeps thumbnails authored and prevents illustrations from posing as screenshots. |
| `object-fit: contain` for activity images | Preserves logos, group photos, and portraits without cropping people or marks. |
| Offset shadows and sharp corners | Suggests stacked paper and print plates instead of floating UI cards. |
| Short inspection-led motion | Motion supports reading evidence and never competes with the content. |
| Dark ink year chips on paper | Dates are the fastest way to locate an event, so high-contrast stamped chips make chronology scannable. |
| Exhibit-plate thumbnails | A shared frame, single red case tab, and paper treatment make every project read as a case file while keeping the artwork readable at card size. |
| Corner-paired halftone blooms | Every chapter shares one halftone screen and the dot texture carries across chapter seams instead of stopping at the colour flip. |
| Anime.js for timelines only | Multi-part dossier sequences need precise choreography; simple hover and press stay in CSS. |
| No Lottie runtime | Static ink art and CSS halftone already carry the identity; a Lottie runtime would add weight without serving the dossier. |
| Fixed ink/paper theme | The chapter alternation is the identity; a single global theme would flatten it. |
