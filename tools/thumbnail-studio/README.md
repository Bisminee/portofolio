# Portfolio thumbnail studio

Optional generator for the printed-dossier profile portrait, project exhibit plates, placeholder, and Open Graph cover. The public site does not need Node at runtime or build time; the generated assets are committed under `public/images/`.

## Stack and licenses

- `@svgdotjs/svg.js` (MIT): vector composition and SVG output.
- `roughjs` (MIT): hand-drawn ink accents and hatching.
- `svgo` (MIT): SVG optimization.
- `sharp` (Apache-2.0): SVG preview rendering and OG PNG compression.
- `svgdom` (MIT): SVG DOM for Node.
- `puppeteer-core` (Apache-2.0): renders the OG cover with the site's local Anton, Lora, and JetBrains Mono fonts.

## Usage

```bash
npm install
npm run build
```

Outputs are written to `out/`:

- `project-pos.svg`, `project-sera-z.svg`, `project-mobile-lab.svg`, `project-ml.svg`, `project-asd.svg`
- `project-placeholder.svg`
- `hero-portrait.svg`
- `og-cover.svg`, `og-cover.png`

Copy the generated files into `public/images/` (OG PNG included), refresh seed data if alt text changed, run `php artisan portfolio:export --base-url=https://bisminee.github.io/portofolio/`, and commit the updated assets and `site/`.

`render-og.cjs` uses `PORTFOLIO_ROOT` for the repository root when set, otherwise two levels above this folder. It uses `CHROME_PATH` when set, otherwise `C:\Program Files\Google\Chrome\Application\chrome.exe` on Windows.

The artwork uses the site palette: ink `#101010`, paper `#F0E6D2`, gold `#B99A63`, blood red `#9F252D`, and bone `#F0E6D2`.

## Artwork rules

- Project plates and the hero portrait are text-free; names and descriptions live in HTML alt text. The placeholder keeps one large `UNFILED` word, and the OG cover keeps cover typography rendered with the local fonts.
- Each project plate carries one case marker: the red numbered tab on the left. Header strips, footer captions, margin labels, seals, and stamps are intentionally left out. The tab numerals are Anton glyph outlines (SIL Open Font License) baked into SVG paths so no live font or `<text>` element ships in the project plates or portrait.
- Text inside a box uses `centerBoxText` (centred on both axes, letter-spacing compensated). Marks inside a circle, such as the placeholder `?` and the OG `00` seal, stay centred with a margin from the inner ring.
- The calligraphic hero signature is not part of the portrait SVG; it is the static `.plate-signature` HTML label in `public/css/portfolio.css`.
