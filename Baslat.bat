@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Python\bin\python.exe"
if not exist "%PY%" set "PY=python"
start "" http://localhost:8791/
echo Tikir Tikir calisiyor: http://localhost:8791/  (kapatmak icin bu pencereyi kapat)
"%PY%" -m http.server 8791 --bind 127.0.0.1
pause
