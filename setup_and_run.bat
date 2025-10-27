@echo off
echo ===============================================
echo   Prompt Enhancer - Quick Setup
echo ===============================================
echo.
echo This script will:
echo 1. Install Python backend dependencies
echo 2. Start the backend server
echo.
echo Make sure you have Python 3.8+ installed!
echo.
pause

echo.
echo [1/2] Installing backend dependencies...
echo ===============================================
cd /d "%~dp0backend"

if not exist "requirements.txt" (
    echo Error: requirements.txt not found!
    echo Please make sure you're in the correct directory.
    pause
    exit /b 1
)

echo Installing: Flask, Flask-CORS, google-genai
python -m pip install -r requirements.txt

if errorlevel 1 (
    echo.
    echo ERROR: Failed to install dependencies!
    echo Please check that Python and pip are installed correctly.
    pause
    exit /b 1
)

echo.
echo ✅ Dependencies installed successfully!
echo.
echo [2/2] Starting backend server...
echo ===============================================
echo.
echo NOTE: You need to configure your API key in the Chrome extension!
echo.
echo Steps:
echo   1. Load extension in Chrome (chrome://extensions/)
echo   2. Click extension icon → Options
echo   3. Get FREE API key from: https://aistudio.google.com/app/apikey
echo   4. Paste → Test → Save
echo.
echo Server will start now. Keep this window open!
echo ===============================================
echo.

python app.py

pause
