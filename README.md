# lukerhoads.github.com

Minimal engineering notebook and portfolio for **Luke Rhoads** — covering mechanical engineering and AI engineering explorations in a unified chronological blog format.

Built with **Astro**, **TypeScript**, **Tailwind CSS v4**, **KaTeX**, and **Shiki**, deployed as a static site on **GitHub Pages**.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:4321`.

To verify a production build and run the Playwright tests:

```bash
npm run build
npm run test:e2e
```

---

## Customizing Content

1. **Edit the Homepage Introduction Card & Links**
   Update `src/data/site.ts` (`headline`, `eyebrow`, `introParagraphs`, `email`, `links`).

2. **Write a New Blog Post**
   Add a Markdown file under `src/content/posts/your-post-slug.md` (see `src/content/posts/how-to-write-a-post.md` for a full copy-paste template with KaTeX math, code blocks, spec tables, and inline figures):

   ```yaml
   ---
   title: "Your Post Title"
   date: 2026-12-10
   category: "MechE" # "MechE" | "AI" | "Template"
   tags: ["cad", "fea"]
   summary: "Short summary shown on the homepage feed."
   draft: false
   pinned: false
   ---
   ```

3. **Remove the Template Guide**
   When ready, delete `src/content/posts/how-to-write-a-post.md` or set `draft: true` in its frontmatter.

---

## Deploying to GitHub Pages

1. Push this repository (`lukerhoads.github.com`) to GitHub on branch `main`.
2. In GitHub repository **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) automatically injects `SITE_URL` and `BASE_PATH` from `actions/configure-pages` and deploys `./dist` on every push to `main`.

> **Note on GitHub Pages URLs**: A repository named `lukerhoads.github.com` is served at `https://lukerhoads.github.io/lukerhoads.github.com/` (unless configured with a custom domain or renamed to `lukerhoads.github.io`). Because `.github/workflows/deploy.yml` and `src/data/site.ts` (`withBase`) handle `BASE_PATH` automatically, all links, CSS, scripts, and RSS feeds work in both configurations without code edits.
