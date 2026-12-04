---
title: "Post Authoring Guide & Markdown Template"
date: 2025-01-01
category: "Template"
tags: ["template", "markdown", "katex"]
summary: "A complete reference template showing how to write MechE and AI engineering posts with frontmatter, math equations, code blocks, spec tables, and inline figures."
draft: false
pinned: false
---

This post serves as a live reference and copy-paste template for writing new entries. Every post lives as a plain Markdown file under `src/content/posts/` — whether it documents a mechanical hardware build, a simulation solver, or an AI systems experiment.

## 1. Frontmatter Reference

Create a new file like `src/content/posts/my-new-post.md` with the YAML block below at the top:

```yaml
---
title: "Your Post Title"
date: 2026-12-10
category: "MechE" # "MechE" | "AI" | "Template"
tags: ["cad", "fea", "python"]
summary: "One or two concise sentences displayed on the homepage feed."
draft: false      # true hides the post from production builds
pinned: false     # true keeps the post at the top of the index
---
```

> To remove this template guide when you are ready to publish your own writing, either delete `src/content/posts/how-to-write-a-post.md` or set `draft: true` in its frontmatter.

## 2. Equations (Inline & Display KaTeX)

Inline math uses single dollar signs, such as Euler's buckling load $P_{\text{cr}} = \frac{\pi^2 E I}{(K L)^2}$ or a thermal Reynolds number $Re_D = \frac{\rho V D}{\mu}$.

Display equations use double dollar signs on their own lines:

$$
\frac{\partial \mathbf{U}}{\partial t} + \frac{\partial \mathbf{F}(\mathbf{U})}{\partial x} = \mathbf{S}(\mathbf{U})
$$

## 3. Code Blocks with Automatic Copy Frame

Fenced code blocks automatically render with a language header bar, Shiki `github-light` highlighting, and a **Copy** button:

```python
import numpy as np

def critical_buckling_load(E_gpa: float, I_mm4: float, length_mm: float, K: float = 1.0) -> float:
    """Return Euler critical buckling load in Newtons."""
    E_mpa = E_gpa * 1e3
    return (np.pi ** 2 * E_mpa * I_mm4) / ((K * length_mm) ** 2)
```

## 4. Engineering Specification Tables

Standard Markdown tables render in crisp `tabular-nums` spec-sheet styling:

| Parameter | Symbol | Value | Unit |
| :--- | :--- | :--- | :--- |
| Modulus of Elasticity | $E$ | 68.9 | GPa |
| Yield Strength (6061-T6) | $\sigma_y$ | 276 | MPa |
| Density | $\rho$ | 2700 | kg/m³ |
| Thermal Conductivity | $k$ | 167 | W/(m·K) |

## 5. Figures & Click-to-Zoom Diagrams

Wrap images or monochrome inline SVGs in a `<figure>` tag with `<figcaption>`. Clicking any figure opens the full-width inspection lightbox (press `Esc` or click anywhere to close):

<figure>
  <svg viewBox="0 0 640 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sample schematic block diagram">
    <rect x="1" y="1" width="638" height="158" fill="#ffffff" stroke="#e5e5e5" />
    <rect x="40" y="50" width="140" height="60" rx="4" fill="#fafafa" stroke="#111111" stroke-width="1.2" />
    <text x="110" y="77" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#111111">CAD / STEP</text>
    <text x="110" y="94" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#737373">B-rep Geometry</text>
    <line x1="180" y1="80" x2="245" y2="80" stroke="#111111" stroke-width="1.2" />
    <polygon points="245,76 253,80 245,84" fill="#111111" />
    <rect x="255" y="50" width="140" height="60" rx="4" fill="#fafafa" stroke="#111111" stroke-width="1.2" />
    <text x="325" y="77" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#111111">SOLVER / EVAL</text>
    <text x="325" y="94" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#737373">Physics / DFM</text>
    <line x1="395" y1="80" x2="460" y2="80" stroke="#111111" stroke-width="1.2" />
    <polygon points="460,76 468,80 460,84" fill="#111111" />
    <rect x="470" y="50" width="130" height="60" rx="4" fill="#111111" />
    <text x="535" y="77" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#ffffff">VERDICT</text>
    <text x="535" y="94" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#a3a3a3">JSON + 3D Diff</text>
  </svg>
  <figcaption>Figure 1 — Example inline SVG diagram. Click to zoom in lightbox; press Esc to close.</figcaption>
</figure>

## 6. Editing the Intro Card & Deploying

1. Update your bio, links, and email in `src/data/site.ts`.
2. Add or edit `.md` files in `src/content/posts/`.
3. Push to `main` — `.github/workflows/deploy.yml` builds Astro statically and publishes directly to GitHub Pages.
