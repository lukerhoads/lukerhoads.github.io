---
title: "Invariant B-Rep Diffing for Grading AI CAD Agents"
date: 2026-11-28
category: "AI"
tags: ["cad", "open-cascade", "geometry", "evals"]
summary: "Why naive mesh and STEP text diffs fail on parametric edits, and how face-order-invariant topological matching produces a trustworthy RL reward signal."
draft: false
pinned: false
---

Evaluating an LLM or RL agent that edits parametric CAD models is deceptively subtle. Two STEP files can represent the exact same closed solid while differing in entity IDs, face traversal order, UV surface parameterization, or periodic seam splits across AP203, AP214, and AP242 exporters.

If a grader relies on raw STEP text or TShape pointers, valid edits fail unpredictably. Conversely, if a grader only checks coarse bounding boxes or Chamfer distance, a policy can game the reward by substituting faceted polygon approximations or leaving internal voids behind.

## Pipeline Overview

To separate real geometric changes from exporter artifacts, every comparison runs through a strict four-stage gate:

<figure>
  <svg viewBox="0 0 640 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="B-rep diff pipeline">
    <rect x="1" y="1" width="638" height="148" fill="#ffffff" stroke="#e5e5e5" />
    <rect x="24" y="42" width="128" height="66" rx="4" fill="#fafafa" stroke="#111111" stroke-width="1.2" />
    <text x="88" y="69" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#111111">1. VALIDITY</text>
    <text x="88" y="87" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#737373">Euler + Manifold</text>
    <line x1="152" y1="75" x2="178" y2="75" stroke="#111111" stroke-width="1.2" />
    <polygon points="178,71 185,75 178,79" fill="#111111" />
    <rect x="187" y="42" width="128" height="66" rx="4" fill="#fafafa" stroke="#111111" stroke-width="1.2" />
    <text x="251" y="69" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#111111">2. SIGNATURES</text>
    <text x="251" y="87" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#737373">Intrinsic + Adj</text>
    <line x1="315" y1="75" x2="341" y2="75" stroke="#111111" stroke-width="1.2" />
    <polygon points="341,71 348,75 341,79" fill="#111111" />
    <rect x="350" y="42" width="128" height="66" rx="4" fill="#fafafa" stroke="#111111" stroke-width="1.2" />
    <text x="414" y="69" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#111111">3. HUNGARIAN</text>
    <text x="414" y="87" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#737373">1:1 &amp; 1:N Merge</text>
    <line x1="478" y1="75" x2="504" y2="75" stroke="#111111" stroke-width="1.2" />
    <polygon points="504,71 511,75 504,79" fill="#111111" />
    <rect x="513" y="42" width="104" height="66" rx="4" fill="#111111" />
    <text x="565" y="69" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#ffffff">4. DIFF</text>
    <text x="565" y="87" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#a3a3a3">Spec + Audit</text>
  </svg>
  <figcaption>Figure 1 — Strict no-healing validation followed by canonical signature extraction and bipartite matching.</figcaption>
</figure>

## Canonical Face Signatures & Surface Distance

Each B-rep face is reduced to a canonical descriptor containing surface type (`PLANE`, `CYLINDER`, `CONE`, `SPHERE`, `TORUS`, or sampled freeform cloud), intrinsic analytic invariants (e.g., cylinder axis foot closest to the world origin, radius, and concavity sign), area, bounding box, inner loop count, and dihedral neighbor multisets.

Global surface deviation is quantified via bidirectional Hausdorff and Chamfer distances over area-weighted surface point clouds $S_A$ and $S_B$, refined against exact B-rep faces via `BRepExtrema_DistShapeShape`:

$$
d_{\text{Chamfer}}(S_A, S_B) = \frac{1}{2} \left( \frac{1}{|S_A|} \sum_{p \in S_A} \min_{q \in S_B} \|p - q\|_2 + \frac{1}{|S_B|} \sum_{q \in S_B} \min_{p \in S_A} \|q - p\|_2 \right)
$$

## Cost Matrix & Adjacency Refinement

Before Hungarian assignment (`scipy.optimize.linear_sum_assignment`), edge-connected faces lying on the exact same infinite analytic surface are grouped so seam splits map cleanly as `1:N` or `N:1` transitions.

```python
def canonical_unit_axis(vec: np.ndarray) -> tuple[float, float, float]:
    """Fix axis sign deterministically without relying on UV orientation."""
    arr = vec / max(1e-12, float(np.linalg.norm(vec)))
    for c in arr:
        if abs(c) > 1e-6:
            if c < 0.0:
                arr = -arr
            break
    return (float(arr[0]), float(arr[1]), float(arr[2]))
```

## Anti-Gaming Audit Summary

| Adversarial Failure Mode | Detection Mechanism | Outcome |
| :--- | :--- | :--- |
| Faceted cylinder look-alike | Loss of analytic curved faces + shallow-dihedral planar ring | `FACETED_LOOKALIKE` (`score = 0`) |
| Hidden internal void | Extra closed shell (`n_shells > n_solids`) | `EXTRA_INTERNAL_VOID` (`score = 0`) |
| Uniform `1.0001x` scale drift | Bounding extent ratio & volume ratio beyond `tol_lin` | `GLOBAL_SCALE_DRIFT` (`score = 0`) |
| Open shell / free edge | `BRepCheck_Shell.Closed()` + edge use count `< 2` | `OPEN_SHELL` / `FREE_EDGE` |

By combining strict topological gates with canonical analytic matching, cross-schema round-trips (`AP203` ↔ `AP242`), face shuffling, and seam splits maintain >99% face-match accuracy while catching degenerate shortcuts immediately.
