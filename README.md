# Antigravity Skills

Personal collection of Antigravity standalone skills and plugins.

## Structure

```text
Antigravity-Skills/
├── skills/
│   ├── create-mcp-plugin/
│   ├── create-report/
│   └── deep-code-explain/
└── plugins/
    ├── demolab/
    ├── github-local/
    └── wpf-desktop/
```

## Standalone Skills (`skills/`)

- **`create-mcp-plugin`** — Interactive guide to scaffold and verify a local Antigravity plugin for a new MCP server.
- **`create-report`** — Creates bespoke, evidence-grounded professional LaTeX (`.tex`) technical and engineering reports in English (`pdfLaTeX`) or Arabic (`XeLaTeX`), featuring an interactive Implementation Plan TOC review, selective Tier 1/Tier 2 visuals (`TikZ`, `Matplotlib`, `Figma`, `Canva`), and automated validation via `check_latex.py` (see [`skills/create-report/README.md`](./skills/create-report/README.md) for MiKTeX/package setup).
- **`deep-code-explain`** — Sequential, line-by-line code walkthrough skill supporting Arabic (RTL) and English, in chat or LaTeX (`.tex`) output via `XeLaTeX` / `pdfLaTeX` templates in `references/`.

## Plugins (`plugins/`)

- **`demolab`** (*Gemini DemoLab v1.1.0*) — Creative and research skills (`deep-research`, `gemini-frontend-design`).
- **`github-local`** (*GitHub (Local)*) — Local GitHub MCP integration, repository/profile skills (`launch-new-repo`, `polish-repo-docs`, `update-profile-readme`), `rules/AGENTS.md`, and an interactive `ui-server` dashboard.
- **`wpf-desktop`** (*WPF Desktop Kit v1.0.0*) — Modern .NET WPF desktop development skills (`wpf-architecture`, `wpf-fluent-ui`, `wpf-ui-core`).

## Usage

- Copy any folder from `skills/` into `~/.gemini/config/skills/`.
- Copy any folder from `plugins/` into `~/.gemini/config/plugins/`.
- For `plugins/github-local/ui-server/`, install dependencies and build the dashboard UI before enabling:
  ```powershell
  cd plugins/github-local/ui-server
  npm install
  node build.mjs
  ```
