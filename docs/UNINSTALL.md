# TurboCode uninstall guide

Uninstall each component separately. Removing the desktop application does not delete Oracle Cloud resources or stop remote Kaggle notebooks.

## Windows desktop

For the full local cleanup, open PowerShell in the project folder and run:

```powershell
Set-ExecutionPolicy -Scope Process Bypass -Force
.\scripts\full-uninstall.ps1
```

The script removes TurboCode application settings/cache and offers separate confirmations for the default workspace, Kaggle kernel and Kaggle credentials. Read each prompt carefully. Custom workspaces and projects are preserved unless you explicitly choose their removal.

You can also uninstall TurboCode from Windows **Settings → Apps → Installed apps**. The NSIS uninstaller offers to remove TurboCode settings/cache; project folders are not removed by default.

## Oracle VM

Run on the Ubuntu VM:

```bash
sudo bash scripts/uninstall-oracle.sh
```

By default this removes the TurboCode relay service, service account, installation directory and relay secret. It deliberately leaves Ollama, downloaded models, Nginx, DNS, TLS certificates, firewall rules and cloud resources untouched.

Optional flags:

```bash
sudo bash scripts/uninstall-oracle.sh --remove-ollama
sudo bash scripts/uninstall-oracle.sh --remove-models
```

These options require additional confirmation. Model stores may be shared with other applications; inspect them before deletion.

## Kaggle

List your notebooks first:

```powershell
kaggle kernels list
```

The cleanup helper can delete the configured TurboCode notebook:

```powershell
.\scripts\cleanup-kaggle.ps1 -KernelId "YOUR_USERNAME/turbocode-gpu"
```

Notebook deletion cannot be undone. Check that the kernel ID is correct before confirming.

## Before you finish

Confirm the relay has stopped, remove only TurboCode-specific reverse-proxy entries and firewall rules you created, and check that no Kaggle notebook remains active. Do not delete shared DNS, Nginx, TLS or Ollama resources unless you know they are dedicated to TurboCode.
