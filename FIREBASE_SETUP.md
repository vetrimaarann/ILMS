# Firebase & Authentication Setup Guide

## Prerequisites
- Firebase account (https://console.firebase.google.com/)
- Node.js installed (for Firebase CLI)
- Flutter installed
- PostgreSQL database running

---

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" or select existing project
3. Name it "ILMS" or your preferred name
4. Follow the setup wizard

---

## Step 2: Enable Firebase Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get Started"
3. Go to **Sign-in method** tab
4. Enable **Email/Password**:
   - Toggle "Email/Password" to enabled
   - Toggle "Email link (passwordless sign-in)" to enabled
5. Click "Save"

---

## Step 3: Get Firebase Admin SDK Service Account (Backend)

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Go to **Service Accounts** tab
3. Click **"Generate new private key"**
4. Save the JSON file as `firebase-service-account.json`
5. Move it to `backend/firebase-service-account.json`

**Update backend/.env:**
```env
FIREBASE_CREDENTIALS_PATH=firebase-service-account.json
FIREBASE_PROJECT_ID=your-actual-project-id
```

---

## Step 4: Configure Firebase for Flutter App

### Option A: Use FlutterFire CLI (Recommended)

Install Firebase CLI and FlutterFire CLI:
```bash
npm install -g firebase-tools
dart pub global activate flutterfire_cli
```

Login to Firebase:
```bash
firebase login
```

Configure Flutter app:
```bash
cd ilms
flutterfire configure
```

This will:
- Create `lib/firebase_options.dart` automatically
- Register your app with Firebase
- Download config files

### Option B: Manual Configuration

1. In Firebase Console, go to **Project Settings**
2. Under "Your apps", add apps for each platform:

#### For Web:
- Click "Add app" → "Web"
- Register app with nickname "ILMS Web"
- Copy the config values into `lib/firebase_options.dart`

#### For Android:
- Click "Add app" → "Android"
- Package name: `com.example.ilms`
- Download `google-services.json`
- Place in `android/app/google-services.json`

#### For iOS:
- Click "Add app" → "iOS"
- Bundle ID: `com.example.ilms`
- Download `GoogleService-Info.plist`
- Place in `ios/Runner/GoogleService-Info.plist`

3. Create `lib/firebase_options.dart` from template:
```bash
cd ilms
copy lib\firebase_options.dart.template lib\firebase_options.dart
```

4. Replace placeholders in `firebase_options.dart` with actual values from Firebase Console

---

## Step 5: Update Flutter App to Use firebase_options.dart

The app is currently using runtime options. Update `lib/main.dart`:

Replace:
```dart
import 'core/firebase/firebase_runtime_options.dart';

if (FirebaseRuntimeOptions.isConfigured) {
  await Firebase.initializeApp(options: FirebaseRuntimeOptions.currentPlatform);
}
```

With:
```dart
import 'firebase_options.dart';

await Firebase.initializeApp(
  options: DefaultFirebaseOptions.currentPlatform,
);
```

---

## Step 6: Set Up Database

1. Make sure PostgreSQL is running
2. Create database:
```sql
CREATE DATABASE ilms;
```

3. Run migrations:
```bash
cd backend
.\.venv\Scripts\python -m alembic upgrade head
```

4. Seed demo data (optional):
```bash
$env:DATABASE_URL="postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/ilms"
.\.venv\Scripts\python scripts\seed_demo.py
```

---

## Step 7: Configure Firebase Authorized Domains

For email links to work:

1. Go to Firebase Console → **Authentication** → **Settings**
2. Scroll to **Authorized domains**
3. Add:
   - `localhost` (for local development)
   - Your production domain (e.g., `ilms.example.com`)

---

## Step 8: Start the Application

### Backend:
```bash
cd backend
.\.venv\Scripts\uvicorn app.main:app --reload --port 8000
```

### Flutter Web:
```bash
cd ilms
flutter run -d chrome
```

### Flutter Mobile (Android):
```bash
cd ilms
flutter run
```

---

## Step 9: Test Authentication

1. Open the Flutter app
2. Select a tenant/school
3. Enter email and select role
4. Click "Send Sign-In Link"
5. Check your email for the sign-in link
6. Click the link to complete sign-in

---

## Troubleshooting

### Firebase not initialized error:
- Make sure `firebase_options.dart` exists and has correct values
- Check that Firebase Authentication is enabled in console

### Email link not received:
- Check spam folder
- Verify email in Firebase Console → Authentication → Users
- Check authorized domains include your current domain

### Backend 401 errors:
- Verify `firebase-service-account.json` path is correct
- Check `FIREBASE_PROJECT_ID` matches your Firebase project
- Make sure Firebase user email is verified

### Database connection errors:
- Check PostgreSQL is running
- Verify `DATABASE_URL` in `.env`
- Make sure database `ilms` exists

---

## Security Notes

⚠️ **IMPORTANT:**
- Never commit `firebase-service-account.json` to git
- Never commit `.env` files with real credentials
- Change `JWT_SECRET` to a random string in production
- Use environment variables in production deployments

Add to `.gitignore`:
```
backend/.env
backend/firebase-service-account.json
ilms/lib/firebase_options.dart
android/app/google-services.json
ios/Runner/GoogleService-Info.plist
```

---

## Next Steps

- [ ] Set up Firebase Cloud Messaging for push notifications
- [ ] Configure Firebase Storage for file uploads
- [ ] Set up Firebase Analytics
- [ ] Deploy to production (Firebase Hosting, Cloud Run, etc.)
- [ ] Set up continuous deployment
