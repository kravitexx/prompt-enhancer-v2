# Installation Script for Prompt Enhancer Backend
# Run this in PowerShell: .\install_backend.ps1

Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  Prompt Enhancer - Backend Installation" -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Check Python installation
Write-Host "Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ Found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python not found!" -ForegroundColor Red
    Write-Host "Please install Python 3.8+ from https://www.python.org/" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Navigate to backend directory
Set-Location -Path "$PSScriptRoot\backend"

# Install requirements
Write-Host "Installing Python packages..." -ForegroundColor Yellow
Write-Host ""
pip install -r requirements.txt

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Packages installed successfully!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "✗ Installation failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  Installation Complete!" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Edit backend\.env and add your GEMINI_API_KEY"
Write-Host "2. Run: python backend\app.py"
Write-Host "3. Load the extension in Chrome"
Write-Host ""
Write-Host "See README.md for detailed instructions" -ForegroundColor Cyan
Write-Host ""

Set-Location -Path $PSScriptRoot
