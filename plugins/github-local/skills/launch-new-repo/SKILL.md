---
name: launch-new-repo
description: Create a new GitHub repository with a tailored README.md, .gitignore, and initial project files.
---

# Launch New Repo

Use this skill when the user wants to create and initialize a new GitHub repository.

## Steps
1. Confirm the repository name, short description, primary stack (e.g., Python/AI, Flutter/Dart, Node/TS), and visibility (`public` or `private`) if any are missing.
2. Call `create_repository` on `github-local_github_local`.
3. Prepare an initial commit with `push_files` containing:
   - `README.md`: project title, short overview, tech stack, and setup/run instructions.
   - `.gitignore`: tailored to the project's language/framework.
4. Report the created repository URL to the user.
