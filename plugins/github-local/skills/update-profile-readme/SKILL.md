---
name: update-profile-readme
description: Read, update, and preview Youssef's GitHub profile README (youssefekrami919/youssefekrami919) while preserving his badge style and layout.
---

# Update Profile README

Use this skill when the user wants to update their GitHub profile `README.md` (`youssefekrami919/youssefekrami919`).

## Steps
1. Fetch the current `README.md` from `youssefekrami919/youssefekrami919` using `get_file_contents` (save the returned `sha`).
2. Inspect the existing sections (`# About Me`, `# Socials`, `# Tech Stack`, `# GitHub Stats:`) and preserve the existing `shields.io` `for-the-badge` style.
3. Apply the requested additions or fixes (for example, adding a new tech badge, updating the bio, or fixing broken links).
4. Show the user the exact proposed changes and ask for confirmation before calling `create_or_update_file` with a `docs:` commit message.
