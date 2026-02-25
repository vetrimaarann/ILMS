# International LMS - Quick Setup Script
# Run this script to set up the development environment

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "International LMS Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check prerequisites
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

# Check Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python not found. Please install Python 3.11+" -ForegroundColor Red
    exit 1
}

# Check Node.js
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    exit 1
}

# Check Flutter
try {
    $flutterVersion = flutter --version 2>&1 | Select-Object -First 1
    Write-Host "✓ Flutter found: $flutterVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Flutter not found. Please install Flutter" -ForegroundColor Red
    exit 1
}

# Check PostgreSQL
try {
    $psqlVersion = psql --version 2>&1
    Write-Host "✓ PostgreSQL found: $psqlVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠ PostgreSQL client not found. Make sure PostgreSQL is installed and running" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Backend Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

# Backend setup
if (Test-Path "backend\.venv") {
    Write-Host "Virtual environment already exists" -ForegroundColor Yellow
} else {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv backend\.venv
    Write-Host "✓ Virtual environment created" -ForegroundColor Green
}

Write-Host "Installing Python dependencies..." -ForegroundColor Yellow
& backend\.venv\Scripts\pip install -r backend\requirements.txt --quiet
Write-Host "✓ Python dependencies installed" -ForegroundColor Green

# Check if .env exists
if (Test-Path "backend\.env") {
    Write-Host "✓ backend\.env file exists" -ForegroundColor Green
} else {
    Write-Host "⚠ backend\.env not found. Please configure it!" -ForegroundColor Yellow
    Write-Host "  See backend\.env.example for reference" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Frontend (React) Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

# Frontend setup
if (Test-Path "src\node_modules") {
    Write-Host "Node modules already installed" -ForegroundColor Yellow
} else {
    Write-Host "Installing npm dependencies..." -ForegroundColor Yellow
    Set-Location src
    npm install
    Set-Location ..
    Write-Host "✓ npm dependencies installed" -ForegroundColor Green
}

# Check if .env exists
if (Test-Path "src\.env") {
    Write-Host "✓ src\.env file exists" -ForegroundColor Green
} else {
    Write-Host "⚠ src\.env not found. Please configure it!" -ForegroundColor Yellow
    Write-Host "  See src\.env.example for reference" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Flutter App Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

Write-Host "Getting Flutter dependencies..." -ForegroundColor Yellow
Set-Location ilms
flutter pub get
Set-Location ..
Write-Host "✓ Flutter dependencies installed" -ForegroundColor Green

# Check for Firebase config
if (Test-Path "ilms\lib\firebase_options.dart") {
    Write-Host "✓ Firebase options configured" -ForegroundColor Green
} else {
    Write-Host "⚠ firebase_options.dart not found" -ForegroundColor Yellow
    Write-Host "  Run 'flutterfire configure' or create from template" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Firebase Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

# Check if Firebase CLI is installed
try {
    $firebaseVersion = firebase --version 2>&1
    Write-Host "✓ Firebase CLI found: $firebaseVersion" -ForegroundColor Green
} catch {
    Write-Host "⚠ Firebase CLI not found" -ForegroundColor Yellow
    Write-Host "  Install with: npm install -g firebase-tools" -ForegroundColor Yellow
}

# Check if FlutterFire CLI is installed
try {
    $flutterfireVersion = flutterfire --version 2>&1
    Write-Host "✓ FlutterFire CLI found" -ForegroundColor Green
} catch {
    Write-Host "⚠ FlutterFire CLI not found" -ForegroundColor Yellow
    Write-Host "  Install with: dart pub global activate flutterfire_cli" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Database Setup" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

Write-Host "To set up the database, run:" -ForegroundColor Yellow
Write-Host "  1. Create database: createdb ilms" -ForegroundColor White
Write-Host "  2. Run migrations: backend\.venv\Scripts\alembic upgrade head" -ForegroundColor White
Write-Host "  3. Seed data (optional): backend\.venv\Scripts\python scripts\seed_demo.py" -ForegroundColor White

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Next Steps" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Configure Firebase:" -ForegroundColor Yellow
Write-Host "   - Create a Firebase project at https://console.firebase.google.com/" -ForegroundColor White
Write-Host "   - Enable Email/Password authentication" -ForegroundColor White
Write-Host "   - Download service account JSON for backend" -ForegroundColor White
Write-Host "   - Run 'flutterfire configure' in ilms folder" -ForegroundColor White
Write-Host "   - Update src\.env with Firebase web config" -ForegroundColor White
Write-Host ""
Write-Host "2. Configure environment files:" -ForegroundColor Yellow
Write-Host "   - backend\.env (database, JWT, Firebase)" -ForegroundColor White
Write-Host "   - src\.env (Firebase web config)" -ForegroundColor White
Write-Host ""
Write-Host "3. Start the services:" -ForegroundColor Yellow
Write-Host "   Backend:  backend\.venv\Scripts\uvicorn app.main:app --reload" -ForegroundColor White
Write-Host "   Frontend: cd src && npm run dev" -ForegroundColor White
Write-Host "   Flutter:  cd ilms && flutter run -d chrome" -ForegroundColor White
Write-Host ""
Write-Host "See FIREBASE_SETUP.md for detailed instructions" -ForegroundColor Cyan
Write-Host ""
Write-Host "✓ Setup complete!" -ForegroundColor Green
