@echo off
title Eye of the Universe
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22 or newer is required.
  echo Install it from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing project dependencies...
  call npm install
  if errorlevel 1 pause & exit /b 1
)
echo Starting Eye of the Universe...
start "Eye of the Universe" http://localhost:5173
call npm run dev
pause
