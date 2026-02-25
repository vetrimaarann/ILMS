# Quick Start Guide - Gmail & OTP Authentication

## Overview

Your International LMS now supports **3 authentication methods**:

1. ✅ **Gmail Sign-In** (Google OAuth) - Easiest, most user-friendly
2. ✅ **Phone OTP** (SMS verification) - For users without email
3. ✅ **Email OTP** (Magic link) - Already configured, passwordless

## 📋 Quick Setup Checklist

### 1. Enable Authentication Methods in Firebase

**Firebase Console → Authentication → Sign-in method:**

- [x] Email/Password - **ENABLE**
  - [x] Email link (passwordless sign-in) - **ENABLE**
- [x] Google - **ENABLE**
  - Set support email
- [x] Phone - **ENABLE** (optional)

### 2. Configure OAuth Consent (for Gmail)

**Google Cloud Console → APIs & Services → OAuth consent screen:**

1. User type: **External**
2. App name: **International LMS**
3. Add scopes: `email`, `profile`, `openid`
4. Save

### 3. Install Dependencies

**Flutter:**
```bash
cd ilms
flutter pub get  # Will get google_sign_in: ^6.2.1
```

**React:**
```bash
cd src
npm install  # firebase and axios already added
```

### 4. Update Backend Environment

**Edit `backend/.env`:**
```env
FIREBASE_CREDENTIALS_PATH=firebase-service-account.json
FIREBASE_PROJECT_ID=your-actual-project-id
```

Download service account:
- Firebase Console → Project Settings → Service Accounts
- Generate new private key → Save as `backend/firebase-service-account.json`

---

## 🎯 User Flow

### Gmail Sign-In (Recommended)

```
1. User clicks "Sign in with Google"
2. Google account picker opens
3. User selects Gmail account
4. ✓ Email automatically verified
5. App checks: Profile exists?
   - NO → Show profile creation form:
     * Select school/tenant
     * Select role (Student/Staff/Parent)
     * Enter full name
     * Optional: branch, class, etc.
   - YES → Navigate to dashboard
```

### Phone OTP Flow

```
1. User enters phone number (+1234567890)
2. Click "Send OTP"
3. Firebase sends SMS with 6-digit code
4. User enters code
5. ✓ Phone verified
6. Same profile flow as Gmail
```

### Email OTP Flow (Already Working)

```
1. User enters email
2. Click "Send Link"
3. Firebase sends email with magic link
4. User clicks link
5. ✓ Email verified
6. Same profile flow
```

---

## 💻 Implementation

### Flutter App

**Files created/updated:**

1. `ilms/lib/features/auth/controllers/auth_controller.dart`
   - Added `signInWithGoogle()` method
   - Updated `signOut()` to sign out from Google

2. `ilms/lib/features/auth/controllers/otp_auth_controller.dart` (NEW)
   - `sendOtp(phoneNumber)` - Sends SMS code
   - `verifyOtp(code)` - Verifies and signs in
   - `resendOtp()` - Resend code
   - State management for OTP flow

3. `ilms/lib/features/auth/screens/auth_methods_example.dart` (NEW)
   - **Complete UI example** showing how to use both methods
   - Copy code from this file to your login screen

**How to use in your login screen:**

```dart
// Google Sign-In
final user = await ref.read(authControllerProvider.notifier).signInWithGoogle();
if (user != null) {
  // Navigate to profile creation
  Navigator.push(context, MaterialPageRoute(
    builder: (_) => CreateProfileScreen(),
  ));
}

// Phone OTP
// 1. Send OTP
await ref.read(otpAuthControllerProvider.notifier).sendOtp(
  phoneNumber: '+1234567890',
);

// 2. Verify OTP
final user = await ref.read(otpAuthControllerProvider.notifier).verifyOtp(
  code: '123456',
);
```

### React Web App

**Files updated:**

1. `src/app/contexts/AuthContext.tsx`
   - Added `signInWithGoogle()` method
   - Added `sendPhoneOtp(phoneNumber)` method
   - Added `verifyPhoneOtp(code)` method

2. `src/app/components/auth/AuthMethodsExample.tsx` (NEW)
   - **Complete UI example** with both methods
   - Copy code to your login page

**How to use in your login page:**

```tsx
import { useAuth } from '../contexts/AuthContext';

const { signInWithGoogle, sendPhoneOtp, verifyPhoneOtp } = useAuth();

// Google Sign-In
const handleGoogle = async () => {
  const user = await signInWithGoogle();
  if (user) {
    navigate('/create-profile');
  }
};

// Phone OTP
// 1. Send OTP
await sendPhoneOtp('+1234567890');

// 2. Verify OTP
const user = await verifyPhoneOtp('123456');

// Don't forget: Add <div id="recaptcha-container"></div> for phone auth!
```

### Backend

**Updated:**

`backend/app/api/routers/auth.py` - `/auth/profile` endpoint now accepts:
- ✅ Email-verified users (Gmail, Email OTP)
- ✅ Phone-verified users (Phone OTP)

---

## 🧪 Testing

### Test Gmail Sign-In

1. Run Flutter app: `cd ilms && flutter run -d chrome`
2. Click "Sign in with Google"
3. Select your Gmail account
4. Should navigate to profile creation
5. Fill form → Submit
6. Check Firebase Console → Authentication → Users
7. Check database for new user record

### Test Phone OTP

**Option 1: Test Numbers (No SMS sent)**

1. Firebase Console → Authentication → Sign-in method → Phone
2. Add test number: `+1 650-555-1234`, code: `123456`
3. Use in app - instant verification, no SMS charges

**Option 2: Real Phone**

1. Enter your phone: `+1234567890` (with country code!)
2. Check SMS for 6-digit code
3. Enter code
4. Should sign in

**Common Issues:**

- **"reCAPTCHA failed"** (Web only):
  - Make sure `<div id="recaptcha-container"></div>` exists
  - Check authorized domains in Firebase Console

- **"Invalid phone number"**:
  - Must include country code: `+[code][number]`
  - Example: `+19876543210` (US), `+919876543210` (India)

---

## 📱 Platform-Specific Setup

### Android (Flutter)

1. Download `google-services.json` from Firebase Console
2. Place in `ilms/android/app/google-services.json`
3. Already in `.gitignore` ✓

### iOS (Flutter)

1. Download `GoogleService-Info.plist`
2. Place in `ilms/ios/Runner/GoogleService-Info.plist`
3. Add to Xcode project (drag into Runner folder)

### Web (React & Flutter)

1. Web config already in `.env` files
2. For phone OTP: Domain must be in authorized domains
   - Firebase Console → Authentication → Settings → Authorized domains
   - Add `localhost` for development

---

## 💰 Cost Considerations

**Firebase Free Tier:**

- Gmail Sign-In: **Unlimited**, FREE ✓
- Email OTP: **Unlimited**, FREE ✓
- Phone OTP: **10,000 verifications/month** FREE
  - After: $0.06/verification
  - Use test numbers for development!

**Recommendation:**
1. Primary: Gmail (free, easiest)
2. Secondary: Email OTP (free, no phone needed)
3. Optional: Phone OTP (for special cases)

---

## 🔐 Security Notes

1. **Email/Phone Verification:**
   - Gmail: Email auto-verified by Google ✓
   - Phone OTP: Phone verified by SMS ✓
   - Email OTP: Email verified by magic link ✓

2. **Backend Validation:**
   - Updated to accept either email OR phone verification
   - Checks Firebase token validity
   - Prevents duplicate profiles

3. **Never Commit:**
   - `firebase-service-account.json` ✗
   - `google-services.json` ✗
   - `GoogleService-Info.plist` ✗
   - Already in `.gitignore` ✓

---

## 📚 Code Examples

### Complete Login Screen (Flutter)

See: `ilms/lib/features/auth/screens/auth_methods_example.dart`

Features:
- Google Sign-In button
- Phone number input
- OTP code input
- Error handling
- Loading states
- Resend OTP
- Change number

### Complete Login Page (React)

See: `src/app/components/auth/AuthMethodsExample.tsx`

Features:
- Google Sign-In button
- Phone number input
- OTP verification
- reCAPTCHA integration
- Error messages
- Responsive design

---

## 🚀 Next Steps

1. ✅ Enable Google & Phone auth in Firebase Console
2. ✅ Download service account JSON
3. ✅ Update `.env` files
4. ✅ Run `flutter pub get` in ilms folder
5. ✅ Copy example code to your login screens
6. ✅ Test with your Gmail account
7. ✅ Test with test phone number
8. ✅ Deploy!

---

## 📖 Documentation

- **Detailed Guide:** `GMAIL_OTP_AUTH_SETUP.md`
- **Firebase Setup:** `FIREBASE_SETUP.md`
- **Environment Variables:** `ENV_VARIABLES.md`
- **General Setup:** `README.md`

---

## ❓ Need Help?

**Common Questions:**

**Q: Which method should I use?**  
A: Gmail Sign-In is easiest and most user-friendly. Use Phone OTP only if needed.

**Q: Can users sign in with multiple methods?**  
A: Yes! Firebase can link multiple sign-in methods to one account.

**Q: What about password-based sign-in?**  
A: You still have the `/auth/login` endpoint for password-based login. These are additional methods.

**Q: Do I need to change my database?**  
A: No! Your database structure is already compatible. The `/auth/profile` endpoint handles all methods.

**Q: How do I handle profile creation?**  
A: After any sign-in method, check if user has a profile (call backend). If not, show profile creation form with tenant/role selection.

---

## ✅ Implementation Checklist

- [ ] Enable Google auth in Firebase Console
- [ ] Enable Phone auth in Firebase Console (optional)
- [ ] Configure OAuth consent screen
- [ ] Download firebase-service-account.json
- [ ] Update backend/.env
- [ ] Update src/.env with Firebase config
- [ ] Run flutter pub get
- [ ] Run npm install in src/
- [ ] Copy example code to login screens
- [ ] Add Google Sign-In button
- [ ] Add Phone OTP inputs
- [ ] Add reCAPTCHA container (web, phone auth)
- [ ] Test Gmail sign-in
- [ ] Test phone OTP with test number
- [ ] Update profile creation form
- [ ] Test end-to-end flow
- [ ] Deploy to production

---

**You're all set! 🎉**

Your LMS now supports modern, user-friendly authentication methods!
