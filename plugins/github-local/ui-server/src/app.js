import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from "@modelcontextprotocol/ext-apps";

const app = new App({ name: "GitHub Dashboard", version: "1.0.0" }, {});

const state = {
  user: null,
  repos: [],
  filter: "",
  selectedRepo: null,
  activeTab: "files",
  currentPath: "",
  entries: [],
  treeLoading: false,
  selectedFile: null,
  fileContent: "",
  fileLoading: false,
  readmeText: "",
  readmeLoading: false,
  error: null,
  capabilities: null,
};

const root = document.getElementById("root");

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function renderRightPane(canMessage, canOpenLink) {
  if (!state.selectedRepo) {
    return `<div class="muted pad">Select a repository to browse its files and README.</div>`;
  }

  const header = `
    <div class="preview-header">
      <div>
        <div class="preview-title">${escapeHtml(state.selectedRepo.full_name)}</div>
        <div class="tabs">
          <button class="tab ${state.activeTab === "files" ? "active" : ""}" data-tab="files">Files</button>
          <button class="tab ${state.activeTab === "readme" ? "active" : ""}" data-tab="readme">README</button>
        </div>
      </div>
      <div class="preview-actions">
        ${canOpenLink ? `<button id="open-link-btn" class="btn secondary">Open on GitHub</button>` : ""}
        ${canMessage ? `<button id="polish-btn" class="btn primary">Polish README</button>` : ""}
      </div>
    </div>
  `;

  if (state.activeTab === "readme") {
    return `${header}<pre class="readme-box">${
      state.readmeLoading
        ? "Loading README.md..."
        : escapeHtml(state.readmeText || "No README.md found in this repository.")
    }</pre>`;
  }

  const parts = state.currentPath ? state.currentPath.split("/") : [];
  const breadcrumbs = [
    `<button class="crumb" data-path="">root</button>`,
    ...parts.map((p, idx) => {
      const sub = parts.slice(0, idx + 1).join("/");
      return `<span>/</span><button class="crumb" data-path="${escapeHtml(sub)}">${escapeHtml(p)}</button>`;
    }),
  ].join(" ");

  const fileListHtml = state.treeLoading
    ? `<div class="muted pad">Loading files...</div>`
    : state.entries.length === 0
      ? `<div class="muted pad">Empty directory.</div>`
      : state.entries
          .map(
            (e) => `
          <button class="file-row ${state.selectedFile === e.path ? "active" : ""}" data-path="${escapeHtml(e.path)}" data-type="${escapeHtml(e.type)}">
            <span class="file-name">${e.type === "dir" ? "📁" : "📄"} ${escapeHtml(e.name)}</span>
            <span class="file-size">${e.type === "dir" ? "dir" : formatSize(e.size)}</span>
          </button>`
          )
          .join("");

  const filePreviewHtml = state.selectedFile
    ? `<div class="file-viewer">
         <div class="file-viewer-head">${escapeHtml(state.selectedFile)}</div>
         <pre class="readme-box">${state.fileLoading ? "Loading file..." : escapeHtml(state.fileContent)}</pre>
       </div>`
    : "";

  return `
    ${header}
    <div class="breadcrumbs">${breadcrumbs}</div>
    <div class="files-wrap">
      <div class="file-list">${fileListHtml}</div>
      ${filePreviewHtml}
    </div>
  `;
}

function render() {
  if (state.error) {
    root.innerHTML = `<div class="card error"><strong>Error:</strong> ${escapeHtml(state.error)}</div>`;
    return;
  }
  if (!state.user) {
    root.innerHTML = `<div class="card muted">Loading GitHub dashboard...</div>`;
    return;
  }

  const query = state.filter.trim().toLowerCase();
  const filteredRepos = state.repos.filter(
    (r) =>
      r.full_name.toLowerCase().includes(query) ||
      (r.language || "").toLowerCase().includes(query) ||
      (r.description || "").toLowerCase().includes(query)
  );

  const canMessage = Boolean(state.capabilities?.message);
  const canOpenLink = Boolean(state.capabilities?.openLinks);

  root.innerHTML = `
    <div class="container">
      <header class="header">
        <div>
          <div class="title">${escapeHtml(state.user.name || state.user.login)}</div>
          <div class="subtitle">@${escapeHtml(state.user.login)} · ${state.repos.length} loaded repos</div>
        </div>
        <button id="refresh-btn" class="btn">Refresh</button>
      </header>

      <div class="search-row">
        <input id="filter-input" class="input" type="text" placeholder="Filter repositories by name, owner, language..." value="${escapeHtml(state.filter)}" />
      </div>

      <div class="grid">
        <section class="repo-list">
          ${
            filteredRepos.length === 0
              ? `<div class="muted pad">No repositories match "${escapeHtml(state.filter)}".</div>`
              : filteredRepos
                  .map(
                    (r) => `
                <button class="repo-item ${state.selectedRepo?.full_name === r.full_name ? "active" : ""}" data-full="${escapeHtml(r.full_name)}">
                  <div class="repo-top">
                    <span class="repo-name">${escapeHtml(r.full_name)}</span>
                    <span class="badge">${r.private ? "Private" : "Public"}</span>
                  </div>
                  ${r.description ? `<div class="repo-desc">${escapeHtml(r.description)}</div>` : ""}
                  <div class="repo-meta">
                    ${r.language ? `<span>${escapeHtml(r.language)}</span>` : ""}
                    <span>★ ${r.stargazers_count ?? 0}</span>
                  </div>
                </button>`
                  )
                  .join("")
          }
        </section>

        <section class="preview">${renderRightPane(canMessage, canOpenLink)}</section>
      </div>
    </div>
  `;

  document.getElementById("refresh-btn")?.addEventListener("click", refreshDashboard);
  const filterInput = document.getElementById("filter-input");
  if (filterInput) {
    filterInput.addEventListener("input", (e) => {
      state.filter = e.target.value;
      render();
      const el = document.getElementById("filter-input");
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });
  }

  document.querySelectorAll(".repo-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const full = btn.getAttribute("data-full");
      const repo = state.repos.find((r) => r.full_name === full);
      if (repo) selectRepo(repo);
    });
  });

  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.getAttribute("data-tab");
      if (tab && tab !== state.activeTab) {
        state.activeTab = tab;
        if (tab === "readme" && !state.readmeText && !state.readmeLoading) {
          loadReadme(state.selectedRepo);
        } else {
          render();
        }
      }
    });
  });

  document.querySelectorAll(".crumb").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-path") || "";
      loadTree(state.selectedRepo, p);
    });
  });

  document.querySelectorAll(".file-row").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-path");
      const t = btn.getAttribute("data-type");
      if (t === "dir") {
        loadTree(state.selectedRepo, p);
      } else if (p) {
        loadFile(state.selectedRepo, p);
      }
    });
  });

  document.getElementById("open-link-btn")?.addEventListener("click", () => {
    if (state.selectedRepo?.html_url) {
      app.openLink({ url: state.selectedRepo.html_url });
    }
  });

  document.getElementById("polish-btn")?.addEventListener("click", () => {
    if (!state.selectedRepo) return;
    app.sendMessage({
      role: "user",
      content: [
        {
          type: "text",
          text: `Use the polish-repo-docs skill to inspect ${state.selectedRepo.full_name} and propose an improved README.md.`,
        },
      ],
    });
  });
}

async function loadTree(repo, dirPath = "") {
  if (!repo) return;
  state.currentPath = dirPath;
  state.selectedFile = null;
  state.fileContent = "";
  state.treeLoading = true;
  render();
  try {
    const [owner, name] = repo.full_name.split("/");
    const res = await app.callServerTool({
      name: "app_get_repo_tree",
      arguments: { owner, repo: name, path: dirPath },
    });
    state.entries = res?.structuredContent?.entries ?? [];
  } catch (err) {
    state.entries = [];
    state.fileContent = `Failed to load files: ${err?.message || err}`;
  } finally {
    state.treeLoading = false;
    render();
  }
}

async function loadFile(repo, filePath) {
  if (!repo) return;
  state.selectedFile = filePath;
  state.fileLoading = true;
  state.fileContent = "";
  render();
  try {
    const [owner, name] = repo.full_name.split("/");
    const res = await app.callServerTool({
      name: "app_get_file_content",
      arguments: { owner, repo: name, path: filePath },
    });
    state.fileContent = res?.structuredContent?.content ?? "";
  } catch (err) {
    state.fileContent = `Failed to load file: ${err?.message || err}`;
  } finally {
    state.fileLoading = false;
    render();
  }
}

async function loadReadme(repo) {
  if (!repo) return;
  state.readmeLoading = true;
  state.readmeText = "";
  render();
  try {
    const [owner, name] = repo.full_name.split("/");
    const res = await app.callServerTool({
      name: "app_get_readme",
      arguments: { owner, repo: name },
    });
    state.readmeText = res?.structuredContent?.readme ?? "";
  } catch (err) {
    state.readmeText = `Failed to load README: ${err?.message || err}`;
  } finally {
    state.readmeLoading = false;
    render();
  }
}

async function selectRepo(repo) {
  state.selectedRepo = repo;
  state.activeTab = "files";
  state.readmeText = "";
  await loadTree(repo, "");
}

async function refreshDashboard() {
  try {
    state.error = null;
    const res = await app.callServerTool({
      name: "app_refresh_dashboard",
      arguments: {},
    });
    if (res?.structuredContent) {
      applyData(res.structuredContent);
    }
  } catch (err) {
    state.error = err?.message || String(err);
    render();
  }
}

function applyData(data) {
  if (!data) return;
  if (data.error) {
    state.error = data.error;
    render();
    return;
  }
  state.error = null;
  state.user = data.user || null;
  state.repos = Array.isArray(data.repos) ? data.repos : [];
  if (data.initialRepo) {
    const match = state.repos.find(
      (r) => r.full_name.toLowerCase() === data.initialRepo.toLowerCase()
    );
    if (match) {
      selectRepo(match);
      return;
    }
  }
  if (!state.selectedRepo && state.repos.length > 0) {
    const profileRepo = state.repos.find(
      (r) => state.user && r.name.toLowerCase() === state.user.login.toLowerCase()
    );
    selectRepo(profileRepo || state.repos[0]);
    return;
  }
  render();
}

app.ontoolinput = () => {
  render();
};
app.ontoolresult = (result) => {
  applyData(result?.structuredContent);
};
app.ontoolcancelled = () => {
  state.error = "Tool execution was cancelled.";
  render();
};
app.onhostcontextchanged = (ctx) => {
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
};

await app.connect();
state.capabilities = app.getHostCapabilities();
const ctx = app.getHostContext();
if (ctx?.theme) applyDocumentTheme(ctx.theme);
if (ctx?.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
render();
