import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:google_sign_in/google_sign_in.dart';

import '../../../core/state/session.dart';
import '../../../core/state/session_providers.dart';

class AuthFailure implements Exception {
  AuthFailure(this.message);
  final String message;
  @override
  String toString() => message;
}

const _kPendingEmailKey = 'ilms.auth.pendingEmailForLink';

class AuthController extends AsyncNotifier<Session?> {
  @override
  Future<Session?> build() async {
    return ref.watch(sessionProvider);
  }

  Future<void> sendEmailLink({
    required int tenantId,
    required String email,
    required String role,
  }) async {
    state = const AsyncLoading();
    try {
      if (Firebase.apps.isEmpty) {
        throw AuthFailure(
          'Firebase is not configured. Provide --dart-define FIREBASE_* values (web) or run flutterfire configure.',
        );
      }
      final normalizedEmail = email.trim();
      if (normalizedEmail.isEmpty) throw AuthFailure('Email is required');

      final storage = ref.read(sessionStorageProvider);
      await storage.saveSelectedTenantId(tenantId);

      final nextSession = Session(
        tenantId: tenantId,
        role: role,
        isDemo: false,
        email: normalizedEmail,
      );

      ref.read(sessionProvider.notifier).state = nextSession;
      await storage.saveSession(nextSession);

      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_kPendingEmailKey, normalizedEmail);

      final continueUrl = '${Uri.base.origin}/login';
      final actionCodeSettings = ActionCodeSettings(
        url: continueUrl,
        handleCodeInApp: true,
        androidPackageName: 'com.example.ilms',
        androidInstallApp: true,
      );

      await FirebaseAuth.instance.sendSignInLinkToEmail(
        email: normalizedEmail,
        actionCodeSettings: actionCodeSettings,
      );

      state = AsyncData(nextSession);
    } catch (e) {
      final failure = e is AuthFailure
          ? e
          : AuthFailure('Failed to send sign-in link: $e');
      state = AsyncError(failure, StackTrace.current);
      throw failure;
    }
  }

  Future<bool> completeEmailLinkSignInIfPresent({
    required String currentUrl,
  }) async {
    try {
      if (Firebase.apps.isEmpty) return false;
      final auth = FirebaseAuth.instance;
      if (!auth.isSignInWithEmailLink(currentUrl)) return false;

      final prefs = await SharedPreferences.getInstance();
      final email = prefs.getString(_kPendingEmailKey) ?? state.value?.email;
      if (email == null || email.isEmpty) {
        throw AuthFailure(
          'Missing email for sign-in link. Please request a new link.',
        );
      }

      await auth.signInWithEmailLink(email: email, emailLink: currentUrl);
      await prefs.remove(_kPendingEmailKey);
      return true;
    } catch (e) {
      final failure = e is AuthFailure
          ? e
          : AuthFailure('Failed to complete sign-in: $e');
      state = AsyncError(failure, StackTrace.current);
      throw failure;
    }
  }

  Future<void> signOut() async {
    await FirebaseAuth.instance.signOut();
    await GoogleSignIn().signOut(); // Also sign out from Google
    ref.read(sessionProvider.notifier).state = null;
    final storage = ref.read(sessionStorageProvider);
    await storage.saveSession(null);
  }

  /// Sign in with Google (Gmail account)
  Future<User?> signInWithGoogle() async {
    state = const AsyncLoading();
    try {
      if (Firebase.apps.isEmpty) {
        throw AuthFailure(
          'Firebase is not configured. Provide --dart-define FIREBASE_* values (web) or run flutterfire configure.',
        );
      }

      print('🔐 [AuthController] Creating GoogleSignIn instance...');
      // Trigger the Google Sign-In flow
      final GoogleSignInAccount? googleUser = await GoogleSignIn(
        scopes: ['email', 'profile'],
      ).signIn();
      print('🔐 [AuthController] GoogleSignIn.signIn() returned: $googleUser');

      if (googleUser == null) {
        print('❌ [AuthController] User cancelled the sign-in');
        // User cancelled the sign-in
        state = const AsyncData(null);
        return null;
      }

      print('✅ [AuthController] Got Google user: ${googleUser.email}');

      // Obtain the auth details from the request
      print('🔐 [AuthController] Getting authentication details...');
      final GoogleSignInAuthentication googleAuth =
          await googleUser.authentication;
      print(
        '✅ [AuthController] Got auth: accessToken=${googleAuth.accessToken != null}, idToken=${googleAuth.idToken != null}',
      );

      // Create a new credential
      final credential = GoogleAuthProvider.credential(
        accessToken: googleAuth.accessToken,
        idToken: googleAuth.idToken,
      );

      // Sign in to Firebase with the Google credential
      print('🔐 [AuthController] Signing in with Firebase...');
      final userCredential = await FirebaseAuth.instance.signInWithCredential(
        credential,
      );

      print(
        '✅ [AuthController] Firebase sign-in successful: ${userCredential.user?.email}',
      );
      state = const AsyncData(null);
      return userCredential.user;
    } catch (e) {
      print('❌ [AuthController] Error in signInWithGoogle: $e');
      final failure = e is AuthFailure
          ? e
          : AuthFailure('Google sign-in failed: $e');
      state = AsyncError(failure, StackTrace.current);
      throw failure;
    }
  }
}

final authControllerProvider = AsyncNotifierProvider<AuthController, Session?>(
  AuthController.new,
);
