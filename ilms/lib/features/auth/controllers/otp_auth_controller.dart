import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class OtpAuthFailure implements Exception {
  OtpAuthFailure(this.message);
  final String message;
  @override
  String toString() => message;
}

class OtpAuthState {
  final String? verificationId;
  final int? resendToken;
  final bool isLoading;
  final String? error;
  final bool codeSent;

  OtpAuthState({
    this.verificationId,
    this.resendToken,
    this.isLoading = false,
    this.error,
    this.codeSent = false,
  });

  OtpAuthState copyWith({
    String? verificationId,
    int? resendToken,
    bool? isLoading,
    String? error,
    bool? codeSent,
  }) {
    return OtpAuthState(
      verificationId: verificationId ?? this.verificationId,
      resendToken: resendToken ?? this.resendToken,
      isLoading: isLoading ?? this.isLoading,
      error: error,
      codeSent: codeSent ?? this.codeSent,
    );
  }
}

class OtpAuthController extends StateNotifier<OtpAuthState> {
  OtpAuthController() : super(OtpAuthState());

  /// Send OTP to phone number
  Future<void> sendOtp({required String phoneNumber}) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      if (Firebase.apps.isEmpty) {
        throw OtpAuthFailure(
          'Firebase is not configured. Provide --dart-define FIREBASE_* values (web) or run flutterfire configure.',
        );
      }

      // Validate phone number format
      if (!phoneNumber.startsWith('+')) {
        throw OtpAuthFailure(
          'Phone number must include country code (e.g., +1234567890)',
        );
      }

      await FirebaseAuth.instance.verifyPhoneNumber(
        phoneNumber: phoneNumber,
        timeout: const Duration(seconds: 60),

        // Called when code is auto-retrieved (Android only)
        verificationCompleted: (PhoneAuthCredential credential) async {
          await FirebaseAuth.instance.signInWithCredential(credential);
        },

        // Called when verification fails
        verificationFailed: (FirebaseAuthException e) {
          String errorMessage = 'Verification failed';
          if (e.code == 'invalid-phone-number') {
            errorMessage = 'The phone number is invalid';
          } else if (e.code == 'too-many-requests') {
            errorMessage = 'Too many requests. Please try again later';
          } else {
            errorMessage = e.message ?? errorMessage;
          }
          state = state.copyWith(isLoading: false, error: errorMessage);
        },

        // Called when code is sent
        codeSent: (String verificationId, int? resendToken) {
          state = state.copyWith(
            verificationId: verificationId,
            resendToken: resendToken,
            isLoading: false,
            codeSent: true,
          );
        },

        // Called after timeout
        codeAutoRetrievalTimeout: (String verificationId) {
          state = state.copyWith(verificationId: verificationId);
        },
      );
    } catch (e) {
      final failure = e is OtpAuthFailure
          ? e
          : OtpAuthFailure('Failed to send OTP: $e');
      state = state.copyWith(isLoading: false, error: failure.message);
    }
  }

  /// Verify OTP code
  Future<User?> verifyOtp({required String code}) async {
    state = state.copyWith(isLoading: true, error: null);

    try {
      if (state.verificationId == null) {
        throw OtpAuthFailure(
          'No verification in progress. Please request OTP first.',
        );
      }

      // Validate code format
      if (code.length != 6 || !RegExp(r'^\d{6}$').hasMatch(code)) {
        throw OtpAuthFailure('OTP code must be 6 digits');
      }

      final credential = PhoneAuthProvider.credential(
        verificationId: state.verificationId!,
        smsCode: code,
      );

      final userCredential = await FirebaseAuth.instance.signInWithCredential(
        credential,
      );

      state = state.copyWith(isLoading: false);
      return userCredential.user;
    } catch (e) {
      String errorMessage = 'Invalid OTP code';
      if (e is FirebaseAuthException) {
        if (e.code == 'invalid-verification-code') {
          errorMessage = 'Invalid OTP code. Please try again';
        } else if (e.code == 'session-expired') {
          errorMessage = 'OTP expired. Please request a new code';
        } else {
          errorMessage = e.message ?? errorMessage;
        }
      }
      final failure = e is OtpAuthFailure ? e : OtpAuthFailure(errorMessage);
      state = state.copyWith(isLoading: false, error: failure.message);
      throw failure;
    }
  }

  /// Resend OTP
  Future<void> resendOtp({required String phoneNumber}) async {
    await sendOtp(phoneNumber: phoneNumber);
  }

  /// Reset state
  void reset() {
    state = OtpAuthState();
  }
}

final otpAuthControllerProvider =
    StateNotifierProvider<OtpAuthController, OtpAuthState>(
      (ref) => OtpAuthController(),
    );
