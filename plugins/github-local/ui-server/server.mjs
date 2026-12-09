import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { z } from "zod";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_URI = "ui://github-local/dashboard.html";

function getToken() {
  return process.env.GITHUB_PERSONAL_ACCESS_TOKEN || "";
}

async function ghFetch(apiPath) {
  const token = getToken();
  if (!token) {
    throw new Error("GITHUB_PERSONAL_ACCESS_TOKEN is not set in the environment.");
  }
  const res = await fetch(`https://api.github.com${apiPath}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "github-local-ui-mcp",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function loadDashboardData() {
  try {
    const [user, repos] = await Promise.all([
      ghFetch("/user"),
      ghFetch("/user/repos?sort=updated&per_page=20&affiliation=owner,collaborator"),
    ]);
    return {
      user: {
        login: user.login,
        name: user.name,
        public_repos: user.public_repos,
        followers: user.followers,
      },
      repos: repos.map((r) => ({
        name: r.name,
        full_name: r.full_name,
        private: r.private,
        description: r.description,
        language: r.language,
        stargazers_count: r.stargazers_count,
        html_url: r.html_url,
      })),
    };
  } catch (err) {
    return { error: err?.message || String(err) };
  }
}

const server = new McpServer({
  name: "github-local-ui",
  version: "1.0.0",
});

registerAppResource(
  server,
  "GitHub Dashboard UI",
  APP_URI,
  {
    description: "Interactive GitHub repositories and README preview dashboard",
    _meta: { ui: { prefersBorder: false } },
  },
  async () => {
    const htmlPath =
      process.env.GITHUB_UI_HTML || path.join(__dirname, "dist", "dashboard.html");
    const text = fs.readFileSync(htmlPath, "utf8");
    return {
      contents: [
        {
          uri: APP_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text,
        },
      ],
    };
  }
);

registerAppTool(
  server,
  "open_github_dashboard",
  {
    title: "GitHub",
    description:
      "Open an interactive GitHub Dashboard showing repositories, file trees, and README/file previews.",
    inputSchema: {
      filter: z.string().optional().describe("Optional initial repo filter"),
      owner: z.string().optional().describe("Optional repo owner to pre-select"),
      repo: z.string().optional().describe("Optional repo name to pre-select"),
    },
    _meta: {
      ui: { resourceUri: APP_URI },
      "com.google.antigravity/ui": {
        entrypoints: [
          { type: "aux_pane", title: "GitHub" },
          { type: "global", title: "GitHub" },
        ],
      },
    },
  },
  async ({ owner, repo } = {}) => {
    const data = await loadDashboardData();
    if (data.error) {
      return {
        content: [{ type: "text", text: `GitHub Dashboard error: ${data.error}` }],
        structuredContent: data,
      };
    }
    if (owner && repo) {
      data.initialRepo = `${owner}/${repo}`;
    }
    return {
      content: [
        {
          type: "text",
          text: owner && repo
            ? `Opened GitHub dashboard for ${owner}/${repo}.`
            : `Loaded GitHub dashboard for @${data.user.login} (${data.repos.length} repositories).`,
        },
      ],
      structuredContent: data,
    };
  }
);

server.registerTool(
  "app_get_repo_tree",
  {
    description: "List files and directories in a repository path (app-only).",
    inputSchema: {
      owner: z.string(),
      repo: z.string(),
      path: z.string().optional(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ owner, repo, path: dirPath = "" }) => {
    const cleanPath = dirPath.replace(/^\/+|\/+$/g, "");
    const encodedPath = cleanPath
      ? "/" + cleanPath.split("/").map(encodeURIComponent).join("/")
      : "";
    const items = await ghFetch(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents${encodedPath}`
    );
    const list = Array.isArray(items) ? items : [items];
    const entries = list
      .map((item) => ({
        name: item.name,
        path: item.path,
        type: item.type,
        size: item.size ?? 0,
        html_url: item.html_url,
      }))
      .sort((a, b) => {
        if (a.type === b.type) return a.name.localeCompare(b.name);
        return a.type === "dir" ? -1 : 1;
      });
    return {
      content: [{ type: "text", text: `Listed ${entries.length} entries` }],
      structuredContent: { path: cleanPath, entries },
    };
  }
);

server.registerTool(
  "app_get_file_content",
  {
    description: "Fetch text content of a file in a repository (app-only).",
    inputSchema: {
      owner: z.string(),
      repo: z.string(),
      path: z.string(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ owner, repo, path: filePath }) => {
    const encodedPath = filePath.split("/").map(encodeURIComponent).join("/");
    const data = await ghFetch(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`
    );
    const content = data?.content
      ? Buffer.from(data.content, "base64").toString("utf8")
      : "";
    return {
      content: [{ type: "text", text: `Loaded ${filePath}` }],
      structuredContent: { path: filePath, content },
    };
  }
);

server.registerTool(
  "app_refresh_dashboard",
  {
    description: "Refresh GitHub dashboard data (app-only).",
    inputSchema: {},
    _meta: { ui: { visibility: ["app"] } },
  },
  async () => {
    const data = await loadDashboardData();
    return {
      content: [{ type: "text", text: "Refreshed" }],
      structuredContent: data,
    };
  }
);

server.registerTool(
  "app_get_readme",
  {
    description: "Fetch README.md for a repository (app-only).",
    inputSchema: {
      owner: z.string(),
      repo: z.string(),
    },
    _meta: { ui: { visibility: ["app"] } },
  },
  async ({ owner, repo }) => {
    try {
      const data = await ghFetch(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`
      );
      const readme = data?.content
        ? Buffer.from(data.content, "base64").toString("utf8")
        : "";
      return {
        content: [{ type: "text", text: `Loaded README for ${owner}/${repo}` }],
        structuredContent: { readme },
      };
    } catch {
      return {
        content: [{ type: "text", text: `No README found for ${owner}/${repo}` }],
        structuredContent: { readme: "" },
      };
    }
  }
);

server.registerTool(
  "list_collaborator_repos",
  {
    title: "List Collaborator & Invited Repos",
    description:
      "List repositories where the authenticated user is a collaborator (not owner) and any pending repository invitations.",
    inputSchema: {},
  },
  async () => {
    const collab = await ghFetch(
      "/user/repos?affiliation=collaborator&sort=updated&per_page=100"
    );
    const collaboratorRepos = collab.map((r) => ({
      full_name: r.full_name,
      owner: r.owner?.login,
      private: r.private,
      permissions: r.permissions,
      html_url: r.html_url,
      updated_at: r.updated_at,
    }));

    let pendingInvitations = [];
    let invitationsError = null;
    try {
      const invites = await ghFetch("/user/repository_invitations?per_page=100");
      pendingInvitations = invites.map((inv) => ({
        id: inv.id,
        repository: inv.repository?.full_name,
        inviter: inv.inviter?.login,
        permissions: inv.permissions,
        created_at: inv.created_at,
        html_url: inv.html_url,
      }));
    } catch (err) {
      invitationsError = err?.message || String(err);
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              collaboratorCount: collaboratorRepos.length,
              collaboratorRepos,
              pendingInvitationsCount: pendingInvitations.length,
              pendingInvitations,
              ...(invitationsError ? { invitationsError } : {}),
            },
            null,
            2
          ),
        },
      ],
      structuredContent: {
        collaboratorRepos,
        pendingInvitations,
        invitationsError,
      },
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
