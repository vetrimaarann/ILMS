# Phone OTP Setup Guide - Your Project

## ✅ You Already Have

- ✅ Flutter OTP controller created (`otp_auth_controller.dart`)
- ✅ UI example ready to use (`auth_methods_example.dart`)
- ✅ Firebase Auth package in pubspec.yaml

## 🚀 What You Need to Do

### Step 1: Enable Phone Auth in Firebase Console

You're already there! Just do this:

1. Click **"Sign-in method"** tab (next to Templates)
2. Find **"Phone"** in the list
3. Click it → Toggle **Enable**
4. Click **Save**

### Step 2: Add Test Phone Numbers (For Testing - No Real SMS!)

Still in the Phone provider settings:

1. Scroll to **"Phone numbers for testing"**
2. Click **"Add phone number"**
3. Enter:
   - **Phone:** `+1 650-555-3434`
   - **Code:** `123456`
4. Click **Add**

Now you can test without sending real SMS messages!

### Step 3: Get Google Services File for Android

1. In Firebase Console, click ⚙️ → **Project Settings**
2. Scroll to **"Your apps"**
3. Click the **Android** icon (or find your Android app if already added)
4. If not added yet:
   - Click **"Add app"** → Android icon
   - **Package name:** `com.example.ilms`
   - **App nickname:** ILMS Android
   - Click **Register app**
5. Click **"Download google-services.json"**
6. Save to: `ilms/android/app/google-services.json`

### Step 4: Update Android Build Files

**File:** `ilms/android/build.gradle.kts`

Add Google Services plugin:

```kotlin
plugins {
    id("com.android.application") version "8.11.1" apply false
    id("org.jetbrains.kotlin.android") version "2.2.20" apply false
    // Add this line:
    id("com.google.gms.google-services") version "4.4.1" apply false
}
```

**File:** `ilms/android/app/build.gradle.kts`

Add at the top (after the existing plugins):

```kotlin
plugins {
    id("com.android.application")
    id("kotlin-android")
    id("dev.flutter.flutter-gradle-plugin")
    // Add this line:
    id("com.google.gms.google-services")
}
```

### Step 5: Test Phone OTP

Now you can test!

```bash
cd ilms
flutter run
```

**In your app:**
1. Enter test phone: `+1 650-555-3434`
2. Click "Send OTP"
3. Enter code: `123456`
4. Should sign in successfully! ✅

---

## 🧪 Using the Code

The code is already in your project! Use it like this:

### Send OTP
```dart
await ref.read(otpAuthControllerProvider.notifier).sendOtp(
  phoneNumber: '+1 650-555-3434',  // Test number
);
```

### Verify OTP
```dart
final user = await ref.read(otpAuthControllerProvider.notifier).verifyOtp(
  code: '123456',  // Test code
);
```

### Full Example
Check: `ilms/lib/features/auth/screens/auth_methods_example.dart`

Copy the UI code from there to your login screen!

---

## 📱 For Real Phone Numbers

Once testing works:

1. Remove test numbers (or keep for dev)
2. Use real phone numbers: `+1234567890` (with country code)
3. Users will receive real SMS
4. Free tier: **10,000 SMS/month**

---

## ⚠️ Common Issues

**"reCAPTCHA failed"** - Need to:
1. Get SHA-1 hash: `cd android && ./gradlew signingReport`
2. Add to Firebase Console → Project Settings → Your app

**"SMS not sent"** - Make sure:
- Phone number has country code (`+1...`)
- Phone auth enabled in Firebase
- google-services.json in correct location

---

## ✅ Quick Checklist

- [ ] Enable Phone provider in Firebase Console
- [ ] Add test phone number (+1 650-555-3434)
- [ ] Download google-services.json to android/app/
- [ ] Update build.gradle.kts files
- [ ] Run `flutter run`
- [ ] Test with test phone number
- [ ] Works! 🎉

---

That's it! The code is ready, you just need the Firebase configuration.
