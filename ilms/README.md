# ilms (Sunkidz ILMS)

Flutter is the **only real frontend** for this workspace. The React app under `../src/` is kept as a **reference only**.

## App flow

- `/` → **Welcome**
- **Get Started** → `/login`
- `/login` has 2 tabs:
  - **Admin / Staff**: email + password
    - **Request Access** for `staff` / `coordinator` (creates `PENDING_APPROVAL`; cannot login until approved)
  - **Parent**: phone OTP via Firebase → exchanges Firebase ID token with backend `POST /auth/phone/login`

Authentication is **backend-enforced**:
- Login succeeds only if `status=APPROVED` and `is_active=true`.

## Required runtime config (dart-defines)

This app is **single-tenant**. You must provide `TENANT_ID` at runtime.

- **TENANT_ID**: Sunkidz tenant id (integer)
- **API_BASE_URL**: backend base URL (defaults: web `http://127.0.0.1:8000`, Android emulator `http://10.0.2.2:8000`)

### Firebase (required for Parent OTP)

Provide these for Firebase Phone Auth:
- `FIREBASE_API_KEY`
- `FIREBASE_APP_ID`
- `FIREBASE_MESSAGING_SENDER_ID`
- `FIREBASE_PROJECT_ID`
- Web only: `FIREBASE_AUTH_DOMAIN`

Optional:
- `FIREBASE_STORAGE_BUCKET`
- `FIREBASE_MEASUREMENT_ID`

## Run (Web)

```bash
flutter run -d chrome ^
  --dart-define TENANT_ID=1 ^
  --dart-define API_BASE_URL=http://127.0.0.1:8000 ^
  --dart-define FIREBASE_API_KEY=... ^
  --dart-define FIREBASE_APP_ID=... ^
  --dart-define FIREBASE_MESSAGING_SENDER_ID=... ^
  --dart-define FIREBASE_PROJECT_ID=... ^
  --dart-define FIREBASE_AUTH_DOMAIN=...
```

## Run (Android emulator)

```bash
flutter run -d emulator-5554 ^
  --dart-define TENANT_ID=1 ^
  --dart-define API_BASE_URL=http://10.0.2.2:8000 ^
  --dart-define FIREBASE_API_KEY=... ^
  --dart-define FIREBASE_APP_ID=... ^
  --dart-define FIREBASE_MESSAGING_SENDER_ID=... ^
  --dart-define FIREBASE_PROJECT_ID=...
```

