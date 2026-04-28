@echo off
setlocal

echo ==========================================
echo    YT DOWNLOADER - AUTOMATED SETUP
echo ==========================================
echo.

:: Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [!] Node.js not detected.
    echo [!] Attempting to install Node.js LTS via Winget...
    winget install -e --id OpenJS.NodeJS.LTS
    if %errorlevel% neq 0 (
        echo [X] Automated installation failed.
        echo [!] Please install Node.js manually from: https://nodejs.org/
        pause
        exit /b 1
    )
    echo [OK] Node.js installed. 
    echo [!] PLEASE RESTART YOUR COMPUTER/TERMINAL and run this script again.
    pause
    exit /b 0
)

echo [OK] Node.js detected.
echo [!] Installing all project dependencies (this may take a few minutes)...
echo.

:: Explicitly install everything to ensure nothing is missed
call npm install
call npm install --prefix client
call npm install --prefix server

echo.
echo [OK] All dependencies installed successfully.
echo [!] Launching YT DOWNLOADER...
echo.

npm run yt

endlocal
