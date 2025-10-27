@echo off
echo ===============================================
echo   Prompt Enhancer - Status Check
echo ===============================================
echo.

echo [1] Checking Python installation...
python --version 2>nul
if errorlevel 1 (
    echo ❌ Python not found!
    echo    Install from: https://www.python.org/downloads/
    echo.
) else (
    echo ✅ Python is installed
)

echo.
echo [2] Checking pip...
python -m pip --version 2>nul
if errorlevel 1 (
    echo ❌ pip not found!
    echo.
) else (
    echo ✅ pip is installed
)

echo.
echo [3] Checking backend dependencies...
cd /d "%~dp0backend"

if not exist "requirements.txt" (
    echo ❌ requirements.txt not found!
    echo.
    goto chrome_check
)

echo Checking installed packages:
python -m pip list | findstr /I "Flask" >nul 2>&1
if errorlevel 1 (
    echo ❌ Flask not installed
) else (
    echo ✅ Flask installed
)

python -m pip list | findstr /I "Flask-CORS" >nul 2>&1
if errorlevel 1 (
    echo ❌ Flask-CORS not installed
) else (
    echo ✅ Flask-CORS installed
)

python -m pip list | findstr /I "google-genai" >nul 2>&1
if errorlevel 1 (
    echo ❌ google-genai not installed
) else (
    echo ✅ google-genai installed
)

:chrome_check
cd /d "%~dp0"

echo.
echo [4] Checking project files...
if exist "extension\manifest.json" (
    echo ✅ Extension folder exists
) else (
    echo ❌ Extension folder not found!
)

if exist "backend\app.py" (
    echo ✅ Backend app.py exists
) else (
    echo ❌ Backend app.py not found!
)

if exist "start_backend.bat" (
    echo ✅ start_backend.bat exists
) else (
    echo ❌ start_backend.bat not found!
)

echo.
echo [5] Checking Chrome extension...
echo.
echo To check if extension is loaded:
echo   1. Open Chrome
echo   2. Go to: chrome://extensions/
echo   3. Look for "Prompt Enhancer v1.0.0"
echo.

echo.
echo [6] Backend server status...
echo.
echo Trying to connect to http://127.0.0.1:5000/health ...
curl -s http://127.0.0.1:5000/health >nul 2>&1
if errorlevel 1 (
    echo ❌ Backend server is NOT running
    echo    Run 'start_backend.bat' to start it
) else (
    echo ✅ Backend server is running!
)

echo.
echo ===============================================
echo   Status Check Complete
echo ===============================================
echo.
echo Quick fixes:
echo   - Install dependencies: run 'install_dependencies.bat'
echo   - Start backend: run 'start_backend.bat'
echo   - Load extension: chrome://extensions/ → Load unpacked
echo   - Configure API key: Extension Options page
echo.
echo For detailed help, see START_HERE.md
echo ===============================================
pause
