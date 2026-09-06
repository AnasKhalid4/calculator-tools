@echo off
cd /d "%~dp0"
if not exist "node_modules" (
  call npm ci
  if errorlevel 1 exit /b 1
)
if not exist "dist\server\wrangler.json" (
  call npm run build
  if errorlevel 1 exit /b 1
)
set WRANGLER_SEND_METRICS=false
call npm start -- --port 3001
pause
