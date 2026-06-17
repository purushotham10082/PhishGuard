# PhishGuard Windows Setup Script
# Run this once: Right-click > "Run with PowerShell"
# Or in VS Code terminal: .\setup-windows.ps1

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   PhishGuard - Windows Setup Script   " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# ── Check Python 3.11 ────────────────────────────────────
Write-Host "[1/5] Checking Python 3.11..." -ForegroundColor Yellow
try {
    $pyver = py -3.11 --version 2>&1
    Write-Host "      ✅ Found: $pyver" -ForegroundColor Green
} catch {
    Write-Host "      ❌ Python 3.11 not found!" -ForegroundColor Red
    Write-Host "      Download from: https://www.python.org/ftp/python/3.11.9/python-3.11.9-amd64.exe" -ForegroundColor Yellow
    Write-Host "      Install it, then re-run this script." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# ── Check Node.js ─────────────────────────────────────────
Write-Host "[2/5] Checking Node.js..." -ForegroundColor Yellow
try {
    $nodever = node --version 2>&1
    Write-Host "      ✅ Found: $nodever" -ForegroundColor Green
} catch {
    Write-Host "      ❌ Node.js not found!" -ForegroundColor Red
    Write-Host "      Download from: https://nodejs.org (LTS version)" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# ── Backend setup ─────────────────────────────────────────
Write-Host "[3/5] Setting up backend..." -ForegroundColor Yellow
Set-Location backend

if (Test-Path "venv") {
    Write-Host "      Removing old venv..." -ForegroundColor Gray
    Remove-Item -Recurse -Force venv
}

py -3.11 -m venv venv
Write-Host "      ✅ Created Python 3.11 virtual environment" -ForegroundColor Green

& venv\Scripts\pip install --upgrade pip --quiet
Write-Host "      Installing packages (this takes 3-5 mins)..." -ForegroundColor Gray

& venv\Scripts\pip install --only-binary=:all: psycopg2-binary 2>$null
& venv\Scripts\pip install -r requirements.txt --quiet

Write-Host "      ✅ Backend packages installed" -ForegroundColor Green

# Copy .env
if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "      ✅ Created backend/.env (using SQLite)" -ForegroundColor Green
} else {
    Write-Host "      ✅ backend/.env already exists" -ForegroundColor Green
}

# NLTK data
& venv\Scripts\python -c "import nltk; nltk.download('stopwords',quiet=True); nltk.download('punkt',quiet=True)" 2>$null
Write-Host "      ✅ NLTK data downloaded" -ForegroundColor Green

Set-Location ..

# ── Frontend setup ────────────────────────────────────────
Write-Host "[4/5] Setting up frontend..." -ForegroundColor Yellow
Set-Location frontend

npm install --silent
Write-Host "      ✅ Frontend packages installed" -ForegroundColor Green

if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "      ✅ Created frontend/.env" -ForegroundColor Green
}

Set-Location ..

# ── Done ─────────────────────────────────────────────────
Write-Host "[5/5] Setup complete!" -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   ✅ PhishGuard is ready to run!      " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start the project, open TWO terminals:" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Terminal 1 (Backend):" -ForegroundColor White
Write-Host "    cd backend" -ForegroundColor Gray
Write-Host "    venv\Scripts\activate" -ForegroundColor Gray
Write-Host "    uvicorn main:app --reload --port 8000" -ForegroundColor Gray
Write-Host ""
Write-Host "  Terminal 2 (Frontend):" -ForegroundColor White
Write-Host "    cd frontend" -ForegroundColor Gray
Write-Host "    npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "  Then open: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Read-Host "Press Enter to exit"
