import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_colors.dart';
import '../../../features/auth/controllers/backend_auth_controller.dart';
import '../../../features/auth/controllers/otp_auth_controller.dart';
import '../../../shared/widgets/sunkidz_logo.dart';

enum _StaffAuthMode { signIn, requestAccess }

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _fullNameController = TextEditingController();

  final _phoneController = TextEditingController();
  final _otpController = TextEditingController();

  var _staffMode = _StaffAuthMode.signIn;
  var _requestRole = 'staff';
  var _isSubmitting = false;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    _fullNameController.dispose();
    _phoneController.dispose();
    _otpController.dispose();
    super.dispose();
  }

  void _toast(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  String _homeRouteForRole(String role) {
    switch (role) {
      case 'school-admin':
        return '/school-admin';
      case 'coordinator':
        return '/coordinator';
      case 'staff':
        return '/staff';
      case 'bus-staff':
        return '/bus-staff';
      case 'parent':
        return '/parent';
      default:
        return '/login';
    }
  }

  Future<void> _loginEmailPassword() async {
    final auth = ref.read(backendAuthControllerProvider);
    setState(() => _isSubmitting = true);
    try {
      final session = await auth.loginEmailPassword(
        email: _emailController.text,
        password: _passwordController.text,
      );
      if (!mounted) return;
      context.go(_homeRouteForRole(session.role));
    } on BackendAuthFailure catch (e) {
      _toast(e.message);
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  Future<void> _requestAccess() async {
    final auth = ref.read(backendAuthControllerProvider);
    setState(() => _isSubmitting = true);
    try {
      final msg = await auth.requestAccess(
        roleName: _requestRole,
        fullName: _fullNameController.text,
        email: _emailController.text,
        password: _passwordController.text,
      );
      _toast(msg);
      if (!mounted) return;
      setState(() => _staffMode = _StaffAuthMode.signIn);
    } on BackendAuthFailure catch (e) {
      _toast(e.message);
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  Future<void> _sendOtp() async {
    final controller = ref.read(otpAuthControllerProvider.notifier);
    await controller.sendOtp(phoneNumber: _phoneController.text.trim());
  }

  Future<void> _verifyOtpAndLogin() async {
    final otp = ref.read(otpAuthControllerProvider.notifier);
    setState(() => _isSubmitting = true);
    try {
      final user = await otp.verifyOtp(code: _otpController.text.trim());
      if (user == null) {
        throw BackendAuthFailure('OTP verification failed. Please try again.');
      }
      final idToken = await user.getIdToken();
      if (idToken == null || idToken.trim().isEmpty) {
        throw BackendAuthFailure('Failed to get Firebase ID token. Please try again.');
      }
      final session = await ref
          .read(backendAuthControllerProvider)
          .loginWithFirebaseIdToken(idToken: idToken);
      if (!mounted) return;
      context.go(_homeRouteForRole(session.role));
    } on BackendAuthFailure catch (e) {
      _toast(e.message);
    } catch (e) {
      _toast(e.toString());
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final otpState = ref.watch(otpAuthControllerProvider);

    return DefaultTabController(
      length: 2,
      child: Scaffold(
        backgroundColor: AppColors.background,
        body: SafeArea(
          child: Center(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24),
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 480),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const SizedBox(height: 12),
                    Center(
                      child: Container(
                        width: 96,
                        height: 96,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: const [
                            BoxShadow(
                              color: Color(0x1A0F172A),
                              blurRadius: 24,
                              offset: Offset(0, 12),
                            ),
                          ],
                        ),
                        child: const Padding(
                          padding: EdgeInsets.all(10),
                          child: SunkidzLogo(height: 76),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Sunkidz ILMS',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w900,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Sign in to continue',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: AppColors.textSecondary),
                    ),
                    const SizedBox(height: 18),
                    Container(
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: AppColors.border),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x140F172A),
                            blurRadius: 20,
                            offset: Offset(0, 12),
                          ),
                        ],
                      ),
                      child: Column(
                        children: [
                          const TabBar(
                            labelColor: AppColors.primary,
                            unselectedLabelColor: AppColors.textSecondary,
                            indicatorColor: AppColors.primary,
                            tabs: [
                              Tab(text: 'Admin / Staff'),
                              Tab(text: 'Parent'),
                            ],
                          ),
                          SizedBox(
                            height: otpState.codeSent ? 520 : 430,
                            child: TabBarView(
                              children: [
                                _buildStaffTab(),
                                _buildParentTab(otpState),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 20),
                    const Text(
                      'Powered by Exora Solutions',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: AppColors.textSecondary),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildStaffTab() {
    final isRequest = _staffMode == _StaffAuthMode.requestAccess;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              ChoiceChip(
                label: const Text('Sign In'),
                selected: _staffMode == _StaffAuthMode.signIn,
                onSelected: _isSubmitting
                    ? null
                    : (_) => setState(() => _staffMode = _StaffAuthMode.signIn),
              ),
              const SizedBox(width: 10),
              ChoiceChip(
                label: const Text('Request Access'),
                selected: _staffMode == _StaffAuthMode.requestAccess,
                onSelected: _isSubmitting
                    ? null
                    : (_) =>
                        setState(() => _staffMode = _StaffAuthMode.requestAccess),
              ),
            ],
          ),
          const SizedBox(height: 12),
          if (isRequest)
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFFF1F5FF),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFE2E8F0)),
              ),
              child: const Text(
                'New staff/coordinator accounts require approval by the School Admin before login.',
                style: TextStyle(color: AppColors.textSecondary),
              ),
            ),
          const SizedBox(height: 12),
          if (isRequest) ...[
            TextField(
              controller: _fullNameController,
              textInputAction: TextInputAction.next,
              decoration: const InputDecoration(
                labelText: 'Full name',
                border: OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              value: _requestRole,
              decoration: const InputDecoration(
                labelText: 'Role requesting access',
                border: OutlineInputBorder(),
              ),
              items: const [
                DropdownMenuItem(value: 'staff', child: Text('Staff')),
                DropdownMenuItem(value: 'coordinator', child: Text('Coordinator')),
              ],
              onChanged: _isSubmitting
                  ? null
                  : (v) => setState(() => _requestRole = v ?? 'staff'),
            ),
            const SizedBox(height: 12),
          ],
          TextField(
            controller: _emailController,
            keyboardType: TextInputType.emailAddress,
            textInputAction: TextInputAction.next,
            decoration: const InputDecoration(
              labelText: 'Email',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _passwordController,
            obscureText: true,
            textInputAction: TextInputAction.done,
            decoration: const InputDecoration(
              labelText: 'Password',
              border: OutlineInputBorder(),
            ),
            onSubmitted: (_) {
              if (_isSubmitting) return;
              if (isRequest) {
                _requestAccess();
              } else {
                _loginEmailPassword();
              }
            },
          ),
          const Spacer(),
          FilledButton(
            onPressed: _isSubmitting
                ? null
                : (isRequest ? _requestAccess : _loginEmailPassword),
            child: Text(_isSubmitting
                ? 'Please wait...'
                : (isRequest ? 'Submit request' : 'Sign in')),
          ),
        ],
      ),
    );
  }

  Widget _buildParentTab(OtpAuthState otpState) {
    final firebaseReady = Firebase.apps.isNotEmpty;
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (!firebaseReady)
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF7ED),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFFED7AA)),
              ),
              child: const Text(
                'Firebase is not configured. Provide --dart-define FIREBASE_* values to enable Phone OTP login.',
                style: TextStyle(color: AppColors.textSecondary),
              ),
            ),
          if (!firebaseReady) const SizedBox(height: 12),
          TextField(
            controller: _phoneController,
            keyboardType: TextInputType.phone,
            textInputAction: otpState.codeSent ? TextInputAction.next : TextInputAction.done,
            decoration: const InputDecoration(
              labelText: 'Phone number (with country code)',
              hintText: '+91XXXXXXXXXX',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 12),
          if (otpState.codeSent) ...[
            TextField(
              controller: _otpController,
              keyboardType: TextInputType.number,
              textInputAction: TextInputAction.done,
              decoration: const InputDecoration(
                labelText: 'OTP',
                border: OutlineInputBorder(),
              ),
              onSubmitted: (_) {
                if (_isSubmitting || otpState.isLoading || !firebaseReady) return;
                _verifyOtpAndLogin();
              },
            ),
            const SizedBox(height: 12),
          ],
          if (otpState.error != null && otpState.error!.isNotEmpty) ...[
            Text(
              otpState.error!,
              style: const TextStyle(color: Colors.red),
            ),
            const SizedBox(height: 10),
          ],
          if (otpState.isLoading)
            const Center(child: Padding(padding: EdgeInsets.all(12), child: CircularProgressIndicator())),
          const Spacer(),
          if (!otpState.codeSent)
            FilledButton(
              onPressed: (_isSubmitting || otpState.isLoading || !firebaseReady) ? null : _sendOtp,
              child: Text(_isSubmitting || otpState.isLoading ? 'Please wait...' : 'Send OTP'),
            )
          else
            FilledButton(
              onPressed: (_isSubmitting || otpState.isLoading || !firebaseReady) ? null : _verifyOtpAndLogin,
              child: Text(_isSubmitting || otpState.isLoading ? 'Please wait...' : 'Verify & login'),
            ),
        ],
      ),
    );
  }
}

