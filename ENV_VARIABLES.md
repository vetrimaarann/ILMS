# Environment Variables Template
# This file lists all required environment variables for the International LMS project

# =============================================================================
# BACKEND (backend/.env)
# =============================================================================

# Database Configuration
DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/ilms

# JWT Authentication
JWT_SECRET=GENERATE_RANDOM_SECRET_KEY_HERE
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRES_MINUTES=60

# Firebase Admin SDK (for backend)
FIREBASE_CREDENTIALS_PATH=firebase-service-account.json
FIREBASE_PROJECT_ID=your-firebase-project-id

# =============================================================================
# REACT WEB APP (src/.env)
# =============================================================================

# Firebase Configuration (Web)
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456
VITE_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX

# API Configuration
VITE_API_BASE_URL=http://localhost:8000

# =============================================================================
# FLUTTER APP (ilms/)
# =============================================================================

# Option 1: Use firebase_options.dart (Recommended)
# Run: flutterfire configure
# This creates lib/firebase_options.dart automatically

# Option 2: Use --dart-define (Alternative)
# flutter run --dart-define=FIREBASE_API_KEY=xxx --dart-define=FIREBASE_PROJECT_ID=xxx
# (See lib/core/firebase/firebase_runtime_options.dart)

# =============================================================================
# HOW TO GET THESE VALUES
# =============================================================================

# 1. Create Firebase Project:
#    https://console.firebase.google.com/

# 2. Enable Authentication:
#    Firebase Console > Authentication > Sign-in method
#    Enable: Email/Password and Email link (passwordless)

# 3. Get Web Config:
#    Project Settings > General > Your apps > Web app
#    Copy config values to src/.env

# 4. Get Service Account:
#    Project Settings > Service Accounts
#    Generate new private key > Save to backend/firebase-service-account.json

# 5. Configure Flutter:
#    Install: dart pub global activate flutterfire_cli
#    Run: cd ilms && flutterfire configure

# =============================================================================
# SECURITY NOTES
# =============================================================================

# ⚠️ NEVER commit these files to git:
# - backend/.env
# - backend/firebase-service-account.json
# - src/.env
# - ilms/lib/firebase_options.dart
# - **/google-services.json
# - **/GoogleService-Info.plist

# ✓ These are already in .gitignore
# ✓ Use .env.example files as templates
# ✓ Share values securely (1Password, etc.)
