# TurboCode 0.3.0

> **Website:** https://x3studios.github.io/TurboCode/  ·  **Repository:** https://github.com/x3studios/TurboCode

TurboCode is a Windows-first AI coding workspace inspired by OpenCode's workflow. It gives you one desktop interface for project files, a Monaco code editor, an agent chat, a persistent shell and two model routes:

- **Oracle** — an always-available small model served by Ollama on your own Ubuntu VM.
- **Kaggle GPU** — an on-demand larger GGUF model served from a Kaggle notebook, with a temporary Cloudflare Tunnel and endpoint registration through your Oracle relay.

## Start here

**New installation:** read [docs/SETUP-GUIDE.md](docs/SETUP-GUIDE.md). It covers Windows installation, Oracle VM setup, Ollama, HTTPS relay configuration, Kaggle authentication, notebook secrets, model selection, testing and troubleshooting.

**Uninstall:** read [docs/UNINSTALL.md](docs/UNINSTALL.md), or run scripts/full-uninstall.ps1 for Windows and scripts/uninstall-oracle.sh for the Oracle relay.

**Diagnostics:** run scripts/doctor.ps1 in PowerShell to check installed tools and optionally test your Oracle relay:

```powershell
.\scripts\doctor.ps1 -OracleUrl "https://oracle.example"
```

## Quick start from source

Requirements: Windows 10/11 x64 and Node.js 22 LTS or newer. Git for Windows is recommended. Python 3.11+ and the Kaggle CLI are only needed for the Kaggle GPU route.

```powershell
npm install
npm run dev
```

Build a native Windows installer on Windows:

```powershell
npm run typecheck
npm run build:win
```

The generated NSIS installer is written to release/. During normal Windows uninstall it offers to remove TurboCode's local settings/cache while preserving workspaces and projects. The full PowerShell uninstaller also handles optional workspace, Kaggle kernel and credential removal.

## Architecture

| Component | Responsibility |
|---|---|
| Electron + React | Desktop app and secure IPC boundary |
| Monaco | Project code editor |
| Agent | Tool-calling coding assistant with streamed output |
| Persistent shell | Long-lived PowerShell/Bash session |
| Diff approvals | Review single-file or atomic multi-file patches before writing |
| Git integration | Branches, changed files, staging, commits, pull and push |
| Project search | Search text across workspace files and jump to matching lines |
| Editor completions | Monaco completions for project paths and common coding snippets |
| Agent queue | Submit multiple tasks and run them sequentially on the selected route |
| Oracle relay | Authenticated OpenAI-compatible API and GPU endpoint registry |
| Ollama | Oracle inference server bound to localhost |
| Kaggle notebook | Builds llama.cpp, downloads GGUF and runs the temporary GPU model |

The Oracle relay is intended to be published only through HTTPS. Do not expose Ollama port 11434 or relay port 8787 directly to the public internet.

## 0.3.0 changes

- Added Git source control panel for repository status, branches, staging/unstaging, commits, pull and push. Git actions that can change remote or branch state require an explicit confirmation.
- Added project-wide text search with file/line results and click-to-open navigation. Common credential files, binary files and private credential/version-control directories (including .terraform and .pulumi) are excluded; useful dotfiles such as .gitignore, .github and .vscode remain visible/searchable.
- Added Monaco completions for project paths and common code snippets.
- Added a sequential agent task queue. Each task remembers the Oracle or Kaggle route selected when it was queued.
- Added multi-file patch transactions with one complete review screen, existing-file backups, stale-edit detection and rollback if applying the patch fails. Single-file AI writes use the same stale-edit protection.

## 0.2.1 changes

- Added a full Windows, Oracle and Kaggle setup tutorial.
- Added complete local uninstall tooling with explicit options for deleting the default workspace, Kaggle kernel or Kaggle credentials.
- Added an Oracle relay uninstall script with separate confirmations for removing Ollama and model data.
- Added a Kaggle notebook deletion helper.
- Added a setup diagnostic PowerShell script.
- Added an in-app setup guide shortcut and included help files in the packaged resources.
- Added a confirmation prompt to the NSIS uninstaller for clearing TurboCode app settings/cache while retaining user projects.
- Updated Kaggle setup to support current Python 3.11+ and OAuth/token authentication flows.

## Important limitations

- Kaggle GPU sessions are temporary and depend on account quota and accelerator availability.
- The current relay keeps GPU registration in process memory. Restarting the relay requires the notebook to register its endpoint again.
- The persistent shell is pipe-backed rather than a native PTY; full-screen terminal applications may not work correctly. Git push/pull require a configured remote and credentials already available to Git. TurboCode-generated backups are kept in .turbocode/backups/ and excluded from Stage all. The search feature skips ignored dependency/build folders, private credential and version-control directories, symbolic links, binary files and obvious credential filenames while retaining useful project dotfiles. AI writes cannot modify TurboCode's own .turbocode/ store or common credential/private-key files. Monaco completions are lightweight project path suggestions and snippets, not a language-server replacement.
- The model presets are configuration examples, not guaranteed benchmark or speed rankings. The Qwen3.8 27B GGUF preset uses the upstream ggml-org/Qwen3.8-27B-GGUF repository; model availability and quantisation filenames can change upstream.
- A source archive is not a compiled .exe. A Windows installer must be built or separately published.

## License

TurboCode's original source files are provided under the MIT License in LICENSE. This project is OpenCode-inspired and does not bundle OpenCode source code or assets. Preserve upstream copyright and licence notices if you independently adapt third-party code.

## Project website

The static website lives in website/. The GitHub Actions workflow at .github/workflows/pages.yml deploys it to GitHub Pages whenever files in website/ change on main. In the new repository, make sure Settings → Pages → Build and deployment → Source is set to GitHub Actions if GitHub Pages is not enabled automatically by the first workflow run.
