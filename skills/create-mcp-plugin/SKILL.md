---
name: create-mcp-plugin
description: Create a plugin for a new MCP server. Interviews the user step-by-step about the service, plugin/server names, ready-made vs custom server, optional MCP App UI, safe credential storage, and bundled rules/skills, then builds and verifies the plugin under ~/.gemini/config/plugins/<name>/.
---

# Create a Plugin for a New MCP Server

Use this skill whenever the user wants to create a new local plugin powered by an MCP server (including `/create-mcp-plugin` or requests like "create a plugin for new MCP server").

Follow a structured **one-question-at-a-time** interview using `ask_question` (putting the `(Recommended)` option first), then build and verify the complete plugin bundle under `~/.gemini/config/plugins/<name>/`.

## Phase 1: Preflight Checks

1. **Check the Marketplace first** if the user already named a well-known service (call `search_marketplace` to see if an official/partner plugin already exists before building from scratch).
2. **Check existing local plugins** under `~/.gemini/config/plugins/` to avoid name collisions (names share a global namespace).
3. **Check installed runtimes** (`node --version`, `python --version`) if building a custom server.

## Phase 2: Step-by-Step Interview

Ask **one question at a time** using `ask_question` (skip a question only if the user already answered it clearly in their prompt):

1. **Purpose & Capabilities** *(skip if already specified)*:
   - What service, API, or workflow is this MCP server for, and what main actions should it perform?
2. **Plugin & Server Naming**:
   - Propose a lowercase kebab-case plugin directory/name (e.g., `<service>-local`) and a matching server key (`<service>_local`) so it doesn't collide with other servers. Let the user confirm or customize.
3. **Server Type**:
   - `(Recommended if a trusted package exists)` Ready-made MCP server (e.g., via `npx.cmd -y <package>` on Windows or `uvx`).
   - Custom MCP server built from scratch (`Node.js` with `@modelcontextprotocol/sdk`, or `Python`).
4. **Interactive UI (MCP App)**:
   - Tools only (model calls tools and replies in chat).
   - Tools + Interactive MCP App UI (inline chat / side pane / sidebar view using `@modelcontextprotocol/ext-apps`).
   - *If UI is selected*, read the `mcp-app-development` skill before implementing.
5. **Authentication & Secrets**:
   - Does the server require an API key, OAuth token, or credentials?
   - **Security rule:** NEVER ask the user to paste secrets or tokens in chat. If a secret is needed, guide them to set a Windows User environment variable (e.g., `<SERVICE>_ACCESS_TOKEN`) and verify its presence without printing its value.
6. **Bundled Rules & Skills**:
   - Ask whether to include:
     - `rules/AGENTS.md` (always-on guardrails while the plugin is enabled, e.g., preview & confirm before publishing/mutating external state, Conventional Commits, etc.).
     - `skills/<skill-name>/SKILL.md` (repeatable workflows tailored to this service).

## Phase 3: Build & Verify the Plugin

Create `~/.gemini/config/plugins/<name>/` with only the files needed:

1. **`plugin.json`**:
   - Include `name`, `displayName`, `description`, and 3 `suggestedPrompts`.
2. **`mcp_config.json`**:
   - On Windows, use `npx.cmd` (not `npx`) for npm packages, and `${PLUGIN_ROOT}/...` for local server scripts.
   - Prefix server names with the plugin name (e.g., `linkedin_local`) to avoid global collisions.
3. **Server & UI (if custom)**:
   - Implement the MCP server cleanly, handle missing credentials with a clear error message, and if UI was requested, bundle a single self-contained HTML file (`text/html;profile=mcp-app`) obeying CSP rules.
   - Verify syntax/build (e.g., `node --check` or `python -m py_compile` and build script).
4. **Rules & Skills (if requested)**:
   - Write `rules/AGENTS.md` (plain markdown, no YAML frontmatter).
   - Write `skills/<skill-name>/SKILL.md` (with `name` and `description` frontmatter).

## Phase 4: Handover & Activation

1. Provide a clickable link to manage the plugin: `[<name>](customization://<name>)`.
2. If the user added a new OS environment variable during setup, remind them to **restart Antigravity** so the spawned MCP server inherits it; otherwise tell them to toggle the plugin or refresh MCP servers.
3. Suggest a concrete first test prompt so the user can verify the new plugin right away.
