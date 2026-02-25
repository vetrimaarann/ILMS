import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_auth/firebase_auth.dart';

import '../controllers/auth_controller.dart';
import '../controllers/otp_auth_controller.dart';
import 'create_profile_screen.dart';

/// Example: Login screen with Google Sign-In and Phone OTP
///
/// This shows how to integrate the authentication methods.
/// You can add this to your existing login screen.

class AuthMethodsExample extends ConsumerStatefulWidget {
  const AuthMethodsExample({super.key});

  @override
  ConsumerState<AuthMethodsExample> createState() => _AuthMethodsExampleState();
}

class _AuthMethodsExampleState extends ConsumerState<AuthMethodsExample> {
  final _phoneController = TextEditingController();
  final _otpController = TextEditingController();
  bool _showOtpInput = false;

  @override
  void dispose() {
    _phoneController.dispose();
    _otpController.dispose();
    super.dispose();
  }

  Future<void> _handleGoogleSignIn() async {
    try {
      final authController = ref.read(authControllerProvider.notifier);
      final user = await authController.signInWithGoogle();

      if (user == null) {
        // User cancelled sign-in
        return;
      }

      if (!mounted) return;

      // User signed in successfully
      // Navigate to profile creation or dashboard
      Navigator.push(
        context,
        MaterialPageRoute(builder: (context) => const CreateProfileScreen()),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Google sign-in failed: $e')));
    }
  }

  Future<void> _sendPhoneOtp() async {
    final phoneNumber = _phoneController.text.trim();

    if (phoneNumber.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter phone number')),
      );
      return;
    }

    if (!phoneNumber.startsWith('+')) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text(
            'Phone number must include country code (e.g., +1234567890)',
          ),
        ),
      );
      return;
    }

    try {
      await ref
          .read(otpAuthControllerProvider.notifier)
          .sendOtp(phoneNumber: phoneNumber);

      setState(() {
        _showOtpInput = true;
      });

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('OTP sent! Check your messages.')),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Failed to send OTP: $e')));
    }
  }

  Future<void> _verifyOtp() async {
    final code = _otpController.text.trim();

    if (code.isEmpty || code.length != 6) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter 6-digit OTP code')),
      );
      return;
    }

    try {
      final user = await ref
          .read(otpAuthControllerProvider.notifier)
          .verifyOtp(code: code);

      if (user == null) return;

      if (!mounted) return;

      // Navigate to profile creation
      Navigator.push(
        context,
        MaterialPageRoute(builder: (context) => const CreateProfileScreen()),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text('Invalid OTP: $e')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final otpState = ref.watch(otpAuthControllerProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Sign In')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Logo or title
            const Text(
              'Welcome to ILMS',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 48),

            // Google Sign-In Button
            ElevatedButton.icon(
              onPressed: _handleGoogleSignIn,
              icon: Image.network(
                'https://www.google.com/favicon.ico',
                width: 20,
                height: 20,
                errorBuilder: (context, error, stackTrace) =>
                    const Icon(Icons.g_mobiledata),
              ),
              label: const Text('Sign in with Google'),
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
                backgroundColor: Colors.white,
                foregroundColor: Colors.black87,
              ),
            ),

            const SizedBox(height: 24),

            // Divider
            const Row(
              children: [
                Expanded(child: Divider()),
                Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16),
                  child: Text('OR'),
                ),
                Expanded(child: Divider()),
              ],
            ),

            const SizedBox(height: 24),

            // Phone OTP Section
            const Text(
              'Sign in with Phone',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
            ),
            const SizedBox(height: 16),

            // Phone number input
            TextField(
              controller: _phoneController,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(
                labelText: 'Phone Number',
                hintText: '+1234567890',
                prefixIcon: Icon(Icons.phone),
                border: OutlineInputBorder(),
                helperText: 'Include country code (e.g., +1 for US)',
              ),
              enabled: !_showOtpInput,
            ),

            const SizedBox(height: 16),

            // OTP input (shown after code is sent)
            if (_showOtpInput) ...[
              TextField(
                controller: _otpController,
                keyboardType: TextInputType.number,
                maxLength: 6,
                decoration: const InputDecoration(
                  labelText: 'OTP Code',
                  hintText: '123456',
                  prefixIcon: Icon(Icons.mail_lock),
                  border: OutlineInputBorder(),
                ),
              ),
              const SizedBox(height: 16),
            ],

            // Send OTP or Verify button
            if (!_showOtpInput)
              ElevatedButton(
                onPressed: otpState.isLoading ? null : _sendPhoneOtp,
                style: ElevatedButton.styleFrom(
                  padding: const EdgeInsets.symmetric(vertical: 16),
                ),
                child: otpState.isLoading
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Text('Send OTP'),
              )
            else
              Column(
                children: [
                  ElevatedButton(
                    onPressed: otpState.isLoading ? null : _verifyOtp,
                    style: ElevatedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 16),
                    ),
                    child: otpState.isLoading
                        ? const SizedBox(
                            height: 20,
                            width: 20,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : const Text('Verify OTP'),
                  ),
                  const SizedBox(height: 8),
                  TextButton(
                    onPressed: () {
                      setState(() {
                        _showOtpInput = false;
                        _otpController.clear();
                      });
                      ref.read(otpAuthControllerProvider.notifier).reset();
                    },
                    child: const Text('Change phone number'),
                  ),
                  TextButton(
                    onPressed: _sendPhoneOtp,
                    child: const Text('Resend OTP'),
                  ),
                ],
              ),

            // Error message
            if (otpState.error != null) ...[
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.red.shade50,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.red.shade200),
                ),
                child: Row(
                  children: [
                    Icon(Icons.error_outline, color: Colors.red.shade700),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        otpState.error!,
                        style: TextStyle(color: Colors.red.shade700),
                      ),
                    ),
                  ],
                ),
              ),
            ],

            const SizedBox(height: 24),

            // Additional info
            const Text(
              'By signing in, you agree to our Terms of Service and Privacy Policy',
              style: TextStyle(fontSize: 12, color: Colors.grey),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      ),
    );
  }
}
