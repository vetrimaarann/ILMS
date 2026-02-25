import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';

class CoordinatorDashboardScreen extends StatelessWidget {
  const CoordinatorDashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Welcome, Meera!', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900)),
        const SizedBox(height: 4),
        const Text('Branch Coordinator • Munnekolala', style: TextStyle(color: AppColors.textSecondary)),
        const SizedBox(height: 16),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: const [
            _Stat(title: 'Total Students', value: '178', color: AppColors.success, icon: Icons.groups),
            _Stat(title: 'Attendance Today', value: '92%', color: AppColors.primary, icon: Icons.trending_up),
            _Stat(title: 'Pending Enquiries', value: '12', color: AppColors.warning, icon: Icons.person_add),
            _Stat(title: 'Fee Collection', value: '₹4.2L', color: AppColors.secondary, icon: Icons.currency_rupee),
          ],
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: const [
                Text('Live Activity', style: TextStyle(fontWeight: FontWeight.w900)),
                SizedBox(height: 10),
                _Activity(text: 'Teacher Priya marked attendance for IG1-A', time: '10 mins ago', dot: AppColors.warning),
                _Activity(text: 'Parent paid quarterly fee ₹45,000', time: '1 hour ago', dot: AppColors.primary),
                _Activity(text: 'Weekly syllabus updated for IG2-A', time: '2 hours ago', dot: AppColors.secondary),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat({required this.title, required this.value, required this.color, required this.icon});

  final String title;
  final String value;
  final Color color;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: (MediaQuery.of(context).size.width - 16 * 2 - 12) / 2,
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Container(
                width: 44,
                height: 44,
                decoration: BoxDecoration(color: color.withValues(alpha: 0.12), borderRadius: BorderRadius.circular(14)),
                child: Icon(icon, color: color),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                    const SizedBox(height: 4),
                    Text(value, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Activity extends StatelessWidget {
  const _Activity({required this.text, required this.time, required this.dot});

  final String text;
  final String time;
  final Color dot;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(width: 10, height: 10, margin: const EdgeInsets.only(top: 5), decoration: BoxDecoration(color: dot, shape: BoxShape.circle)),
        const SizedBox(width: 10),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(text, style: const TextStyle(fontSize: 13, color: AppColors.textPrimary)),
              const SizedBox(height: 2),
              Text(time, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
              const SizedBox(height: 8),
            ],
          ),
        ),
      ],
    );
  }
}

