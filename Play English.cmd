@echo off
setlocal DisableDelayedExpansion
set "game=%~dp0English.html"
set "profile=%LOCALAPPDATA%\SCUT-GZIC\Roam"
set "exe="
for %%A in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if not defined exe if exist "%%~A" set "exe=%%~A"
if not exist "%game%" (
 echo Missing %~dp0English.html
 pause
 exit /b 1
)
if not defined exe (
 start "" "%game%"
 exit /b 0
)
start "" "%exe%" --force-high-performance-gpu --user-data-dir="%profile%" --no-first-run --no-default-browser-check --disable-sync --start-maximized --new-window "file:///%game:\=/%?gpu=1"
endlocal
