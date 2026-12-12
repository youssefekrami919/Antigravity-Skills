# `create-report` Skill

Creates bespoke, publication-grade professional **LaTeX (`.tex`)** technical, engineering, feature, or research reports tailored dynamically to the inspected codebase or topic—never a rigid boilerplate template.

---

## Overview & Key Capabilities

- **Context-Aware Scoping:** Collects optional custom user sections and target language (**English LTR** or **Arabic RTL with English technical terms**), then inspects the real codebase (`README`, modules, configs, schemas, logs, benchmarks) before designing the outline.
- **Interactive Implementation Plan Loop:** Recommends the best-fitting report archetype (`Engineering Design Doc`, `Project Architecture & Delivery Report`, `Experimental / Data Science Report`, or `Multi-Part Master Technical Report`), opens a full Table of Contents and visuals plan in an interactive review artifact, and iterates on user comments before generating any `.tex` or figures.
- **Unified Design System (`EN` & `AR`):**
  - Dedicated centered **Cover Page** (Page 1 only, zero metadata tables, zero personal names or dates by default).
  - Standalone **Table of Contents** starting on Page 2, automatically breaking to a clean page before Section 1 begins.
  - High-contrast semantic **`tcolorbox` callouts** (`tldrbox`, `decisionbox`, `riskbox`) with crisp white titles on colored bars.
  - `booktabs` tables with `\fitwidth` overflow protection, `\rowcolor{highlightgray}` emphasis, and inline status badges (`VERIFIED`, `ACTIVE`, `PROPOSED`, `RISK`).
  - Full **Arabic RTL BiDi protection** (`\en{}`, `\code{}`, and `\begin{english}...\end{english}` for `lstlisting` and `TikZ`).
- **Tiered Visual Pipeline (Visual Value Gate):**
  - **Tier 1 (Built-in Vector):** Inline `TikZ` architecture/workflow diagrams and Python `Matplotlib` vector `.pdf` charts.
  - **Tier 2 (Optional MCP Plugins):** `Figma` diagrams (`figma_figma`) and `Canva` executive infographics (`canva_canva`) with automatic fallback to Tier 1 if unavailable.
- **Pre-Delivery Validation:** Bundled `scripts/check_latex.py` verifies environment LIFO balance, curly brace matching, `\multicolumn`-aware table column consistency, `\includegraphics` file existence, and leftover placeholder tokens before delivering the final `pdflatex` or `xelatex` double-pass build command.

---

## Directory Structure

```text
create-report/
├── README.md                    # Setup, prerequisites, and usage documentation
├── SKILL.md                     # Full 8-step interactive agent workflow & guardrails
├── references/
│   ├── preamble_en.tex          # English LTR LaTeX preamble (pdflatex)
│   ├── preamble_ar.tex          # Arabic RTL LaTeX preamble (xelatex + polyglossia + bidi)
│   └── report_patterns.md       # Report archetypes, Visual Value Gate & hygiene checklist
└── scripts/
    └── check_latex.py           # Automated pre-delivery .tex structural & asset validator
```

---

## Prerequisites & Dependencies

### 1. LaTeX Distribution (Required for PDF Compilation)
- **Windows (Recommended):** Install **[MiKTeX](https://miktex.org/download)**.
  - During setup or in **MiKTeX Console -> Settings**, enable **"Install missing packages on-the-fly: Yes"** so required `.sty` packages download automatically on first compile.
  - Alternatively, install the packages listed below manually via **MiKTeX Console -> Packages**.
- **Linux / macOS:** Install **TeX Live** (`texlive-full` on Debian/Ubuntu, or `mactex` on macOS).

### 2. Required LaTeX Packages

| Scope | Packages Used |
|---|---|
| **Shared (EN & AR)** | `geometry`, `amsmath`, `amssymb`, `amsfonts`, `graphicx`, `booktabs`, `multirow`, `array`, `colortbl`, `float`, `caption`, `enumitem`, `tikz` (`arrows.meta`, `positioning`, `shapes.geometric`, `fit`, `calc`), `listings`, `tcolorbox` (`[most]`), `fancyhdr`, `xcolor`, `url`, `hyperref` |
| **English Only (`pdflatex`)** | `inputenc` (`utf8`), `fontenc` (`T1`), `lmodern`, `microtype` (`expansion=false`) |
| **Arabic Only (`xelatex`)** | `polyglossia` (with `bidi`) |

> **Note on Arabic System Fonts (`preamble_ar.tex`):**  
> `preamble_ar.tex` uses Windows system fonts via `fontspec`/`polyglossia`: **`Arial`** (`\arabicfont`), **`Segoe UI`** (`\englishfont`), and **`Consolas`** (`\setmonofont`). On Linux or macOS, update lines 40–42 of `references/preamble_ar.tex` to locally installed Arabic/sans/monospace fonts (for example, `Amiri` or `Noto Naskh Arabic` and `DejaVu Sans Mono`).

### 3. Python Environment
- **Python 3.8+** available as `python` on your system `PATH`.
- **`scripts/check_latex.py`:** Uses the Python standard library only (`os`, `re`, `sys`) — **no third-party `pip` packages needed**.
- **Optional (for Tier 1 Quantitative Charts):** Install `matplotlib` and `numpy` if generating vector `.pdf` data plots:
  ```powershell
  pip install matplotlib numpy
  ```

### 4. Optional External MCP Integrations (Tier 2 Visuals)
- **Figma MCP (`figma_figma`):** Used optionally for system architecture boards / FigJam diagrams.
- **Canva MCP (`canva_canva`):** Used optionally for executive infographics and visual summary cards.
- Both integrations are **strictly optional**; if neither server is installed or authenticated, the skill falls back cleanly to `TikZ` and `tcolorbox` layouts.

---

## Installation

Copy the `create-report/` folder into your Antigravity skills directory:

```powershell
# Windows PowerShell
Copy-Item -Recurse -Force ".\skills\create-report" "$env:USERPROFILE\.gemini\config\skills\create-report"
```

```bash
# macOS / Linux
cp -r ./skills/create-report ~/.gemini/config/skills/create-report
```

---

## Usage & Compilation Commands

Invoke the skill in chat by requesting a technical report or running `/create-report` (or `Create_Report`) on your active project.

After the `.tex` file is generated and validated with `check_latex.py`:

```powershell
# Pre-delivery syntax & asset validation
python "$env:USERPROFILE\.gemini\config\skills\create-report\scripts\check_latex.py" "path\to\report.tex"
```

Run the matching compiler **twice** so the Table of Contents and cross-references resolve properly:

- **English (LTR) — `pdflatex`:**
  ```powershell
  pdflatex -interaction=nonstopmode "report.tex" ; pdflatex -interaction=nonstopmode "report.tex"
  ```

- **Arabic (RTL) — `xelatex`:**
  ```powershell
  xelatex -interaction=nonstopmode "report.tex" ; xelatex -interaction=nonstopmode "report.tex"
  ```
