# Report Patterns, Dynamic Structure & Visual Value Gate

Use this reference during **Step 2 (Analysis)**, **Step 3 (Report Type Recommendation)**, and **Step 4 (Implementation Plan)** to tailor each report dynamically to the actual codebase—never reuse a static section list blindly.

---

## 1. Report Archetypes (Pick Best Fit + Mark `(Recommended)`)

### Pattern A: Engineering Design Doc / Feature Specification
**When to Recommend:** Software services, new product features, APIs, refactors, backend/frontend architectures, integration pipelines.
**Core Sections to Adapt:**
1. Dedicated Centered Cover Page (Title & Scope) + Executive Summary (`tldrbox`)
2. Problem Statement & Operational Context
3. Goals vs. Non-Goals (explicitly bound scope)
4. System Architecture & Component Design (with data flow / sequence diagrams)
5. Alternatives Considered & Trade-Off Analysis (comparison matrix)
6. Data Model, APIs / Interfaces & Edge Cases
7. Security, Reliability, Performance & Cost Impact
8. Testing, Rollout & Monitoring Plan

### Pattern B: Project Architecture & Delivery Report
**When to Recommend:** Completed systems, internal engineering tools, platform builds, stakeholder handoff documentation.
**Core Sections to Adapt:**
1. Dedicated Centered Cover Page (Title & Scope) + Executive Summary (`tldrbox`)
2. System Scope & Problem Solved
3. High-Level Architecture & Module Breakdown
4. Key Implementation Highlights & Engineering Optimizations
5. Verification, Testing Coverage & Known Limitations
6. Deployment, Configuration & Reproducibility Runbook
7. Next Steps / Maintenance Roadmap

### Pattern C: Experimental / Data Science & ML Report
**When to Recommend:** ML benchmarks, model comparisons, data pipelines, training/evaluation scripts, empirical research projects.
**Core Sections to Adapt:**
1. Dedicated Centered Cover Page (Title & Scope) + Executive Abstract
2. Problem Formulation & Operational Constraints (e.g., SLA, cost asymmetry)
3. Dataset, Splitting Strategy & Leakage Prevention
4. Model Architectures & Training Configuration
5. Quantitative Results (Discrimination, Latency, Statistical Significance / CIs, Business Utility)
6. Ablations, Error Analysis & Threats to Validity
7. Production Deployment & Reproducibility Guide

### Pattern D: Multi-Part Master Technical Report
**When to Recommend:** Large multi-stage projects combining both full software architecture AND multi-scale experiments (use `\part{...}` dividers cleanly with `\thispagestyle{empty}`).

---

## 2. Dynamic Visual Value Gate (No Stock Charts)

Before adding ANY figure to the Implementation Plan, verify all three checks:
1. **Project Specificity:** Does this project actually possess the underlying data/architecture for this diagram?
2. **Clarity Gain:** Does the figure explain a relationship, flow, bottleneck, or quantitative curve faster than a short paragraph or table?
3. **Real Grounding:** Are every label, edge, layer, and number directly backed by observed project code or logs?

### Tool Selection Matrix
| Visual Type | Best Tool | Output Format for LaTeX |
|---|---|---|
| Architecture, Block, Data-Flow, Sequence, State Diagrams | **TikZ** (Tier 1 default) or **Figma** (Tier 2 if rich UI/multi-board) | Inline TikZ or Vector `.pdf` / 300 DPI `.png` |
| Numerical Benchmarks, Loss/ROC/PR Curves, Latency Plots, Cost Sweeps | **Python Matplotlib** (Tier 1 default) | Vector `.pdf` (`fig.savefig(..., bbox_inches="tight")`) |
| Heatmaps / Confusion Matrices | **Python Matplotlib / Seaborn** | 300+ DPI `.png` or `.pdf` |
| UI Wireframes / User Flows | **Figma** (Tier 2 optional) -> fallback TikZ/wireframe | `.png` / `.pdf` |
| Executive Infographics / Visual Overview Cards | **Canva** (Tier 2 optional) -> fallback `tcolorbox` grid | `.pdf` / `.png` |

---

## 3. Professional Hygiene Checklist (Verify Before Planning & Delivery)
- Dedicated Page 1 Cover Page (vertically & horizontally centered Title, Subtitle, and accent rule; no metadata table, no headers/footers) followed by `\clearpage` so the Table of Contents begins on Page 2, and another `\clearpage` immediately after `\tableofcontents` so main body content always starts on a fresh page.
- Zero personal names, author placeholders, or AI tool names unless explicitly provided.
- Zero dates unless explicitly provided.
- No `\resizebox` inflating small tables—use `\fitwidth{...}` (shrinks only when table width > `\linewidth`).
- Use `booktabs` (`\toprule`, `\midrule`, `\bottomrule`), never vertical lines (`|`) in tables.
- Highlight focal summary/baseline rows with `\rowcolor{highlightgray}` and status tags with `\badgegreen` / `\badgeblue` / `\badgeamber` / `\badgered`.
- Keep all numbers 100% consistent across abstract, body prose, tables, and figures.
