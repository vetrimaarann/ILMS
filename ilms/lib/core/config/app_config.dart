class AppConfig {
  static const _tenantIdStr = String.fromEnvironment('TENANT_ID', defaultValue: '');

  static int get tenantId {
    final raw = _tenantIdStr.trim();
    if (raw.isEmpty) {
      throw StateError(
        'TENANT_ID is not configured. Run Flutter with --dart-define TENANT_ID=<sunkidzTenantId>.',
      );
    }
    final parsed = int.tryParse(raw);
    if (parsed == null || parsed <= 0) {
      throw StateError('Invalid TENANT_ID: $raw');
    }
    return parsed;
  }
}

