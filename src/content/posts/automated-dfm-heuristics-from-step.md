---
title: "Automated DFM Heuristics Directly from STEP B-Rep Geometry"
date: 2026-11-12
category: "MechE"
tags: ["dfm", "cnc", "3d-printing", "injection-molding"]
summary: "Extracting manufacturability findings, tool access maps, and draft heatmaps straight from analytical B-rep faces without intermediate STL loss."
draft: false
pinned: false
---

Most automated manufacturability checkers begin by converting a STEP assembly into a triangle soup. The moment you throw away the analytical B-rep, simple questions become noisy heuristics: distinguishing a $R = 1.5\text{ mm}$ internal corner fillet from a drilled hole, or knowing whether two vertical walls meet at a true zero-radius sharp edge.

Working directly on OpenCascade B-rep topology preserves exact surface types, dihedral angles, and edge convexity — while still letting us use vectorized ray-triangle casting for wall thickness and line-of-sight tool accessibility.

## Feature Recognition & Edge Convexity

A critical pitfall in B-rep feature extraction is determining whether an edge between two faces is **convex** (external corner) or **concave** (internal pocket or rib root). Using face centroids fails whenever a face contains an internal cutout — the centroid of a plate with a central pocket can fall inside the empty pocket itself, inverting the sign of the dot product.

Instead, stepping $\epsilon$ along the tangent perpendicular to the shared edge and classifying the probe point directly on each face's 2D trim with `BRepClass_FaceClassifier` guarantees symmetric, hole-immune convexity across every edge.

## Process Rule Thresholds

All process rules are parameterized in clean YAML tables so thresholds adapt across materials and shop capabilities:

| Process | Key Geometric Checks | Primary Output |
| :--- | :--- | :--- |
| **CNC Machining** (`3-axis` / `3+2` / `5-axis`) | Sharp internal corners, pocket $D/W$, hole $L/D$, thin walls, greedy setup cover | Endmill & drill/tap crib + stock size |
| **3D Printing** (`FDM` / `SLA` / `SLS`) | Overhang angle vs build vector, bridges, trapped voids, build envelope | Top-3 build orientations + support est. |
| **Injection Molding** | Draft angle heatmap, dual-pull undercuts, wall uniformity, rib/wall ratio | Parting line + side-action & gate plan |

> Geometric DFM checks catch obvious manufacturing blockers early — sharp pocket corners, zero-draft vertical walls, unvented SLA cavities — but remain rule-based heuristics rather than a substitute for CAM collision simulation or mold-flow FEA.
