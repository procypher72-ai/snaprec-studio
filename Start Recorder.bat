@echo off
set ELECTRON_RUN_AS_NODE=
cd /d "%~dp0"
if not exist "node_modules\electron\dist\electron.exe" (
  echo Installing Electron for first run...
  call npm install
)
start "" "%~dp0node_modules\electron\dist\electron.exe" .
exit
