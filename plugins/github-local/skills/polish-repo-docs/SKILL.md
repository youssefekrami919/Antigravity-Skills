---
name: polish-repo-docs
description: Audit an existing GitHub repository and write or improve its README.md based on its actual files.
---

# Polish Repo Docs

Use this skill when the user wants to document or improve the `README.md` of an existing GitHub repository.

## Steps
1. List the repository root and key source/config files (e.g., `pubspec.yaml`, `requirements.txt`, `pyproject.toml`, `package.json`) using `get_file_contents`.
2. Read the main entrypoints to understand features, dependencies, and how to run the project.
3. Draft a clear `README.md` covering: Overview, Features, Tech Stack, Setup & Installation, and Usage — strictly grounded in the files actually read.
4. Present the draft to the user for approval, then commit it with `create_or_update_file` (`docs: update README.md`).
