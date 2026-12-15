@echo off
setlocal

set "APP_DIR=%~dp0doki-doki-world"
set "SITE_URL=http://127.0.0.1:4174"
set "NODE_EXE="

where node >nul 2>nul
if not errorlevel 1 set "NODE_EXE=node"
if not defined NODE_EXE if exist "C:\Program Files\Adobe\Adobe Creative Cloud Experience\libs\node.exe" set "NODE_EXE=C:\Program Files\Adobe\Adobe Creative Cloud Experience\libs\node.exe"

if not defined NODE_EXE (
  echo ERROR: Node.js was not found.
  echo Install Node.js LTS from https://nodejs.org and try again.
  pause
  exit /b 1
)

if not exist "%APP_DIR%\dist\index.html" (
  echo ERROR: The production build was not found.
  pause
  exit /b 1
)

if not exist "%APP_DIR%\node_modules\vite\bin\vite.js" (
  echo ERROR: Project dependencies were not found.
  echo Run npm install inside the doki-doki-world folder.
  pause
  exit /b 1
)

pushd "%APP_DIR%"
start "DOKI DOKI WORLD SERVER" /min "%NODE_EXE%" "node_modules\vite\bin\vite.js" preview --host 127.0.0.1 --port 4174
timeout /t 2 /nobreak >nul
start "" "%SITE_URL%"
popd

echo DOKI DOKI WORLD is open at %SITE_URL%
timeout /t 2 /nobreak >nul
endlocal
