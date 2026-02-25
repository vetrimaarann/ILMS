class Session {
  const Session({
    required this.tenantId,
    required this.role,
    this.fullName,
    this.isDemo = false,
    this.email,
    this.accessToken,
  });

  final int tenantId;
  final String role;
  final String? fullName;
  final bool isDemo;
  final String? email;
  final String? accessToken;
}

