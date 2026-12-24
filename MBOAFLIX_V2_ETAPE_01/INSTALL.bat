@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
title MBOA FLIX V2 - Etape 01 - INSTALL
where.exe node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js introuvable. Verifiez son installation et le PATH.
  pause
  exit /b 1
)
node.exe "%~dp0etape01.cjs" install "%~1"
set "status=%errorlevel%"
echo.
pause
exit /b %status%
