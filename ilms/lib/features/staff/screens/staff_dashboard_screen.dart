import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';
import 'leave_requests_screen.dart';

class StaffDashboardScreen extends StatelessWidget {
  const StaffDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Welcome, Priya!', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900)),
        const SizedBox(height: 4),
        const Text('Lead Teacher • Class IG3-A', style: TextStyle(color: AppColors.textSecondary)),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('My Class Today', style: TextStyle(fontWeight: FontWeight.w900)),
                const SizedBox(height: 12),
                Row(
                  children: const [
                    _MiniStat(label: 'Total', value: '22', color: AppColors.secondary),
                    SizedBox(width: 12),
                    _MiniStat(label: 'Present', value: '21', color: AppColors.success),
                    SizedBox(width: 12),
                    _MiniStat(label: 'Absent', value: '1', color: AppColors.warning),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('My Students', style: TextStyle(fontWeight: FontWeight.w900)),
                    Row(
                      children: [
                        FilledButton.tonal(
                          onPressed: () {
                            Navigator.of(context).push(MaterialPageRoute(builder: (_) => const LeaveRequestsScreen()));
                          },
                          child: const Text('Leave'),
                        ),
                        const SizedBox(width: 8),
                        FilledButton.tonal(onPressed: () {}, child: const Text('Attendance')),
                      ],
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                const _StudentRow(name: 'Arjun Patel', roll: 'IG3A-01', status: 'Present', color: AppColors.success),
                const _StudentRow(name: 'Saanvi Kapoor', roll: 'IG3A-04', status: 'Absent', color: AppColors.warning),
                const _StudentRow(name: 'Aarav Kumar', roll: 'IG3A-05', status: 'Present', color: AppColors.success),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _MiniStat extends StatelessWidget {
  const _MiniStat({required this.label, required this.value, required this.color});

  final String label;
  final String value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: color.withValues(alpha: 0.06),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: color.withValues(alpha: 0.2)),
        ),
        child: Column(
          children: [
            Text(value, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: color)),
            const SizedBox(height: 2),
            Text(label, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
          ],
        ),
      ),
    );
  }
}

class _StudentRow extends StatelessWidget {
  const _StudentRow({required this.name, required this.roll, required this.status, required this.color});

  final String name;
  final String roll;
  final String status;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: const Color(0xFFF3F4F6), borderRadius: BorderRadius.circular(14)),
      child: Row(
        children: [
          CircleAvatar(backgroundColor: AppColors.primary, child: Text(name[0], style: const TextStyle(color: Colors.white))),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: const TextStyle(fontWeight: FontWeight.w800)),
                Text(roll, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(999)),
            child: Text(status, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 12)),
          ),
        ],
      ),
    );
  }
}

