import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "dist");
fs.mkdirSync(distDir, { recursive: true });

const result = await esbuild.build({
  entryPoints: [path.join(__dirname, "src", "app.js")],
  bundle: true,
  minify: true,
  format: "esm",
  write: false,
});

const bundledJs = result.outputFiles[0].text;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>GitHub Dashboard</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 12px;
    background: var(--color-background-primary, #ffffff);
    color: var(--color-text-primary, #1f2328);
    font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
    font-size: 13px;
    line-height: 1.45;
  }
  .container { display: flex; flex-direction: column; gap: 10px; }
  .header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 12px;
    background: var(--color-background-secondary, #f6f8fa);
    border: 1px solid var(--color-border-primary, #d0d7de);
    border-radius: 8px;
  }
  .title { font-size: 15px; font-weight: 600; }
  .subtitle { font-size: 12px; color: var(--color-text-secondary, #656d76); }
  .search-row { display: flex; }
  .input {
    width: 100%; padding: 7px 10px; border-radius: 6px;
    border: 1px solid var(--color-border-primary, #d0d7de);
    background: var(--color-background-primary, #ffffff);
    color: var(--color-text-primary, #1f2328);
    font-size: 13px; outline: none;
  }
  .input:focus { border-color: var(--color-ring-primary, #0969da); }
  .grid {
    display: grid; grid-template-columns: minmax(200px, 1fr) minmax(260px, 1.4fr);
    gap: 10px; min-height: 320px;
  }
  @media (max-width: 600px) {
    .grid { grid-template-columns: 1fr; }
  }
  .repo-list, .preview {
    border: 1px solid var(--color-border-primary, #d0d7de);
    border-radius: 8px;
    background: var(--color-background-secondary, #f6f8fa);
    overflow: hidden; display: flex; flex-direction: column;
  }
  .repo-list { max-height: 420px; overflow-y: auto; }
  .repo-item {
    text-align: left; width: 100%; border: none; border-bottom: 1px solid var(--color-border-secondary, #e5e7eb);
    background: transparent; color: inherit; padding: 9px 11px; cursor: pointer;
    display: flex; flex-direction: column; gap: 3px;
  }
  .repo-item:hover { background: var(--color-background-tertiary, rgba(127,127,127,0.08)); }
  .repo-item.active {
    background: var(--color-background-info, rgba(9,105,218,0.12));
    border-left: 3px solid var(--color-ring-primary, #0969da);
  }
  .repo-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
  .repo-name { font-weight: 600; word-break: break-word; }
  .badge {
    font-size: 11px; padding: 1px 6px; border-radius: 10px;
    border: 1px solid var(--color-border-primary, #d0d7de);
    color: var(--color-text-secondary, #656d76);
  }
  .repo-desc { font-size: 12px; color: var(--color-text-secondary, #656d76); }
  .repo-meta { display: flex; gap: 10px; font-size: 11px; color: var(--color-text-tertiary, #8c959f); }
  .preview-header {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;
    padding: 8px 11px; border-bottom: 1px solid var(--color-border-primary, #d0d7de);
    background: var(--color-background-primary, #ffffff);
  }
  .preview-title { font-weight: 600; font-size: 13px; }
  .preview-actions { display: flex; gap: 6px; }
  .tabs { display: flex; gap: 6px; margin-top: 5px; }
  .tab {
    padding: 3px 9px; border-radius: 5px; font-size: 12px; cursor: pointer;
    border: 1px solid var(--color-border-primary, #d0d7de);
    background: transparent; color: var(--color-text-secondary, #656d76);
  }
  .tab.active {
    background: var(--color-background-info, rgba(9,105,218,0.12));
    color: var(--color-text-primary, #1f2328);
    border-color: var(--color-ring-primary, #0969da);
    font-weight: 600;
  }
  .breadcrumbs {
    display: flex; align-items: center; gap: 4px; flex-wrap: wrap;
    padding: 6px 11px; font-size: 12px;
    border-bottom: 1px solid var(--color-border-secondary, #e5e7eb);
    background: var(--color-background-secondary, #f6f8fa);
  }
  .crumb {
    border: none; background: transparent; padding: 1px 4px; cursor: pointer;
    color: var(--color-text-info, #0969da); font-size: 12px; border-radius: 4px;
  }
  .crumb:hover { text-decoration: underline; }
  .files-wrap { display: flex; flex-direction: column; flex: 1; overflow: hidden; }
  .file-list { max-height: 200px; overflow-y: auto; background: var(--color-background-primary, #ffffff); }
  .file-row {
    width: 100%; display: flex; justify-content: space-between; align-items: center;
    padding: 7px 11px; border: none; border-bottom: 1px solid var(--color-border-secondary, #e5e7eb);
    background: transparent; color: inherit; cursor: pointer; font-size: 12px; text-align: left;
  }
  .file-row:hover { background: var(--color-background-tertiary, rgba(127,127,127,0.08)); }
  .file-row.active { background: var(--color-background-info, rgba(9,105,218,0.12)); }
  .file-name { font-weight: 500; word-break: break-word; }
  .file-size { font-size: 11px; color: var(--color-text-tertiary, #8c959f); }
  .file-viewer { border-top: 1px solid var(--color-border-primary, #d0d7de); display: flex; flex-direction: column; flex: 1; }
  .file-viewer-head {
    padding: 5px 11px; font-size: 11px; font-weight: 600;
    background: var(--color-background-secondary, #f6f8fa);
    border-bottom: 1px solid var(--color-border-secondary, #e5e7eb);
  }
  .readme-box {
    margin: 0; padding: 11px; overflow: auto; max-height: 370px;
    white-space: pre-wrap; word-break: break-word;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 12px; background: var(--color-background-primary, #ffffff);
    flex: 1;
  }
  .btn {
    padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: 500; cursor: pointer;
    border: 1px solid var(--color-border-primary, #d0d7de);
    background: var(--color-background-primary, #ffffff);
    color: var(--color-text-primary, #1f2328);
  }
  .btn:hover { opacity: 0.9; }
  .btn.primary {
    background: var(--color-background-inverse, #1f2328);
    color: var(--color-text-inverse, #ffffff);
    border-color: transparent;
  }
  .card {
    padding: 12px; border-radius: 8px;
    border: 1px solid var(--color-border-primary, #d0d7de);
    background: var(--color-background-secondary, #f6f8fa);
  }
  .error {
    border-color: var(--color-border-danger, #cf222e);
    color: var(--color-text-danger, #cf222e);
  }
  .muted { color: var(--color-text-secondary, #656d76); }
  .pad { padding: 14px; }
</style>
</head>
<body>
  <div id="root"></div>
  <script type="module">${bundledJs}</script>
</body>
</html>
`;

fs.writeFileSync(path.join(distDir, "dashboard.html"), html, "utf8");
console.log("Built dist/dashboard.html (" + Buffer.byteLength(html, "utf8") + " bytes)");
