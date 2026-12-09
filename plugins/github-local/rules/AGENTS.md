# GitHub Local Plugin Rules

These rules apply whenever the `github-local` plugin is enabled.

- **Default account**: The user's GitHub username is `youssefekrami919`, and their profile repository is `youssefekrami919/youssefekrami919`.
- **Preview before committing**: Always show the user a clear summary or diff of proposed file changes (especially to `youssefekrami919/youssefekrami919/README.md`) and wait for confirmation before calling `create_or_update_file` or `push_files`.
- **Conventional Commits**: Format all commit messages using Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
- **New repository hygiene**: When creating a new repository, ask whether it should be `public` or `private` if the user did not specify, and include an appropriate `.gitignore` (e.g., Python/AI or Flutter/Dart) and a clean initial `README.md`.
- **Destructive actions**: Never merge a pull request, close an issue, or overwrite/delete existing files without explicit user confirmation.
