import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'session.dart';
import 'session_storage.dart';

final selectedTenantIdProvider = StateProvider<int>((ref) => 0);

final sessionProvider = StateProvider<Session?>((ref) => null);

final sessionStorageProvider = Provider<SessionStorage>((ref) => const SessionStorage());

