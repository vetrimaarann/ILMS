import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';

class AdmissionsScreen extends StatefulWidget {
  const AdmissionsScreen({super.key});

  @override
  State<AdmissionsScreen> createState() => _AdmissionsScreenState();
}

class _AdmissionsScreenState extends State<AdmissionsScreen> {
  String searchTerm = '';

  @override
  Widget build(BuildContext context) {
    final admissions = <Map<String, String>>[
      {
        'id': 'ADM001',
        'studentName': 'Arjun Patel',
        'class': 'IG3',
        'admissionNumber': 'SUN2026001',
        'parentName': 'Amit Patel',
        'phone': '+91 98765 43212',
        'feePlan': 'Quarterly - ₹45,000',
        'status': 'completed',
        'date': '19 Feb 2026',
        'branch': 'Munnekolala',
      },
      {
        'id': 'ADM002',
        'studentName': 'Ishaan Verma',
        'class': 'IG2',
        'admissionNumber': 'SUN2026002',
        'parentName': 'Deepak Verma',
        'phone': '+91 98765 43215',
        'feePlan': 'Annual - ₹1,60,000',
        'status': 'completed',
        'date': '18 Feb 2026',
        'branch': 'HSR Layout',
      },
      {
        'id': 'ADM003',
        'studentName': 'Meera Nair',
        'class': 'IG1',
        'admissionNumber': 'Pending',
        'parentName': 'Lakshmi Nair',
        'phone': '+91 98765 43216',
        'feePlan': 'Monthly - ₹15,000',
        'status': 'pending',
        'date': '17 Feb 2026',
        'branch': 'Munnekolala',
      },
      {
        'id': 'ADM004',
        'studentName': 'Kabir Malhotra',
        'class': 'IG2',
        'admissionNumber': 'SUN2026003',
        'parentName': 'Rohit Malhotra',
        'phone': '+91 98765 43217',
        'feePlan': 'Quarterly - ₹45,000',
        'status': 'completed',
        'date': '16 Feb 2026',
        'branch': 'Whitefield',
      },
      {
        'id': 'ADM005',
        'studentName': 'Saanvi Kapoor',
        'class': 'IG1',
        'admissionNumber': 'Pending',
        'parentName': 'Anjali Kapoor',
        'phone': '+91 98765 43218',
        'feePlan': 'Annual - ₹1,50,000',
        'status': 'pending',
        'date': '15 Feb 2026',
        'branch': 'HSR Layout',
      },
    ];

    final filtered = admissions.where((a) {
      if (searchTerm.trim().isEmpty) return true;
      final q = searchTerm.trim().toLowerCase();
      return (a['studentName'] ?? '').toLowerCase().contains(q) ||
          (a['admissionNumber'] ?? '').toLowerCase().contains(q) ||
          (a['id'] ?? '').toLowerCase().contains(q);
    }).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: const [
                  Text('Admission Management', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                  SizedBox(height: 4),
                  Text('Process and track student admissions', style: TextStyle(color: AppColors.textSecondary)),
                ],
              ),
            ),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: AppColors.textPrimary),
              onPressed: () {},
              child: const Text('New Admission', style: TextStyle(fontWeight: FontWeight.w900)),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: const [
            _MiniStat(label: 'Total Admissions', value: '456', barColor: AppColors.success),
            _MiniStat(label: 'This Month', value: '18', barColor: AppColors.secondary),
            _MiniStat(label: 'Pending', value: '5', barColor: AppColors.primary),
            _MiniStat(label: 'Revenue (Month)', value: '₹12.5L', barColor: AppColors.warning),
          ],
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              children: [
                TextField(
                  decoration: const InputDecoration(
                    hintText: 'Search by student name or admission number...',
                    prefixIcon: Icon(Icons.search),
                  ),
                  onChanged: (v) => setState(() => searchTerm = v),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {},
                        icon: const Icon(Icons.filter_alt_outlined),
                        label: const Text('Filter'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {},
                        icon: const Icon(Icons.download_outlined),
                        label: const Text('Export'),
                      ),
                    ),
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
                const Text('Recent Admissions', style: TextStyle(fontWeight: FontWeight.w900)),
                const SizedBox(height: 12),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    headingTextStyle: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textSecondary, fontSize: 12),
                    columns: const [
                      DataColumn(label: Text('Admission ID')),
                      DataColumn(label: Text('Student Details')),
                      DataColumn(label: Text('Admission Number')),
                      DataColumn(label: Text('Class')),
                      DataColumn(label: Text('Fee Plan')),
                      DataColumn(label: Text('Branch')),
                      DataColumn(label: Text('Date')),
                      DataColumn(label: Text('Status')),
                      DataColumn(label: Text('Actions')),
                    ],
                    rows: [
                      for (final a in filtered)
                        DataRow(
                          cells: [
                            DataCell(Text(a['id'] ?? '', style: const TextStyle(fontWeight: FontWeight.w800, color: AppColors.textPrimary))),
                            DataCell(
                              Row(
                                children: [
                                  Container(
                                    width: 40,
                                    height: 40,
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      gradient: LinearGradient(
                                        begin: Alignment.topLeft,
                                        end: Alignment.bottomRight,
                                        colors: [AppColors.success, AppColors.success.withValues(alpha: 0.75)],
                                      ),
                                    ),
                                    alignment: Alignment.center,
                                    child: Text((a['studentName'] ?? 'S').substring(0, 1), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
                                  ),
                                  const SizedBox(width: 10),
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(a['studentName'] ?? '', style: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                                      Text(a['parentName'] ?? '', style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            DataCell(Text(a['admissionNumber'] ?? '', style: const TextStyle(fontFamily: 'monospace', color: AppColors.textPrimary))),
                            DataCell(_ClassChip(text: a['class'] ?? '')),
                            DataCell(Text(a['feePlan'] ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(Text(a['branch'] ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(Text(a['date'] ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(_StatusBadge(status: a['status'] ?? 'pending')),
                            DataCell(
                              Row(
                                children: [
                                  OutlinedButton(onPressed: () {}, child: const Text('View')),
                                  const SizedBox(width: 8),
                                  if ((a['status'] ?? '') == 'pending')
                                    FilledButton(
                                      style: FilledButton.styleFrom(backgroundColor: AppColors.success, foregroundColor: Colors.white),
                                      onPressed: () {},
                                      child: const Text('Complete'),
                                    ),
                                ],
                              ),
                            ),
                          ],
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _MiniStat extends StatelessWidget {
  const _MiniStat({required this.label, required this.value, required this.barColor});

  final String label;
  final String value;
  final Color barColor;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: (MediaQuery.of(context).size.width - 16 * 2 - 12) / 2,
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(label, style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                    const SizedBox(height: 6),
                    Text(value, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                  ],
                ),
              ),
              Container(width: 8, height: 48, decoration: BoxDecoration(color: barColor, borderRadius: BorderRadius.circular(999))),
            ],
          ),
        ),
      ),
    );
  }
}

class _ClassChip extends StatelessWidget {
  const _ClassChip({required this.text});
  final String text;
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: AppColors.primary.withValues(alpha: 0.10),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: AppColors.primary.withValues(alpha: 0.20)),
      ),
      child: Text(text, style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w900, fontSize: 12)),
    );
  }
}

class _StatusBadge extends StatelessWidget {
  const _StatusBadge({required this.status});
  final String status;

  @override
  Widget build(BuildContext context) {
    final s = status.toLowerCase();
    if (s == 'pending') {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: AppColors.primary.withValues(alpha: 0.10),
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: AppColors.primary.withValues(alpha: 0.20)),
        ),
        child: const Text('Pending', style: TextStyle(color: AppColors.primary, fontWeight: FontWeight.w900, fontSize: 12)),
      );
    }
    if (s == 'completed') {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(color: AppColors.success, borderRadius: BorderRadius.circular(999)),
        child: const Text('Completed', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12)),
      );
    }
    return Text(status, style: const TextStyle(color: AppColors.textSecondary));
  }
}

