@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  start "WhisperPost" http://localhost:5515/creator/index.html
  python -m http.server 5515
  goto :eof
)
where py >nul 2>nul
if %errorlevel%==0 (
  start "WhisperPost" http://localhost:5515/creator/index.html
  py -m http.server 5515
  goto :eof
)
echo Python was not found.
echo You can open creator\index.html directly instead.
pause
