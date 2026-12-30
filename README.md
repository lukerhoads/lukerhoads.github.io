# lukerhoads.github.com

Personal portfolio and blog built with Astro, TypeScript and Tailwind CSS.

Run `npm run dev` for local development, `npm run build` for production, and `npm run test:e2e` for Playwright.

## Content

Edit the bio in `src/components/IntroCard.astro`, social URLs and `EVENT_PRS` in `src/data/site.ts`, and stories in `src/pages/index.astro`. Add Markdown posts under `src/content/posts/`. Set `draft: false` to publish on /blog/ and RSS.

## Photography

Add images (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`) to `public/images/photography/`, and optionally add a `title` and `description` per filename in `src/data/photos.ts`. Rebuild or restart the dev server after adding photos and they will appear automatically on `/photography/`.

## Experience PDFs

Add public documents to `public/pdfs/` using the filenames below. Rebuild or restart the dev server after adding a file. Each matching title automatically links to its PDF in a new tab. All files in public are publicly accessible.

- fsae.pdf, drivetrain.pdf, intake.pdf, dyno.pdf, flowbench.pdf, etc.pdf
- spacex.pdf, probe.pdf, chicago-cutting-die.pdf

## Deploying to GitHub Pages

1. Push this repository (`lukerhoads.github.com`) to GitHub on branch `main`.
2. In GitHub repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) automatically injects `SITE_URL` and `BASE_PATH` from `actions/configure-pages` and deploys `./dist` on every push to `main`.

> **Note on GitHub Pages URLs**: A repository named `lukerhoads.github.com` is served at `https://lukerhoads.github.io/lukerhoads.github.com/` (unless configured with a custom domain or renamed to `lukerhoads.github.io`). Because `.github/workflows/deploy.yml` and `src/data/site.ts` (`withBase`) handle `BASE_PATH` automatically, all links, CSS, scripts, and RSS feeds work in both configurations without code edits.
