import 'package:shared_preferences/shared_preferences.dart';

import 'session.dart';

const _kTenantIdKey = 'ilms.selectedTenantId';
const _kSessionTenantIdKey = 'ilms.session.tenantId';
const _kSessionRoleKey = 'ilms.session.role';
const _kSessionFullNameKey = 'ilms.session.fullName';
const _kSessionIsDemoKey = 'ilms.session.isDemo';
const _kSessionEmailKey = 'ilms.session.email';
const _kSessionAccessTokenKey = 'ilms.session.accessToken';

class SessionStorage {
  const SessionStorage();

  Future<int> loadSelectedTenantId() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_kTenantIdKey) ?? 0;
  }

  Future<void> saveSelectedTenantId(int tenantId) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt(_kTenantIdKey, tenantId);
  }

  Future<Session?> loadSession() async {
    final prefs = await SharedPreferences.getInstance();
    final tenantId = prefs.getInt(_kSessionTenantIdKey);
    final role = prefs.getString(_kSessionRoleKey);
    final fullName = prefs.getString(_kSessionFullNameKey);
    final isDemo = prefs.getBool(_kSessionIsDemoKey) ?? false;
    final email = prefs.getString(_kSessionEmailKey);
    final accessToken = prefs.getString(_kSessionAccessTokenKey);

    if (tenantId == null || role == null || role.isEmpty) return null;
    return Session(
      tenantId: tenantId,
      role: role,
      fullName: fullName,
      isDemo: isDemo,
      email: email,
      accessToken: accessToken,
    );
  }

  Future<void> saveSession(Session? session) async {
    final prefs = await SharedPreferences.getInstance();
    if (session == null) {
      await prefs.remove(_kSessionTenantIdKey);
      await prefs.remove(_kSessionRoleKey);
      await prefs.remove(_kSessionFullNameKey);
      await prefs.remove(_kSessionIsDemoKey);
      await prefs.remove(_kSessionEmailKey);
      await prefs.remove(_kSessionAccessTokenKey);
      return;
    }
    await prefs.setInt(_kSessionTenantIdKey, session.tenantId);
    await prefs.setString(_kSessionRoleKey, session.role);
    if (session.fullName != null && session.fullName!.isNotEmpty) {
      await prefs.setString(_kSessionFullNameKey, session.fullName!);
    } else {
      await prefs.remove(_kSessionFullNameKey);
    }
    await prefs.setBool(_kSessionIsDemoKey, session.isDemo);
    if (session.email != null && session.email!.isNotEmpty) {
      await prefs.setString(_kSessionEmailKey, session.email!);
    } else {
      await prefs.remove(_kSessionEmailKey);
    }
    if (session.accessToken != null && session.accessToken!.isNotEmpty) {
      await prefs.setString(_kSessionAccessTokenKey, session.accessToken!);
    } else {
      await prefs.remove(_kSessionAccessTokenKey);
    }
  }
}

