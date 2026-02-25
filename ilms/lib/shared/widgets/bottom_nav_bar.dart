import 'package:flutter/material.dart';

import 'mobile_layout.dart';
import '../../core/theme/app_colors.dart';

class BottomNavBar extends StatelessWidget {
  const BottomNavBar({
    super.key,
    required this.items,
    required this.currentRoute,
    required this.onSelect,
  });

  final List<NavItem> items;
  final String currentRoute;
  final ValueChanged<NavItem> onSelect;

  int _indexForRoute() {
    final idx = items.indexWhere((i) => currentRoute == i.route);
    return idx >= 0 ? idx : 0;
  }

  @override
  Widget build(BuildContext context) {
    final idx = _indexForRoute();
    return Container(
      height: 72,
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
      child: Row(
        children: [
          for (int i = 0; i < items.length; i++)
            Expanded(
              child: InkWell(
                borderRadius: BorderRadius.circular(12),
                onTap: () => onSelect(items[i]),
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 5),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(items[i].icon, size: 26, color: i == idx ? AppColors.primary : AppColors.textSecondary),
                      const SizedBox(height: 1),
                      Text(
                        items[i].label,
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: i == idx ? FontWeight.w800 : FontWeight.w600,
                          color: i == idx ? AppColors.primary : AppColors.textSecondary,
                        ),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

