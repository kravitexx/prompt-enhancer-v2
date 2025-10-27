@echo off
echo ===============================================
echo   Prompt Enhancer - Install Dependencies
echo ===============================================
echo.
echo This will install the required Python packages:
echo   - Flask 3.1.2
echo   - Flask-CORS 6.0.1
echo   - google-genai 1.46.0
echo.
echo NOTE: No .env file needed! 
echo Users configure API keys in the Chrome extension Options page.
echo.
pause

cd /d "%~dp0backend"

if not exist "requirements.txt" (
    echo Error: requirements.txt not found!
    pause
    exit /b 1
)

echo.
echo Installing dependencies...
python -m pip install -r requirements.txt

if errorlevel 1 (
    echo.
    echo ERROR: Installation failed!
    echo.
    echo Troubleshooting:
    echo   1. Make sure Python 3.8+ is installed
    echo   2. Check that 'python' command works in your terminal
    echo   3. Try running: python -m pip install --upgrade pip
    echo.
    pause
    exit /b 1
)

echo.
echo ===============================================
echo   ✅ Installation Complete!
echo ===============================================
echo.
echo Installed packages:
python -m pip list | findstr /I "Flask google-genai"
echo.
echo Next steps:
echo   1. Run 'start_backend.bat' to start the server
echo   2. Load extension in Chrome (chrome://extensions/)
echo   3. Configure API key in extension Options
echo.
echo For help, see START_HERE.md
echo ===============================================
pause
