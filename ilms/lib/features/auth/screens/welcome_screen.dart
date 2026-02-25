import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/app_colors.dart';
import '../../../shared/widgets/sunkidz_logo.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        width: double.infinity,
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              AppColors.primary,
              AppColors.primaryDark,
              AppColors.secondary,
            ],
          ),
        ),
        child: SafeArea(
          child: LayoutBuilder(
            builder: (context, constraints) {
              return SingleChildScrollView(
                padding: const EdgeInsets.all(24),
                child: ConstrainedBox(
                  constraints: BoxConstraints(minHeight: constraints.maxHeight),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        width: 128,
                        height: 128,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(24),
                          boxShadow: const [
                            BoxShadow(color: Colors.black26, blurRadius: 24, offset: Offset(0, 12)),
                          ],
                        ),
                        child: const Padding(
                          padding: EdgeInsets.all(14),
                          child: SunkidzLogo(height: 96),
                        ),
                      ),
                      const SizedBox(height: 24),
                      const Text(
                        'ILMS',
                        style: TextStyle(fontSize: 48, fontWeight: FontWeight.w900, color: Colors.white, height: 1),
                      ),
                      const SizedBox(height: 12),
                      const Text('International Learning', textAlign: TextAlign.center, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: Color(0xE6FFFFFF))),
                      const SizedBox(height: 2),
                      const Text('Management System', textAlign: TextAlign.center, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: Color(0xE6FFFFFF))),
                      const SizedBox(height: 48),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: const [
                          _FeatureTile(icon: Icons.menu_book_rounded),
                          SizedBox(width: 24),
                          _FeatureTile(icon: Icons.groups_rounded),
                          SizedBox(width: 24),
                          _FeatureTile(icon: Icons.emoji_events_rounded),
                        ],
                      ),
                      const SizedBox(height: 64),
                      FilledButton(
                        style: FilledButton.styleFrom(
                          backgroundColor: Colors.white,
                          foregroundColor: AppColors.textPrimary,
                          padding: const EdgeInsets.symmetric(horizontal: 36, vertical: 14),
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                        ),
                        onPressed: () => context.go('/login'),
                        child: const Text('Get Started', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                      ),
                      const SizedBox(height: 40),
                      const Text('Powered by Exora Solutions', style: TextStyle(color: Colors.white70)),
                    ],
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}

class _FeatureTile extends StatelessWidget {
  const _FeatureTile({required this.icon});

  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(16),
      child: Container(
        width: 64,
        height: 64,
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.20),
          borderRadius: BorderRadius.circular(16),
        ),
        child: Icon(icon, color: Colors.white, size: 32),
      ),
    );
  }
}

