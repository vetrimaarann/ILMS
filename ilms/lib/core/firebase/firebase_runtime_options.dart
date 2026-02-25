import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/foundation.dart';

const _apiKey = String.fromEnvironment('FIREBASE_API_KEY', defaultValue: '');
const _appId = String.fromEnvironment('FIREBASE_APP_ID', defaultValue: '');
const _senderId = String.fromEnvironment('FIREBASE_MESSAGING_SENDER_ID', defaultValue: '');
const _projectId = String.fromEnvironment('FIREBASE_PROJECT_ID', defaultValue: '');
const _authDomain = String.fromEnvironment('FIREBASE_AUTH_DOMAIN', defaultValue: '');
const _storageBucket = String.fromEnvironment('FIREBASE_STORAGE_BUCKET', defaultValue: '');
const _measurementId = String.fromEnvironment('FIREBASE_MEASUREMENT_ID', defaultValue: '');

class FirebaseRuntimeOptions {
  static bool get isConfigured {
    if (_apiKey.isEmpty || _appId.isEmpty || _senderId.isEmpty || _projectId.isEmpty) return false;
    if (kIsWeb) {
      if (_authDomain.isEmpty) return false;
    }
    return true;
  }

  static FirebaseOptions get currentPlatform {
    if (!isConfigured) {
      throw StateError(
        'Firebase is not configured. Provide --dart-define values for '
        'FIREBASE_API_KEY, FIREBASE_APP_ID, FIREBASE_MESSAGING_SENDER_ID, FIREBASE_PROJECT_ID'
        '${kIsWeb ? ", FIREBASE_AUTH_DOMAIN" : ""}.',
      );
    }

    return FirebaseOptions(
      apiKey: _apiKey,
      appId: _appId,
      messagingSenderId: _senderId,
      projectId: _projectId,
      authDomain: kIsWeb ? _authDomain : null,
      storageBucket: _storageBucket.isNotEmpty ? _storageBucket : null,
      measurementId: _measurementId.isNotEmpty ? _measurementId : null,
    );
  }
}

