@echo off
setlocal
cd /d "%~dp0"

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

if not exist node_modules (
  echo Installing TurboCode dependencies...
  call npm install
  if errorlevel 1 (
    echo Dependency installation failed. Check your internet connection and npm output above.
    pause
    exit /b 1
  )
)
call npm run dev
