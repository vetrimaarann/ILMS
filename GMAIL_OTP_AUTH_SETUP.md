# Firebase Authentication Setup - Gmail Sign-In & OTP

This guide explains how to set up Firebase authentication for students, staff, and parents using **Gmail Sign-In** and **OTP (Phone/Email)** methods.

---

## Table of Contents
1. [Gmail Sign-In Setup](#gmail-sign-in-setup)
2. [Phone OTP Setup](#phone-otp-setup)
3. [Email OTP Setup](#email-otp-setup)
4. [Profile Creation Flow](#profile-creation-flow)
5. [Testing](#testing)

---

## Gmail Sign-In Setup

### Step 1: Enable Google Sign-In in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Authentication** → **Sign-in method**
4. Click on **Google** provider
5. Toggle **Enable**
6. Set **Project support email** (your email)
7. Click **Save**

### Step 2: Configure OAuth Consent Screen (Required for Gmail)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your Firebase project
3. Navigate to **APIs & Services** → **OAuth consent screen**
4. Choose **External** user type (for public apps)
5. Fill in the required fields:
   - **App name**: International LMS
   - **User support email**: Your email
   - **Developer contact**: Your email
6. Click **Save and Continue**
7. Add scopes (optional for basic auth):
   - `email`
   - `profile`
   - `openid`
8. Click **Save and Continue**
9. Review and submit

### Step 3: Configure Web Client (for React Web App)

The Firebase SDK automatically handles this, but you need to ensure:

1. In Firebase Console → **Project Settings** → **General**
2. Under "Your apps" → Web app
3. Note your **Web API Key** (already in your config)

### Step 4: Configure Android (for Flutter Android)

1. In Firebase Console → **Project Settings** → **Your apps**
2. Click on your Android app (or add one)
3. Download `google-services.json`
4. Place in `ilms/android/app/google-services.json`
5. Edit `ilms/android/app/build.gradle`:
   ```gradle
   dependencies {
       // ... other dependencies
       implementation 'com.google.android.gms:play-services-auth:20.7.0'
   }
   ```

### Step 5: Configure iOS (for Flutter iOS)

1. Download `GoogleService-Info.plist` from Firebase Console
2. Place in `ilms/ios/Runner/GoogleService-Info.plist`
3. Add to Xcode project (drag into Runner folder)
4. Update `ilms/ios/Runner/Info.plist`:
   ```xml
   <key>CFBundleURLTypes</key>
   <array>
       <dict>
           <key>CFBundleTypeRole</key>
           <string>Editor</string>
           <key>CFBundleURLSchemes</key>
           <array>
               <string>com.googleusercontent.apps.YOUR_REVERSED_CLIENT_ID</string>
           </array>
       </dict>
   </array>
   ```
   
   Get `REVERSED_CLIENT_ID` from `GoogleService-Info.plist`

---

## Phone OTP Setup

### Step 1: Enable Phone Authentication in Firebase

1. Go to Firebase Console → **Authentication** → **Sign-in method**
2. Click on **Phone** provider
3. Toggle **Enable**
4. Click **Save**

### Step 2: Configure Test Phone Numbers (Optional - for Testing)

1. In **Phone** provider settings
2. Click **Add test phone number**
3. Add number: `+1 650-555-1234`
4. Add code: `123456`
5. Click **Add**

**Important**: Test numbers won't send real SMS messages.

### Step 3: Set Up reCAPTCHA (Web Only)

For web apps, Firebase uses reCAPTCHA v2 (invisible) automatically.

1. Ensure your domain is authorized in Firebase Console:
   - **Authentication** → **Settings** → **Authorized domains**
   - Add `localhost` for development
   - Add your production domain

### Step 4: Enable App Verification (Mobile)

**Android:**
1. Firebase automatically handles this via Firebase Auth SDK
2. Make sure `google-services.json` is properly configured

**iOS:**
1. Enable push notifications in Xcode capabilities
2. Upload APNs certificate to Firebase Console:
   - **Project Settings** → **Cloud Messaging** → **iOS app configuration**
3. Or enable **App Check** for deviceCheck

---

## Email OTP Setup

Email OTP uses the existing **Email link (passwordless sign-in)** that's already configured.

### Verify It's Enabled:

1. Firebase Console → **Authentication** → **Sign-in method**
2. Check **Email/Password** provider
3. Ensure **Email link (passwordless sign-in)** is **enabled**

---

## Profile Creation Flow

### How It Works:

```
User Signs In (Gmail/Phone/Email OTP)
         ↓
Firebase Authentication Complete
         ↓
App checks if profile exists (backend)
         ↓
    [Profile Exists?]
         ↓
    NO: Show Profile Creation Form
         ↓
    User selects:
    - School/Tenant
    - Role (Student/Staff/Parent)
    - Additional info (Name, Branch, etc.)
         ↓
    Submit to backend /auth/profile
         ↓
    Backend creates user record
         ↓
    YES: Navigate to Dashboard
```

### Backend Endpoint: `/auth/profile`

**Purpose**: Creates or retrieves user profile linked to Firebase identity.

**Request:**
```json
POST /auth/profile
Authorization: Bearer <firebase-id-token>

{
  "tenant_id": 1,
  "role_name": "student",
  "full_name": "John Doe",
  "branch_id": 1  // optional
}
```

**Response:**
```json
{
  "item": {
    "user_id": 123,
    "tenant_id": 1,
    "branch_id": 1,
    "full_name": "John Doe",
    "email": "john@gmail.com",
    "role_name": "student"
  }
}
```

---

## Implementation Steps

### 1. Install Required Packages

**Flutter:**
```yaml
# pubspec.yaml
dependencies:
  google_sign_in: ^6.2.1  # For Google Sign-In
  # phone_auth is built into firebase_auth
```

**React (Web):**
```bash
npm install firebase
# Google Sign-In is built into Firebase SDK
```

### 2. Update Flutter App

See code files:
- `lib/features/auth/controllers/auth_controller.dart` - Add Google Sign-In methods
- `lib/features/auth/screens/login_screen.dart` - Add Google Sign-In button
- `lib/features/auth/controllers/otp_auth_controller.dart` - NEW: Phone OTP controller

### 3. Update React App

See code files:
- `src/app/contexts/AuthContext.tsx` - Add Google Sign-In methods
- `src/app/components/pages/LoginPage.tsx` - Add Google Sign-In button

---

## User Flows by Authentication Method

### Gmail Sign-In Flow

1. **User Action**: Clicks "Sign in with Google"
2. **Firebase**: Opens Google account picker
3. **User**: Selects Gmail account
4. **Firebase**: Returns user credentials with email verified
5. **App**: Checks if profile exists
   - **No**: Shows profile creation form
     - User selects school, role, enters name
     - App calls `/auth/profile` endpoint
     - Backend creates user record
   - **Yes**: Navigates to role-based dashboard

### Phone OTP Flow

1. **User Action**: Enters phone number
2. **Firebase**: Sends SMS with 6-digit code
3. **User**: Enters OTP code
4. **Firebase**: Verifies code and signs in
5. **App**: Checks if profile exists (same as Gmail flow)

### Email OTP Flow

1. **User Action**: Enters email address
2. **Firebase**: Sends email with magic link
3. **User**: Clicks link in email
4. **Firebase**: Signs in user
5. **App**: Checks if profile exists (same as Gmail flow)

---

## Profile Creation Screen Fields

### Common Fields (All Roles):
- **School/Tenant**: Dropdown selection
- **Role**: Student / Staff / Parent
- **Full Name**: Text input
- **Branch** (optional): Dropdown based on tenant

### Role-Specific Fields:

**Student:**
- Class (optional)
- Roll Number (optional)
- Date of Birth (optional)

**Staff:**
- Department (optional)
- Position (optional)
- Employee ID (optional)

**Parent:**
- Student Name/ID to link (optional)
- Relationship (Father/Mother/Guardian)

---

## Security Best Practices

### 1. Email Verification
- Gmail Sign-In: Email is **automatically verified** by Google
- Phone OTP: Phone is **verified** by SMS code
- Email OTP: Email is **verified** by magic link

### 2. Backend Validation
```python
# backend/app/api/routers/auth.py
@router.post("/profile")
def create_profile(
    body: CreateProfileRequest,
    claims: dict = Depends(require_firebase_user),
    db: Session = Depends(get_db),
):
    # Check email_verified
    if not claims.get("email_verified", False):
        # For phone auth, check phone_number
        if not claims.get("phone_number"):
            raise HTTPException(403, "Email or phone must be verified")
```

### 3. Rate Limiting
- Limit profile creation to 1 per Firebase UID per tenant
- Backend already checks for existing profiles

### 4. Required Scopes
- Google Sign-In only needs: `email`, `profile`, `openid`
- Don't request unnecessary permissions

---

## Testing

### Test Gmail Sign-In

1. **Development**:
   - Use your personal Gmail account
   - Sign in through app
   - Check Firebase Console → Authentication → Users
   - Verify profile created in database

2. **Test Accounts**:
   - Create test Gmail accounts for different roles
   - Test@gmail.com → Student
   - Staff@gmail.com → Staff
   - Parent@gmail.com → Parent

### Test Phone OTP

1. **Test Numbers** (No SMS sent):
   - Add in Firebase Console
   - Phone: `+1 650-555-1234`, Code: `123456`
   - Use for development/testing

2. **Real Numbers**:
   - Start with your own phone number
   - Verify SMS delivery in your country
   - Check billing (Firebase free tier: 10K verifications/month)

### Test Email OTP

1. Use a real email address
2. Check spam folder if link doesn't arrive
3. Verify link redirects properly to your app

---

## Common Issues & Solutions

### Gmail Sign-In

**Issue**: "Google Sign-In failed" error
**Solution**:
- Check OAuth consent screen is configured
- Verify google-services.json/GoogleService-Info.plist are present
- For web: Check if popup is blocked by browser

**Issue**: "Account already exists with different credentials"
**Solution**:
- Firebase links by email
- If user signed in with email first, then tries Gmail, link accounts:
  ```dart
  await user.linkWithCredential(googleCredential);
  ```

### Phone OTP

**Issue**: SMS not received
**Solution**:
- Check phone number format: `+[country_code][number]`
- Example: `+1234567890` (US), `+919876543210` (India)
- Verify phone auth is enabled in Firebase
- Check Firebase billing (free tier limits)

**Issue**: reCAPTCHA failed (Web)
**Solution**:
- Ensure domain is in authorized domains
- Try invisible reCAPTCHA badge placement
- For development, use test phone numbers

### Email OTP

**Issue**: Email link expired
**Solution**:
- Links expire after 1 hour
- User must request new link
- Store email in localStorage to complete sign-in

---

## Cost Considerations

### Firebase Authentication Pricing (Free Tier)

- **Phone Auth**: 10,000 verifications/month FREE
  - After: $0.06 per verification
- **Gmail Sign-In**: Unlimited, FREE
- **Email OTP**: Unlimited, FREE

### Recommendations

1. **Primary**: Gmail Sign-In (free, user-friendly)
2. **Secondary**: Email OTP (free, no phone required)
3. **Optional**: Phone OTP (for users without email)

---

## Multi-Auth Configuration

Allow users to sign in with multiple methods:

```dart
// Flutter
final methods = await FirebaseAuth.instance.fetchSignInMethodsForEmail(email);
// ["google.com", "password", "phone"]
```

Link multiple providers to one account:
```dart
await currentUser.linkWithCredential(phoneCredential);
```

---

## Next Steps

1. ✅ Enable Google Sign-In in Firebase Console
2. ✅ Configure OAuth consent screen
3. ✅ Enable Phone authentication (if needed)
4. ✅ Add provider buttons to login screen
5. ✅ Implement profile creation form
6. ✅ Test with different roles
7. ✅ Deploy to production

---

## Support & Documentation

- **Firebase Auth Docs**: https://firebase.google.com/docs/auth
- **Google Sign-In**: https://firebase.google.com/docs/auth/web/google-signin
- **Phone Auth**: https://firebase.google.com/docs/auth/web/phone-auth
- **Email Link**: https://firebase.google.com/docs/auth/web/email-link-auth

---

## Summary

Your authentication now supports:

✅ **Gmail Sign-In** - Best for most users (verified email, easy)  
✅ **Phone OTP** - For users without email  
✅ **Email OTP** - Passwordless, already configured

All methods lead to the same profile creation flow where users select their school and role.
