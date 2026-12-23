# Alexander Villagomez — Portfolio

Astro static site. Near-black theme, light wide titles, maize & blue accents, a small self-hosted particle script.

## Commands
- `npm run dev` — local dev server at http://localhost:4321
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the built site

## Editing content
**All text lives in `src/data/site.ts`.** Search it for `TODO` to find placeholders (only the hidden JARVIS project has any).
- Project images: put a 1200×675 `.webp` in `public/projects/` with a 640px copy named `<name>-640.webp`, then set `image: "/projects/<name>.webp"`
- Featured projects also need `slug`, `indexLabel` (name in the index) and `field` (particle form)
- Case study pages: add an entry to `caseStudies` and set `caseStudy` on the matching project. The page and sitemap entry are generated.
- Featured projects use `summary` (What it is / What I did / Result); other work uses `description`
- Highlights numbers (`highlights`) repeat numbers from the projects, so change both

Other:
- Resume: replace `public/resume.pdf`
- Deployed URL: `site` in `astro.config.mjs`
- Colors/fonts: `src/styles/global.css` (`:root` tokens)
- Particle forms: `public/scripts/field.js`. Position and size are CSS variables (`--fx`, `--fy`, `--fs`) on `.field`. Add `data-quiet` to text near a form to dim the particles around it
