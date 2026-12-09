# GitHub (Local) Plugin

Connects Antigravity to GitHub using local MCP servers, built-in guardrails (`rules/AGENTS.md`), workflow skills, and an interactive MCP App dashboard (`ui-server`).

## Contents

- `plugin.json` — Plugin metadata and suggested prompts.
- `mcp_config.json` — Defines two MCP servers:
  - `github_local`: Runs `npx.cmd -y @modelcontextprotocol/server-github` for GitHub API operations (repos, files, branches, issues, PRs, search).
  - `github_local_ui`: Runs `node ${PLUGIN_ROOT}/ui-server/server.mjs` for the interactive GitHub Dashboard (`open_github_dashboard`) and `list_collaborator_repos`.
- `rules/AGENTS.md` — Always-on rules enforced whenever this plugin is enabled.
- `skills/` — Workflow skills:
  - `launch-new-repo`: Initialize a new GitHub repository with `README.md` and `.gitignore`.
  - `polish-repo-docs`: Audit a repo and draft/update its `README.md`.
  - `update-profile-readme`: Safely update `youssefekrami919/youssefekrami919/README.md`.
- `ui-server/` — Node.js MCP App server (`package.json`, `build.mjs`, `server.mjs`, `src/app.js`).

## Installation & Setup

1. **Copy the plugin folder** into your Antigravity plugins directory:
   - Windows: `%USERPROFILE%\.gemini\config\plugins\github-local`
   - macOS / Linux: `~/.gemini/config/plugins/github-local`

2. **Prerequisites**:
   - **Node.js >= 20** and `npm` / `npx`.
   - **Platform note (`mcp_config.json`)**: Currently configured for Windows using `npx.cmd`. On macOS or Linux, change `"command": "npx.cmd"` to `"command": "npx"`.

3. **Install dependencies and build `ui-server`** (required, because `node_modules/` and `dist/` are excluded via `.gitignore`):
   ```powershell
   cd ui-server
   npm install
   node build.mjs
   ```
   `build.mjs` bundles `src/app.js` with `esbuild` into `dist/dashboard.html`, which `server.mjs` reads at runtime (can be overridden with `GITHUB_UI_HTML`).

4. **Configure authentication (`GITHUB_PERSONAL_ACCESS_TOKEN`)**:
   - Both `github_local` and `github_local_ui` read `GITHUB_PERSONAL_ACCESS_TOKEN` from the OS environment.
   - Set it as a **User environment variable** (never hardcode tokens in `mcp_config.json`), then **restart Antigravity** so the spawned MCP servers inherit it.

5. **Enable & Verify**:
   - Enable `github-local` in the Antigravity Plugins Manager and refresh MCP servers if needed.
   - Test with a prompt such as `"Show my GitHub repositories"`.

## Important Notes for Agents

- **Follow `rules/AGENTS.md`**:
  - Always preview a clear summary or diff and wait for explicit user confirmation before calling `create_or_update_file` or `push_files`.
  - Use Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
  - Ask for `public` vs `private` when creating a new repo if unspecified, and include `.gitignore` + `README.md`.
  - Never merge PRs, close issues, or overwrite/delete files without explicit user confirmation.
- **Tool namespaces**: Inside Antigravity, the servers expose tools under `github-local_github_local` and `github-local_github_local_ui`.
- **Empty repository gotcha**: If `create_repository` creates an empty repo and `push_files` fails with `Conflict: Git Repository is empty.`, create the first file (e.g., `README.md`) via `create_or_update_file` on `main` first to initialize the branch, then run `push_files`.
- **Account customization**: `rules/AGENTS.md` and `skills/update-profile-readme/SKILL.md` default to `youssefekrami919`. Update those if deploying for a different GitHub account.
