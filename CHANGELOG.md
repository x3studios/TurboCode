# Changelog

## 0.3.0 — 2026-12-27

### Added
- Git source control panel with repository status, current branch, local branch switching/creation, changed-file diffs, stage/unstage, stage all, commit, pull and push.
- Explicit confirmation for Git branch switches, commits, pulls, pushes and repository initialisation. Git operations use argument arrays rather than shell command concatenation.
- Project-wide text search with path/line previews and click-to-open editor navigation. Search ignores dependency/build folders, private credential directories (including `.terraform` and `.pulumi`), symlinks, large files, binary files and known credential filenames while retaining useful dotfiles such as `.gitignore`, `.github` and `.vscode`.
- Monaco completion suggestions for up to 150 project file paths plus common coding snippets in supported languages.
- Sequential agent task queue with per-task status and the model route captured at enqueue time.
- Multi-file `apply_patch` agent tool that presents one approval screen for up to 20 files, preserves backups, rejects stale previews and rolls back applied files if a later write fails.
- Optimistic concurrency protection for single-file AI writes and editor saves, with confirmation before overwriting newer on-disk content. Clean editor tabs refresh after agent tasks; unsaved buffers are retained.
- Stronger workspace protection: editor/agent file operations refuse symbolic links; the agent cannot read or write TurboCode's internal store, common credential files or private credential directories.
- Git status tool for the coding agent.

### Changed
- Updated desktop version to 0.3.0.
- Updated the setup and project documentation to cover source control, project search, editor completions, queued tasks and multi-file patch review.
- Switched the Qwen3.8 27B GGUF preset to the upstream `ggml-org/Qwen3.8-27B-GGUF` repository.
- The agent is instructed to group related changes into one `apply_patch` request instead of generating disconnected single-file approvals.

### Safety and limitations
- Git remote actions are user-initiated and require a confirmation prompt. Credentials remain managed by the user's Git credential helper.
- Search excludes common secret filenames/private credential directories and never follows symbolic links. Useful hidden project configuration such as `.gitignore`, `.github` and `.vscode` is visible/searchable.
- Multi-file patches are limited to 20 files, 1 MB per file and 5 MB total proposed content; the total review diff is capped at 500 KB.
- Editor completions provide project paths and basic snippets; they do not replace TypeScript/Python language servers.
- Full Windows packaging and runtime testing remain dependent on a Windows build environment.

## 0.2.1 — 2026-12-27

### Added
- Complete setup tutorial for Windows, Oracle Cloud, Ollama, the HTTPS relay and Kaggle GPU notebooks.
- Detailed uninstall guide documenting what is removed and what is intentionally preserved.
- Windows full-uninstall script with optional default-workspace, Kaggle-kernel and Kaggle-credentials removal.
- Oracle relay teardown script with separately confirmed Ollama and model-store removal options.
- Kaggle notebook cleanup helper.
- PowerShell diagnostics script for local tools, Kaggle auth presence and optional Oracle health checks.
- In-app setup guide shortcut in the welcome screen and top bar.
- Packaged setup documentation and maintenance scripts as application resources.
- NSIS uninstall prompt to remove TurboCode app settings/cache without deleting projects or workspaces.

### Changed
- Updated desktop and relay version to 0.2.1.
- Kaggle setup accepts Python 3.11+ and supports the current CLI's OAuth login as well as token-file authentication.
- Replaced the old Node.js 20+ setup requirement with Node.js 22 LTS or newer.
- Documented current Ollama model package-size ranges and made clear that weights need additional runtime/context memory.

### Safety and data-retention defaults
- Windows uninstall preserves the default and custom workspaces unless explicitly requested.
- Kaggle credentials and the remote Kaggle notebook are kept unless explicitly requested for deletion.
- Oracle uninstall removes the TurboCode relay and its secret, but retains Ollama, models, Nginx, DNS, TLS and cloud resources unless selected separately.

## 0.2.0 — 2026-12-27

### Added
- Persistent PowerShell (Windows) / Bash (Linux and macOS) shell process. Commands now share process state instead of launching a fresh shell for every command.
- Streaming OpenAI-compatible chat completions with incremental agent text in the chat panel.
- Server-Sent Event forwarding in the Oracle relay for streaming Oracle responses.
- Unified diff review for every agent file creation or modification before the write is applied.
- Optional Kaggle auto-recovery after a previously active GPU session stops heartbeating, with up to three retry attempts and increasing delay.
- UI status for Kaggle automatic recovery and an auto-reconnect setting.

### Changed
- Updated application and Oracle relay version to 0.2.0.
- The terminal follows the selected workspace when a different project folder is opened.
- Existing-file backups remain enabled and are created only after the diff is approved.

### Notes
- The persistent terminal uses piped standard input/output rather than a native pseudo-terminal. Some TTY-dependent full-screen programs may not behave correctly.
- A Windows installer was not generated in the original 0.2.0 environment. Install dependencies on Windows and run `npm run build:win` to package it.
