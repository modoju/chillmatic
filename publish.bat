@echo off
setlocal
cd /d "%~dp0"
title Publish Lovely Day

where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed on this PC. Install it from https://git-scm.com then run this again.
  pause
  exit /b 1
)

if not exist .git (
  git init -b main
  git remote add origin https://github.com/modoju/chillmatic.git
)

rem Always sign commits in this folder with GitHub's private no-reply address.
git config user.name "modoju"
git config user.email "272319174+modoju@users.noreply.github.com"

git add -A
git commit -m "Update Lovely Day" -m "Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>"
git push -u origin main
if errorlevel 1 (
  echo.
  echo The push did not go through. If a GitHub sign-in window opened, finish it and run this again.
  pause
  exit /b 1
)
git push origin main:gh-pages

echo.
echo Published.
echo Changes can take a minute or two to appear.
pause
