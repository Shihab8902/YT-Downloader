@echo off
setlocal

echo [SYSTEM] Launching YT DOWNLOADER...
echo [SYSTEM] Exposing to network: Connect via mobile using your local IP.
echo.

:: Check if node_modules exists, if not, suggest running setup.bat
if not exist "node_modules\" (
    echo [ERROR] Dependencies missing! Please run 'setup.bat' first.
    pause
    exit /b 1
)

npm run yt

endlocal
