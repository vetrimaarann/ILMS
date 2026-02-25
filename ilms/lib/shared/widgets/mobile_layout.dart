import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/app_colors.dart';
import '../../core/state/session_providers.dart';
import '../../features/auth/controllers/backend_auth_controller.dart';
import '../screens/compose_message_screen.dart';
import '../screens/inbox_screen.dart';
import 'bottom_nav_bar.dart';
import 'sunkidz_logo.dart';

class NavItem {
  const NavItem({required this.icon, required this.label, required this.route});

  final IconData icon;
  final String label;
  final String route;
}

class MobileLayout extends ConsumerWidget {
  const MobileLayout({
    super.key,
    required this.userName,
    required this.userRole,
    required this.navigationItems,
    required this.child,
    this.notificationCount = 0,
  });

  final String userName;
  final String userRole;
  final int notificationCount;
  final List<NavItem> navigationItems;
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final location = GoRouterState.of(context).uri.toString();
    final bottomItems = navigationItems.take(4).toList();

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: Colors.white,
        foregroundColor: AppColors.textPrimary,
        elevation: 0,
        titleSpacing: 8,
        title: Row(
          children: const [
            SunkidzLogo(height: 28),
            SizedBox(width: 10),
            Text('Sunkidz', style: TextStyle(fontWeight: FontWeight.w900)),
          ],
        ),
        actions: [
          IconButton(
            onPressed: () {
              Navigator.of(context).push(MaterialPageRoute(builder: (_) => const InboxScreen()));
            },
            icon: Stack(
              clipBehavior: Clip.none,
              children: [
                const Icon(Icons.notifications_none, color: AppColors.textSecondary, size: 26),
                if (notificationCount > 0)
                  Positioned(
                    right: -2,
                    top: -2,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                      decoration: BoxDecoration(
                        color: AppColors.warning,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        '$notificationCount',
                        style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w900),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 6),
        ],
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(44),
          child: Container(
            width: double.infinity,
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
            decoration: const BoxDecoration(
              border: Border(bottom: BorderSide(color: AppColors.border)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(userName, style: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                const SizedBox(height: 2),
                Text(userRole, style: const TextStyle(fontSize: 14, color: AppColors.textSecondary)),
              ],
            ),
          ),
        ),
      ),
      drawer: Drawer(
        child: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    CircleAvatar(
                      backgroundColor: AppColors.primary,
                      child: Text(userName.isNotEmpty ? userName[0].toUpperCase() : '?', style: const TextStyle(color: Colors.white)),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const SunkidzLogo(height: 24),
                          const SizedBox(height: 8),
                          Text(userName, style: const TextStyle(fontWeight: FontWeight.w800)),
                          Text(userRole, style: const TextStyle(color: AppColors.textSecondary)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: ListView(
                  children: [
                    for (final item in navigationItems)
                      ListTile(
                        leading: Icon(item.icon, color: location == item.route ? AppColors.primary : AppColors.textSecondary),
                        title: Text(item.label),
                        selected: location == item.route,
                        onTap: () {
                          Navigator.of(context).pop();
                          context.go(item.route);
                        },
                      ),
                    const Divider(),
                    ListTile(
                      leading: const Icon(Icons.edit_note, color: AppColors.textSecondary),
                      title: const Text('Compose message'),
                      onTap: () {
                        Navigator.of(context).pop();
                        Navigator.of(context).push(
                          MaterialPageRoute(builder: (_) => const ComposeMessageScreen()),
                        );
                      },
                    ),
                    const SizedBox(height: 16),
                    Padding(
                      padding: const EdgeInsets.all(16),
                      child: FilledButton.tonal(
                        onPressed: () async {
                          Navigator.of(context).pop();
                          await ref.read(backendAuthControllerProvider).logout();
                          ref.read(selectedTenantIdProvider.notifier).state = 0;
                          if (context.mounted) context.go('/login');
                        },
                        child: const Text('Logout'),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.only(bottom: 80),
          child: child,
        ),
      ),
      bottomNavigationBar: BottomNavBar(
        items: bottomItems,
        currentRoute: location,
        onSelect: (item) => context.go(item.route),
      ),
    );
  }
}

