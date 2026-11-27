@echo off
setlocal
rem ============================================================
rem  Double click = send your text/price changes to GitHub.
rem  The live site refreshes by itself in 1-2 minutes.
rem  Russian explanation: README.md, section 9.
rem ============================================================
set "GIT=C:\Program Files\Git\cmd\git.exe"
if not exist "%GIT%" set "GIT=git"
cd /d "%~dp0"

"%GIT%" add -A
"%GIT%" commit -m "update site"
"%GIT%" push origin main

echo.
echo ============================================================
echo  DONE. Your site will show the changes in 1-2 minutes:
echo  https://solnushka1984-debug.github.io/anna-nails/
echo.
echo  "nothing to commit"  = you did not change any file.
echo  "Everything up-to-date" = changes are already online.
echo ============================================================
pause
