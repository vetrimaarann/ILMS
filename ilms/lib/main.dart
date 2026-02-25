import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_core/firebase_core.dart';

import 'core/routes/app_router.dart';
import 'core/firebase/firebase_runtime_options.dart';
import 'core/theme/app_theme.dart';
import 'core/state/session_providers.dart';
import 'core/state/session_storage.dart';
import 'core/config/app_config.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final storage = SessionStorage();
  // Single-tenant Sunkidz app: tenant comes from build-time config.
  final initialTenantId = AppConfig.tenantId;
  final initialSession = await storage.loadSession();

  if (FirebaseRuntimeOptions.isConfigured) {
    await Firebase.initializeApp(options: FirebaseRuntimeOptions.currentPlatform);
  }

  runApp(
    ProviderScope(
      overrides: [
        selectedTenantIdProvider.overrideWith((ref) => initialTenantId),
        sessionProvider.overrideWith((ref) => initialSession),
      ],
      child: const IlmsApp(),
    ),
  );
}

class IlmsApp extends StatelessWidget {
  const IlmsApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'ILMS',
      theme: AppTheme.light(),
      routerConfig: appRouter,
      debugShowCheckedModeBanner: false,
    );
  }
}
