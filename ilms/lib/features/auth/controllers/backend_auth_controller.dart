import 'package:dio/dio.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/config/app_config.dart';
import '../../../core/network/dio_provider.dart';
import '../../../core/state/session.dart';
import '../../../core/state/session_providers.dart';

class BackendAuthFailure implements Exception {
  BackendAuthFailure(this.message);
  final String message;
  @override
  String toString() => message;
}

class BackendAuthController {
  BackendAuthController(this.ref);

  final Ref ref;

  int get _tenantId => AppConfig.tenantId;

  Dio get _dio => ref.read(dioProvider);

  Future<Map<String, dynamic>> _fetchMe({
    required int tenantId,
    required String accessToken,
  }) async {
    final res = await _dio.get(
      '/me',
      options: Options(
        headers: {
          'X-Tenant-Id': tenantId,
          'Authorization': 'Bearer $accessToken',
        },
      ),
    );
    return (res.data as Map<String, dynamic>)['item'] as Map<String, dynamic>;
  }

  Future<Session> loginEmailPassword({
    required String email,
    required String password,
  }) async {
    final normalizedEmail = email.trim();
    if (normalizedEmail.isEmpty) throw BackendAuthFailure('Email is required');
    if (password.isEmpty) throw BackendAuthFailure('Password is required');

    try {
      final tenantId = _tenantId;
      final res = await _dio.post(
        '/auth/login',
        data: {
          'tenant_id': tenantId,
          'email': normalizedEmail,
          'password': password,
        },
      );
      final token = (res.data as Map<String, dynamic>)['access_token']?.toString() ?? '';
      if (token.isEmpty) throw BackendAuthFailure('Missing access token');

      final me = await _fetchMe(tenantId: tenantId, accessToken: token);
      final role = (me['role_name'] as String?)?.trim() ?? '';
      final fullName = (me['full_name'] as String?)?.trim();
      final meEmail = (me['email'] as String?)?.trim();
      if (role.isEmpty) throw BackendAuthFailure('Missing role from /me');

      final session = Session(
        tenantId: tenantId,
        role: role,
        fullName: fullName,
        isDemo: false,
        email: meEmail?.isNotEmpty == true ? meEmail : normalizedEmail,
        accessToken: token,
      );

      ref.read(sessionProvider.notifier).state = session;
      await ref.read(sessionStorageProvider).saveSession(session);
      return session;
    } on DioException catch (e) {
      final detail = e.response?.data;
      final msg = detail is Map && detail['detail'] is String
          ? detail['detail'] as String
          : (detail?.toString() ?? e.message ?? e.type.name);
      throw BackendAuthFailure(msg);
    } catch (e) {
      throw e is BackendAuthFailure ? e : BackendAuthFailure('Login failed: $e');
    }
  }

  Future<String> requestAccess({
    required String roleName,
    required String fullName,
    required String email,
    required String password,
  }) async {
    final normalizedEmail = email.trim();
    final normalizedName = fullName.trim();
    if (normalizedName.isEmpty) throw BackendAuthFailure('Full name is required');
    if (normalizedEmail.isEmpty) throw BackendAuthFailure('Email is required');
    if (password.isEmpty) throw BackendAuthFailure('Password is required');
    if (roleName != 'staff' && roleName != 'coordinator') {
      throw BackendAuthFailure('Invalid role for request access');
    }

    try {
      final res = await _dio.post(
        '/auth/register',
        data: {
          'tenant_id': _tenantId,
          'role_name': roleName,
          'full_name': normalizedName,
          'email': normalizedEmail,
          'password': password,
        },
      );
      final msg = (res.data as Map<String, dynamic>)['message']?.toString().trim();
      return (msg == null || msg.isEmpty)
          ? 'Request submitted. Await admin approval.'
          : msg;
    } on DioException catch (e) {
      final detail = e.response?.data;
      final msg = detail is Map && detail['detail'] is String
          ? detail['detail'] as String
          : (detail?.toString() ?? e.message ?? e.type.name);
      throw BackendAuthFailure(msg);
    } catch (e) {
      throw e is BackendAuthFailure
          ? e
          : BackendAuthFailure('Request access failed: $e');
    }
  }

  Future<Session> loginWithFirebaseIdToken({required String idToken}) async {
    if (idToken.trim().isEmpty) throw BackendAuthFailure('Missing Firebase ID token');
    try {
      final tenantId = _tenantId;
      final res = await _dio.post(
        '/auth/phone/login',
        data: {
          'tenant_id': tenantId,
          'id_token': idToken,
        },
      );
      final token = (res.data as Map<String, dynamic>)['access_token']?.toString() ?? '';
      if (token.isEmpty) throw BackendAuthFailure('Missing access token');

      final me = await _fetchMe(tenantId: tenantId, accessToken: token);
      final role = (me['role_name'] as String?)?.trim() ?? '';
      final fullName = (me['full_name'] as String?)?.trim();
      final meEmail = (me['email'] as String?)?.trim();
      if (role.isEmpty) throw BackendAuthFailure('Missing role from /me');

      final session = Session(
        tenantId: tenantId,
        role: role,
        fullName: fullName,
        isDemo: false,
        email: meEmail,
        accessToken: token,
      );

      ref.read(sessionProvider.notifier).state = session;
      await ref.read(sessionStorageProvider).saveSession(session);
      return session;
    } on DioException catch (e) {
      final detail = e.response?.data;
      final msg = detail is Map && detail['detail'] is String
          ? detail['detail'] as String
          : (detail?.toString() ?? e.message ?? e.type.name);
      throw BackendAuthFailure(msg);
    } catch (e) {
      throw e is BackendAuthFailure
          ? e
          : BackendAuthFailure('Phone login failed: $e');
    }
  }

  Future<void> logout() async {
    try {
      await FirebaseAuth.instance.signOut();
    } catch (_) {
      // Ignore if Firebase not configured / not signed in.
    }
    ref.read(sessionProvider.notifier).state = null;
    await ref.read(sessionStorageProvider).saveSession(null);
  }
}

final backendAuthControllerProvider = Provider<BackendAuthController>(
  (ref) => BackendAuthController(ref),
);

