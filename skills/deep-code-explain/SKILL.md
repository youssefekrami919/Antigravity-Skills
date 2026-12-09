---
name: deep-code-explain
description: >-
  Explains code sequentially line-by-line in logical/execution order, revealing the
  thinking process behind every step, jumping across referenced files and returning,
  and breaking down any code construct (class, function, widget, property, etc.) with
  its used, required, and optional arguments. Supports Arabic (RTL with English technical
  terms) or English, and outputs either in chat or as a formatted LaTeX (.tex) file
  ready to compile to PDF. Use when the user invokes Deep-Code-Explain or asks for a
  step-by-step, line-by-line code walkthrough.
---

# Deep-Code-Explain

A structured, beginner-friendly yet thorough code walkthrough skill that explains **how** and **why** code works in exact sequential order, across files, without losing track of the flow.

## Step 1: Pre-flight Questions (Always Ask First)

Before reading or explaining the whole codebase, ask the user the following questions (using `ask_question` when appropriate):

1. **Language:** Arabic (العربية — تنسيق RTL مع الحفاظ على المصطلحات البرمجية بالإنجليزية) or English?
2. **Output Format:**
   - **Chat only** (الشرح في الشات مباشرة)
   - **PDF via LaTeX (`.tex`)** — If the user chooses `.tex`, **immediately ask which LaTeX engine** they want:
     - `XeLaTeX` (Recommended for Arabic RTL + English code)
     - `pdfLaTeX`
3. **Scope** *(only ask if the user did not already specify a file, range, or feature)*:
   - Full project from the entry point (e.g. GUI / `main`)
   - A specific single file (jumping to other files only when called, then returning)
   - A specific range or feature (e.g. from line X to Y, or a specific part)

Wait for the user's answers before generating the explanation.

## Step 2: Big-Picture Overview & Flow Diagram

Start the walkthrough with:
1. A **short, simple summary** of what the target code/project does.
2. A **quick flow/sequence diagram** showing the main files and how execution moves between them:
   - In **Chat**: use a clean `mermaid` flowchart or sequence diagram.
   - In **LaTeX**: use a `tikz` diagram or include relevant project images/graphs.

## Step 3: Sequential Line-by-Line Walkthrough

Walk through the code **in exact logical/execution order** from start to finish:

- **Explain the thinking process:** Don't just translate syntax; explain *why* this line was written at this moment and what problem it solves.
- **Keep it simple and clear:** Avoid unnecessary jargon or overly dense nesting. Keep the explanation easy to follow; only go into deeper low-level internals if the user explicitly asks for more depth.
- **Cross-file navigation with clear breadcrumbs:**
  - When a line calls or references code in another file, announce the jump clearly:
    - Arabic: `🔀 **الانتقال إلى:** \`<TargetFile>:<Line>\` — <سبب الانتقال>`
    - English: `🔀 **Jumping to:** \`<TargetFile>:<Line>\` — <reason>`
  - Explain the target code in full, then announce the return clearly:
    - Arabic: `↩️ **العودة إلى:** \`<SourceFile>:<NextLine>\``
    - English: `↩️ **Returning to:** \`<SourceFile>:<NextLine>\``

### Construct Breakdown (For Any Code Element)

Whenever you encounter a notable construct in the code (**not limited to** `Class` or `Function` — this includes `Method`, `Property`, `UI Control`/`Widget`, `Tag`, `Struct`, `Event`, `Decorator`, etc.), explain:

1. **Identity & Purpose:** What it is (`Class`, `Function`, `Widget`, etc.), what it does, and *why* it is used here.
2. **Currently Passed Arguments / Values:** Explain each argument/attribute/parameter used in this line.
3. **Required vs. Optional & Other Available Arguments:**
   - **Required (`Mandatory`):** Which arguments/parameters *must* be provided for it to work.
   - **Other Available Arguments (`Optional` / `Overloads`):** List the other parameters/options belonging to this construct and the purpose of each.
   - *Smart detail rule:* For project-defined constructs or key elements, list all parameters. For massive built-in framework/library classes (e.g., `Window`, `Control`), list the **Required** parameters, the **currently used** ones, and the **most common optional** ones—and note that the full list is available if the user wants it.

## Step 4: Formatting & Output Rules

### Arabic Formatting Rules
- Write prose in clear, natural Arabic aligned **Right-to-Left (RTL)**.
- Keep all programming and technical terms in **English** (e.g., `Class`, `Function`, `Method`, `Arguments`, `Parameters`, `GUI`, `Return`, `Namespace`, `Event`).

### LaTeX (`.tex`) Output Rules
1. Read the appropriate reference template before writing the `.tex` file:
   - For `XeLaTeX`: [latex_xelatex_template.tex](./references/latex_xelatex_template.tex)
   - For `pdfLaTeX`: [latex_pdflatex_template.tex](./references/latex_pdflatex_template.tex)
2. Always include a **Table of Contents** (`\tableofcontents`).
3. Include any **diagrams, graphs, or images** found in or relevant to the code (`\includegraphics` or `tikz`).
4. Ensure all code blocks are formatted cleanly (LTR inside `lstlisting` or `tcolorbox`).
5. **MANDATORY after creating the `.tex` file:** Always reply in chat with the exact terminal command(s) the user should run to compile the `.tex` file into a PDF (running twice so the Table of Contents is generated properly):
   - If `XeLaTeX`:
     ```powershell
     xelatex -interaction=nonstopmode "<filename>.tex"
     xelatex -interaction=nonstopmode "<filename>.tex"
     ```
   - If `pdfLaTeX`:
     ```powershell
     pdflatex -interaction=nonstopmode "<filename>.tex"
     pdflatex -interaction=nonstopmode "<filename>.tex"
     ```
