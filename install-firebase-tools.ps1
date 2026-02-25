# Install Firebase CLI Tools
# Run this script to install Firebase and FlutterFire CLI tools

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Firebase CLI Tools Installation" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✓ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js not found. Please install Node.js first" -ForegroundColor Red
    Write-Host "  Download from: https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Install Firebase CLI
Write-Host ""
Write-Host "Installing Firebase CLI..." -ForegroundColor Yellow
try {
    npm install -g firebase-tools
    $firebaseVersion = firebase --version 2>&1
    Write-Host "✓ Firebase CLI installed: $firebaseVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to install Firebase CLI" -ForegroundColor Red
    Write-Host "  Try running: npm install -g firebase-tools" -ForegroundColor Yellow
}

# Install FlutterFire CLI
Write-Host ""
Write-Host "Installing FlutterFire CLI..." -ForegroundColor Yellow
try {
    dart pub global activate flutterfire_cli
    Write-Host "✓ FlutterFire CLI installed" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to install FlutterFire CLI" -ForegroundColor Red
    Write-Host "  Try running: dart pub global activate flutterfire_cli" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Next Steps" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Login to Firebase:" -ForegroundColor Yellow
Write-Host "   firebase login" -ForegroundColor White
Write-Host ""
Write-Host "2. Configure Flutter app:" -ForegroundColor Yellow
Write-Host "   cd ilms" -ForegroundColor White
Write-Host "   flutterfire configure" -ForegroundColor White
Write-Host ""
Write-Host "3. Get Firebase service account for backend:" -ForegroundColor Yellow
Write-Host "   - Go to Firebase Console > Project Settings > Service Accounts" -ForegroundColor White
Write-Host "   - Click 'Generate new private key'" -ForegroundColor White
Write-Host "   - Save as backend/firebase-service-account.json" -ForegroundColor White
Write-Host ""
Write-Host "See FIREBASE_SETUP.md for detailed instructions" -ForegroundColor Cyan
Write-Host ""
