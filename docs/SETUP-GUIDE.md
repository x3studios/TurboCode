# TurboCode setup guide

TurboCode is a Windows desktop coding workspace with two optional AI routes: Oracle/Ollama for everyday tasks and Kaggle GPU notebooks for temporary larger-model sessions.

## 1. Windows desktop

Requirements: Windows 10/11 x64, Node.js 22 LTS or newer, and Git for Windows.

1. Clone or download this repository.
2. Open PowerShell in the project directory.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open Settings and configure Oracle. The project workspace can be used without connecting either AI service.

To build a Windows installer on Windows:

```powershell
npm install
npm run typecheck
npm run build:win
```

The installer is written to `release/`. A source ZIP is not a compiled installer.

## 2. Oracle VM and Ollama

Use an Ubuntu VM with enough RAM and persistent disk for the selected model and its runtime/context overhead. Set up a domain with HTTPS. Do not expose Ollama port 11434 or the relay port 8787 directly to the public internet.

From the repository root on the VM:

```bash
sudo bash scripts/setup-oracle.sh
sudo systemctl status ollama --no-pager
sudo systemctl status turbocode-relay --no-pager
```

The setup script installs Ollama, downloads the default Gemma 4 E4B preset, installs the relay as a systemd service, and generates a secret in `/etc/turbocode-relay.env`. Keep that secret private.

Put the relay behind an HTTPS reverse proxy, with buffering disabled for streamed responses and a long proxy read timeout. The relay should only listen on loopback. Check `https://YOUR-DOMAIN/health` and then use TurboCode Settings → Oracle → Test connection.

## 3. Kaggle GPU route

On Windows, install Python 3.11+ and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass -Force
.\scripts\setup-kaggle.ps1
kaggle auth login
kaggle kernels list
```

Copy `resources/kaggle/kernel-metadata.json` and `resources/kaggle/turbocode_gpu.ipynb` into the Kaggle notebook working folder, then set the notebook ID to `YOUR_USERNAME/turbocode-gpu`.

In Kaggle Notebook Secrets, add:

- `TURBOCODE_RELAY_URL`: your Oracle relay HTTPS base URL.
- `TURBOCODE_RELAY_SECRET`: the same generated secret stored on the Oracle VM.

Enable GPU and internet access for the notebook. Choose a model preset in TurboCode Settings → Kaggle GPU, enter your kernel ID and relay details, save, then press **Start Kaggle notebook**.

The first notebook run builds llama.cpp and downloads weights. Later starts may be faster if Kaggle retains the working files. Kaggle sessions are temporary and quota/availability-dependent; they are not 24/7 GPU servers. Stop sessions when finished.

## 4. Security and troubleshooting

- Never commit Kaggle credentials, API keys, relay secrets or private key files.
- Use HTTPS for the relay. Do not expose ports 11434 or 8787 publicly.
- Check Oracle relay logs with `sudo journalctl -u turbocode-relay -n 100 --no-pager`.
- Run `scripts/doctor.ps1` on Windows to check local dependencies and optional Oracle health.
- If the Kaggle endpoint disappears, check the notebook status/logs and the Oracle relay heartbeat. Restart the notebook if the session ended.

See [UNINSTALL.md](UNINSTALL.md) before removing components. Removing the desktop app does not automatically remove the Oracle VM, Ollama or Kaggle resources.
