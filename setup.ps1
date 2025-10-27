# Complete Setup Script for Prompt Enhancer
# Run in PowerShell: .\setup.ps1

Write-Host ""
Write-Host "================================================" -ForegroundColor Magenta
Write-Host "     ✨ PROMPT ENHANCER - COMPLETE SETUP ✨    " -ForegroundColor Magenta
Write-Host "================================================" -ForegroundColor Magenta
Write-Host ""

$ErrorActionPreference = "Stop"

# Step 1: Check Python
Write-Host "[1/5] Checking Python installation..." -ForegroundColor Cyan
try {
    $pythonVersion = python --version 2>&1
    Write-Host "      ✓ $pythonVersion found" -ForegroundColor Green
} catch {
    Write-Host "      ✗ Python not found!" -ForegroundColor Red
    Write-Host "      Please install Python 3.8+ from https://www.python.org/" -ForegroundColor Yellow
    exit 1
}

# Step 2: Install Python packages
Write-Host ""
Write-Host "[2/5] Installing Python packages..." -ForegroundColor Cyan
Set-Location "$PSScriptRoot\backend"
pip install -q -r requirements.txt

if ($LASTEXITCODE -eq 0) {
    Write-Host "      ✓ All packages installed" -ForegroundColor Green
} else {
    Write-Host "      ✗ Package installation failed" -ForegroundColor Red
    exit 1
}

# Step 3: Generate icons (optional)
Write-Host ""
Write-Host "[3/5] Generating extension icons..." -ForegroundColor Cyan
Set-Location $PSScriptRoot

$generateIcons = Read-Host "      Generate icons using Python? (requires Pillow) [Y/n]"
if ($generateIcons -ne 'n' -and $generateIcons -ne 'N') {
    pip install -q Pillow
    python create_icons.py
} else {
    Write-Host "      ⚠ Skipped icon generation" -ForegroundColor Yellow
    Write-Host "      Note: You'll need to add icon files manually to extension/icons/" -ForegroundColor Yellow
}

# Step 4: Check .env file
Write-Host ""
Write-Host "[4/5] Checking environment configuration..." -ForegroundColor Cyan
if (Test-Path "$PSScriptRoot\backend\.env") {
    $envContent = Get-Content "$PSScriptRoot\backend\.env" -Raw
    if ($envContent -match "GEMINI_API_KEY=\S+") {
        Write-Host "      ✓ .env file configured" -ForegroundColor Green
    } else {
        Write-Host "      ⚠ .env file exists but API key not set" -ForegroundColor Yellow
        Write-Host "      Please add your Gemini API key to backend\.env" -ForegroundColor Yellow
    }
} else {
    Write-Host "      ⚠ .env file not found" -ForegroundColor Yellow
}

# Step 5: Final instructions
Write-Host ""
Write-Host "[5/5] Setup complete!" -ForegroundColor Cyan
Write-Host ""
Write-Host "================================================" -ForegroundColor Magenta
Write-Host "           🎉 SETUP SUCCESSFUL! 🎉             " -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Add your Gemini API key:" -ForegroundColor White
Write-Host "   • Get key from: " -NoNewline -ForegroundColor White
Write-Host "https://aistudio.google.com/app/apikey" -ForegroundColor Cyan
Write-Host "   • Edit: " -NoNewline -ForegroundColor White
Write-Host "backend\.env" -ForegroundColor Cyan
Write-Host "   • Set: " -NoNewline -ForegroundColor White
Write-Host "GEMINI_API_KEY=your_actual_key" -ForegroundColor Cyan
Write-Host ""
Write-Host "2. Start the backend server:" -ForegroundColor White
Write-Host "   " -NoNewline
Write-Host "python backend\app.py" -ForegroundColor Green
Write-Host "   OR double-click: " -NoNewline -ForegroundColor White
Write-Host "start_backend.bat" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Install Chrome extension:" -ForegroundColor White
Write-Host "   • Open: " -NoNewline -ForegroundColor White
Write-Host "chrome://extensions/" -ForegroundColor Cyan
Write-Host "   • Enable 'Developer mode'" -ForegroundColor White
Write-Host "   • Click 'Load unpacked'" -ForegroundColor White
Write-Host "   • Select: " -NoNewline -ForegroundColor White
Write-Host "extension\" -NoNewline -ForegroundColor Cyan
Write-Host " folder" -ForegroundColor White
Write-Host ""
Write-Host "4. Test it:" -ForegroundColor White
Write-Host "   • Visit: " -NoNewline -ForegroundColor White
Write-Host "https://chatgpt.com/" -ForegroundColor Cyan
Write-Host "   • Type a prompt and click " -NoNewline -ForegroundColor White
Write-Host "✨ Enhance" -ForegroundColor Magenta
Write-Host ""
Write-Host "================================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "For help, see: " -NoNewline -ForegroundColor White
Write-Host "README.md" -ForegroundColor Cyan
Write-Host ""

Set-Location $PSScriptRoot
