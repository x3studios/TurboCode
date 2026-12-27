@echo off
setlocal
cd /d "%~dp0"

rem Keep npm, Electron and electron-builder downloads inside this project.
set "npm_config_cache=%CD%\.cache\npm"
set "ELECTRON_CACHE=%CD%\.cache\electron"
set "ELECTRON_BUILDER_CACHE=%CD%\.cache\electron-builder"
set "PLAYWRIGHT_BROWSERS_PATH=%CD%\.cache\playwright"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 22 LTS or newer from https://nodejs.org/en/download/.
  pause
  exit /b 1
)
node -e "const major=Number(process.versions.node.split('.')[0]); if(major<22){console.error('TurboCode requires Node.js 22 LTS or newer. Found '+process.versions.node);process.exit(1)}"
if errorlevel 1 (
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Repair your Node.js installation and reopen this window.
  pause
  exit /b 1
)

echo Restoring the original desktop source files...
call npm run restore:source
if errorlevel 1 (
  echo TurboCode source restoration failed. See the error above.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Installing TurboCode dependencies...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo Dependency installation failed. Check your internet connection and npm output above.
    pause
    exit /b 1
  )
)

echo Starting TurboCode...
call npm run dev
if errorlevel 1 (
  echo TurboCode stopped with an error. The terminal output above contains the reason.
  pause
  exit /b 1
)
