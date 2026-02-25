import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../state/session_providers.dart';

String _defaultBaseUrl() {
  const override = String.fromEnvironment('API_BASE_URL', defaultValue: '');
  if (override.isNotEmpty) return override;
  if (kIsWeb) return 'http://127.0.0.1:8000';
  if (defaultTargetPlatform == TargetPlatform.android) return 'http://10.0.2.2:8000';
  return 'http://127.0.0.1:8000';
}

final dioProvider = Provider<Dio>((ref) {
  final session = ref.watch(sessionProvider);
  final dio = Dio(
    BaseOptions(
      baseUrl: _defaultBaseUrl(),
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 20),
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        final s = session;
        if (s != null && !s.isDemo) {
          options.headers['X-Tenant-Id'] = s.tenantId;
          if (s.accessToken != null && s.accessToken!.isNotEmpty) {
            options.headers['Authorization'] = 'Bearer ${s.accessToken}';
          }
        }
        handler.next(options);
      },
      onError: (e, handler) async {
        final s = session;
        final alreadyRetried = e.requestOptions.extra['retried'] == true;
        if (!alreadyRetried && s != null && !s.isDemo && e.response?.statusCode == 401) {
          // No refresh tokens in v1; let the caller handle re-auth.
          e.requestOptions.extra['retried'] = true;
        }
        handler.next(e);
      },
    ),
  );

  return dio;
});

