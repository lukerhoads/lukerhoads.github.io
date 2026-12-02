---
title: "1D Compressible Gas Dynamics for Intake Runner Tuning"
date: 2026-11-18
category: "MechE"
tags: ["fluids", "ic-engines", "cfd", "simulation"]
summary: "Modeling acoustic pressure waves and volumetric efficiency in internal combustion intake runners using 1D finite-volume conservation laws."
draft: false
pinned: false
---

Zero-dimensional engine cycle models predict bulk plenum pressure, yet they miss the single largest driver of naturally aspirated torque shape: unsteady acoustic wave propagation inside intake and exhaust runners. When an intake valve closes, the momentum of the incoming air column piles up into a compression wave that reflects back and forth along the runner at local speed of sound $a \pm u$.

If the positive pressure reflection arrives back at the intake valve just before intake valve closing (IVC), cylinder trapping mass increases well past what steady-state manifold pressure would permit.

## Governing 1D Conservation Equations

Treating the runner as a quasi-1D duct of variable cross-sectional area $A(x)$ with wall friction and heat transfer gives the Euler equations in conservative vector form:

$$
\frac{\partial}{\partial t}\begin{bmatrix} \rho A \\ \rho u A \\ \rho E A \end{bmatrix} + \frac{\partial}{\partial x}\begin{bmatrix} \rho u A \\ (\rho u^2 + p) A \\ (\rho E + p) u A \end{bmatrix} = \begin{bmatrix} 0 \\ p \frac{dA}{dx} - \frac{f}{2D}\rho u |u| A \\ \dot{q}_{\text{wall}} A \end{bmatrix}
$$

where $E = e + \frac{1}{2}u^2$ and $p = (\gamma - 1)\rho e$ closes the system for an ideal gas.

<figure>
  <svg viewBox="0 0 640 165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="1D intake runner pressure wave schematic">
    <rect x="1" y="1" width="638" height="163" fill="#ffffff" stroke="#e5e5e5" />
    <!-- Plenum -->
    <rect x="30" y="34" width="110" height="96" rx="4" fill="#fafafa" stroke="#111111" stroke-width="1.2" />
    <text x="85" y="78" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#111111">PLENUM</text>
    <text x="85" y="95" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#737373">Open End (p ≈ p₀)</text>
    <!-- Runner Duct -->
    <line x1="140" y1="62" x2="480" y2="62" stroke="#111111" stroke-width="1.4" />
    <line x1="140" y1="102" x2="480" y2="102" stroke="#111111" stroke-width="1.4" />
    <!-- Acoustic Wave Path -->
    <path d="M 160 82 Q 230 68 300 82 T 450 82" fill="none" stroke="#525252" stroke-width="1.2" stroke-dasharray="4 3" />
    <text x="310" y="50" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#525252">Length L · Speed a ± u</text>
    <text x="310" y="122" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#737373">Rarefaction → Plenum Reflection → Compression</text>
    <!-- Valve / Cylinder -->
    <rect x="480" y="34" width="130" height="96" rx="4" fill="#fafafa" stroke="#111111" stroke-width="1.2" />
    <line x1="480" y1="62" x2="480" y2="102" stroke="#111111" stroke-width="3" />
    <text x="545" y="78" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#111111">CYLINDER</text>
    <text x="545" y="95" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#737373">Valve Boundary</text>
  </svg>
  <figcaption>Figure 1 — Quasi-1D runner domain bounded by an atmospheric plenum open-end reflection and an unsteady intake valve curtain.</figcaption>
</figure>

## First-Order Acoustic Sizing Check

Before running a full method-of-characteristics or Rusanov finite-volume sweep, the target tuned engine speed $N$ (RPM) for the $k$-th harmonic reflection can be estimated from the effective acoustic length $L_{\text{eff}}$:

```python
import math

def helmholtz_tuned_length_m(rpm: float, n_harmonics: float = 3.0, temp_k: float = 310.0) -> float:
    """Estimate primary runner length (m) for intake ram-tuning harmonic."""
    gamma, R = 1.4, 287.05
    a = math.sqrt(gamma * R * temp_k)
    valve_open_deg = 240.0
    t_wave = (valve_open_deg / 360.0) * (60.0 / rpm)
    return (a * t_wave) / (2.0 * n_harmonics)
```

| Design Variable | Baseline | Tuned Spec | Impact on $\eta_v$ |
| :--- | :--- | :--- | :--- |
| Runner Length $L$ | 220 mm | 340 mm | +6.4% mid-range peak |
| Runner ID $D$ | 44 mm | 41 mm | Higher Mach inertia at 6,500 RPM |
| Plenum Volume | 1.8 L | 3.2 L | Reduced cylinder-to-cylinder crosstalk |
| CFL Safety Factor | 0.90 | 0.80 | Eliminates shock overshoot at WOT |

In practice, pairing a fast 1D solver with crank-angle-resolved valve lift profiles lets you sweep runner taper and plenum volume across the entire RPM band in seconds before committing geometry to full 3D CFD.
