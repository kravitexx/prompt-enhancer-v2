@echo off
echo ===============================================
echo   Prompt Enhancer - Backend Server
echo ===============================================
echo.

cd /d "%~dp0backend"

echo Checking if backend directory exists...
if not exist "app.py" (
    echo Error: backend/app.py not found!
    echo Please make sure you're in the correct directory.
    pause
    exit /b 1
)

echo.
echo NOTE: .env file is OPTIONAL!
echo Users configure API keys in the Chrome extension.
echo The .env file is only needed for testing without the extension.
echo.

echo Starting Flask server...
echo Server will run at: http://127.0.0.1:5000
echo.
echo Press Ctrl+C to stop the server
echo ===============================================
echo.

python app.py

pause
