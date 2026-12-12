---
name: create-report
description: >-
  Creates bespoke, publication-grade professional LaTeX (.tex) technical, engineering,
  feature, or research reports tailored to the current codebase or topic. Follows an
  interactive workflow: collects user sections and language preference (English LTR or
  Arabic RTL), analyzes the real project deeply, recommends the optimal report pattern,
  opens an interactive Implementation Plan artifact for TOC review and comments, optionally
  generates architecture/executive visuals via TikZ, Matplotlib, Figma, or Canva, validates
  LaTeX syntax, and outputs the exact pdflatex or xelatex build command. Use whenever the
  user invokes Create_Report or asks to create a comprehensive professional .tex report.
---

# Create Report (`Create_Report`)

Generates a dynamic, evidence-grounded, corporate/engineering-grade LaTeX (`.tex`) report tailored specifically to the target project or feature—never a rigid boilerplate template.

---

## Core Non-Negotiable Rules

1. **Evidence-Only (Zero Fabrication):** Every file path, module name, API endpoint, metric, benchmark, and architectural behavior written in the plan or `.tex` file MUST come from files or tool output directly observed in this session. Mark unmeasured items explicitly as `[TBD: Not Yet Measured]`.
2. **No Personal Names, AI Names, or Dates (Default):** NEVER insert personal names, author names, team/AI names (e.g., `Antigravity`, `Research Team`), or dates anywhere—cover block, metadata table, headers, footers, `pdfauthor`, or `\date{}`—unless the user explicitly asks to include a specific name or date.
3. **Dynamic Architecture (No One-Size-Fits-All):** Tailor the sections, subsections, and visuals strictly to what the analyzed project actually contains.
4. **Never Compile Automatically Unless Requested:** Deliver a clean, validated `.tex` file and end your final response with the exact terminal command for the user to compile it to PDF (`pdflatex` for English, `xelatex` for Arabic).

---

## Step 1: Context-Aware Pre-Flight Questions (Before TOC Planning)

Check the user's message and active workspace first:
- **Scope:** If the target project, directory, or feature is already clear from the active workspace or user prompt, **do NOT ask for scope**. Only ask for scope if invoked in an empty context with no clear target.
- Ask the user upfront (concisely, in plain text or `ask_question` as appropriate):
  1. **Custom Sections / Requirements:** Are there any specific sections, topics, or key points you definitely want included in the report?
  2. **Language:** Do you want the report in **English (LTR)** or **Arabic (RTL with English technical terms)**?

Wait for the user's answers before generating the plan.

---

## Step 2: Deep Project & Codebase Discovery

Once the user answers Step 1:
1. Inspect the repository/workspace thoroughly (`README`, entrypoints, architecture/modules, configs, schemas, APIs, tests, logs, benchmark CSVs, git history if useful).
2. Extract real facts, design decisions, trade-offs, bottlenecks, numbers, and missing gaps.
3. Identify candidate diagrams or plots that genuinely clarify *this* project (applying the **Visual Value Gate** in [report_patterns.md](./references/report_patterns.md)—never add repetitive stock charts that do not fit the project).

---

## Step 3: Recommend Report Type (`(Recommended)`)

Using `ask_question`, present the report structure/pattern choices based on your analysis of the project, putting **`(Recommended)`** first on the best-fitting archetype with a brief justification in your accompanying text. Choose from the patterns defined in [report_patterns.md](./references/report_patterns.md), such as:
- **Engineering Design Doc / Feature Spec** (goals vs. non-goals, architecture, trade-offs, edge cases, rollout)
- **Project Architecture & Delivery Report** (executive TL;DR, system components, implementation results, operational readiness, next steps)
- **Experimental / Data Science Research Report** (problem formulation, dataset/splits, baselines, quantitative benchmarks, statistical/cost analysis, reproducibility)
- **Comprehensive Hybrid Technical Report** (for large multi-phase systems combining architecture + experiments)

Also optionally ask if the project warrants large multi-part separation (`\part{...}` dividers) vs. continuous single-level section flow (`\clearpage` only at major milestones).

---

## Step 4: Interactive Implementation Plan Loop (Tab Review with Comments)

1. Write a detailed **Implementation Plan** artifact using `write_file` in the artifact directory (`<appDataDir>\brain\<conversation-id>\implementation_plan.md`) with:
   ```json
   "ArtifactMetadata": {
     "UserFacing": true,
     "RequestFeedback": true,
     "Summary": "Proposed report TOC, cover page preview, and dynamic visuals plan for user review."
   }
   ```
2. The Implementation Plan MUST contain:
   - **Selected Report Pattern & Language** (`English LTR` or `Arabic RTL`)
   - **Cover Page Preview** (dedicated centered Page 1 Cover Page with Title & Scope subtitle — zero metadata tables, zero personal names, zero dates)
   - **Complete Table of Contents** showing every **Main Section** and **Subsection** (synthesizing your codebase discoveries + all user-requested sections from Step 1) with a 1-line summary of what each section covers
   - **Dynamic Visuals & Tables Plan**: exact proposed tables and figures, why each is valuable for *this* project, and how each figure will be generated (Tier 1: `TikZ` / `Matplotlib` Vector PDF; Tier 2 optional: `Figma` or `Canva` — see Step 5).
3. **Mandatory Review Loop:** Wait for the user's feedback or inline comments on the Implementation Plan. Whenever the user requests changes or adds comments, edit/update the **same** Implementation Plan artifact (`RequestFeedback: true`) and present it again in the tab for confirmation. Do NOT start writing the `.tex` file until the user explicitly approves/proceeds.

---

## Step 5: Generate Visuals (Tiered Native + Optional Figma/Canva)

Generate only the approved visuals from the Implementation Plan:

1. **Tier 1 (Default — Native Vector inside LaTeX / Matplotlib):**
   - Draw technical flowcharts, sequence diagrams, block architectures, and state machines directly in **TikZ** inside the `.tex` file, OR export data plots as **Vector `.pdf`** (at least 300 DPI if rasterized) via Python `matplotlib` into a `figures/` folder next to the report.
2. **Tier 2 (Optional — Figma & Canva Integration for Rich Diagrams/Visuals):**
   - For complex UI wireframes, multi-layer system boards, or custom product flows: check if `figma_figma` MCP tools are available and authenticated (`whoami`); if yes, follow the matching Figma skill (`figma-generate-diagram`, `figma-use`, etc.) and export/embed the asset; if unavailable or unauthenticated, fall back seamlessly to `TikZ` or `image-generator`.
   - For executive infographics, visual summary spreads, or report covers: check if `canva_canva` MCP tools are available and authenticated; if yes, follow `canva-agent-guide` and export/embed (`export-design` as PDF/PNG); if unavailable or unauthenticated, fall back seamlessly to `TikZ`/`tcolorbox` or `image-generator`.
   - Never let an unauthenticated external plugin block report delivery.

---

## Step 6: Write the Professional `.tex` Report

1. **Read the matching reference preamble first** (do NOT invent package combinations from scratch):
   - English (`LTR`): [preamble_en.tex](./references/preamble_en.tex)
   - Arabic (`RTL`): [preamble_ar.tex](./references/preamble_ar.tex)
2. **Apply the Unified Professional Styling System:**
   - **Dedicated Cover Page (Page 1 Only):** Vertically and horizontally centered title, concise scope subtitle, and colored accent divider (`\thispagestyle{empty}`, zero metadata tables, zero personal names, zero dates), followed by `\clearpage` so the Table of Contents begins cleanly on Page 2.
   - **Standalone Table of Contents:** Place `\tableofcontents` alone starting on Page 2, immediately followed by `\clearpage` so Section 1 always begins on a fresh page regardless of how many pages the TOC spans.
   - Suppress headers/footers on Page 1 (`\thispagestyle{empty}`) and any `\part` divider pages.
   - Semantic **`tcolorbox` callout boxes** (with high-contrast white title text on solid colored title bars):
     - `\begin{tldrbox}...\end{tldrbox}` (blue) for Executive Summary / Key Takeaways
     - `\begin{decisionbox}...\end{decisionbox}` (green) for Approved Architecture / Decisions
     - `\begin{riskbox}...\end{riskbox}` (amber/red) for Risks, Caveats, and Trade-offs
   - **Status badges** inside tables and headings: `\badgegreen{VERIFIED}`, `\badgeblue{PROPOSED}`, `\badgeamber{IN PROGRESS}`, `\badgered{RISK}`.
   - **Tables:** Use `booktabs` (`\toprule`, `\midrule`, `\bottomrule` — no vertical rules), `\rowcolor{highlightgray}` for highlighted baseline/summary rows, and wrap wide/data tables in `\fitwidth{...}` (keeps natural font size on narrow tables and shrinks only when wider than `\linewidth`).
   - **Arabic BiDi Rules (when Language = Arabic):**
     - Write clear natural Arabic prose (RTL).
     - Wrap ALL inline English technical terms, file paths, identifiers, intervals, and arrow expressions (`->`) inside `\en{...}` or `\textenglish{...}` so BiDi never flips brackets, minus signs, or arrows.
     - Wrap multi-line code listings inside `\begin{english}...\end{english}` with `lstlisting`.
3. **Output Path:** Write `<report_name>.tex` cleanly in the target project root (or user-specified output path).

---

## Step 7: Automated Pre-Delivery LaTeX Validation

Before replying to the user, ALWAYS run the bundled syntax validator on the generated `.tex` file:

```powershell
python "C:\Users\Youssef Ekrami\.gemini\config\skills\create-report\scripts\check_latex.py" "<path\to\report.tex>"
```

Verify that:
- All `\begin{...}` / `\end{...}` environments match in LIFO order.
- Brace counts `{` / `}` are balanced.
- Every `tabular` row has consistent column (`&`) counts.
- No unescaped `%` or invalid syntax errors remain.
- All `\includegraphics{...}` target files actually exist on disk.

Fix any reported errors and re-run `check_latex.py` until it exits with status 0.

---

## Step 8: Final Reply & Mandatory Compile Command

Present a concise summary with a clickable link to the generated `.tex` file, list any generated visual assets, and **ALWAYS conclude with the exact compilation command matching the chosen language** (run twice so TOC and cross-references resolve):

- **If English:**
  ```powershell
  pdflatex -interaction=nonstopmode "<report_name>.tex" ; pdflatex -interaction=nonstopmode "<report_name>.tex"
  ```

- **If Arabic (RTL):**
  ```powershell
  xelatex -interaction=nonstopmode "<report_name>.tex" ; xelatex -interaction=nonstopmode "<report_name>.tex"
  ```
