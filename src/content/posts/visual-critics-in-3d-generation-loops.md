---
title: "Visual Critics in Iterative 3D CAD Generation Loops"
date: 2026-10-29
category: "AI"
tags: ["vlm", "cad", "agents", "critics"]
summary: "Notes on pairing orthographic multi-view renders with deterministic B-rep diagnostics inside closed-loop CAD synthesis."
draft: false
pinned: false
---

Code-generating CAD agents (`build123d` or CadQuery) frequently produce syntactically valid Python that passes `BRepCheck_Analyzer` yet completely misses design intent — floating brackets, inverted cuts, or fillets applied to the wrong edge selection.

Pure text feedback rarely tells the model *where* the part went wrong spatially. Rendering four canonical views (isometric, front, top, right) with coordinate axes and pairing them with a structured visual critic closes that spatial gap.

## What Actually Helps the Critic

1. **Consistent orthographic framing**: Keep camera elevation, projection, and subtle edge silhouettes identical across iterations so the critic diffs geometry rather than lighting.
2. **Coordinate-anchored error localization**: Ask the critic for concrete spatial deltas (*"pocket is cut through the $-Z$ bottom face instead of $+Z$ top face"*), not vague aesthetic prose.
3. **Hard geometric ground truth**: Never trust a VLM alone for tight tolerances; pair visual inspection with exact B-rep measurements (volume, hole diameters, face counts) so visual intuition handles topology while code verifies dimensions.
