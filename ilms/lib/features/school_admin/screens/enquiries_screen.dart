import 'package:flutter/material.dart';

import '../../../core/theme/app_colors.dart';

class EnquiriesScreen extends StatefulWidget {
  const EnquiriesScreen({super.key});

  @override
  State<EnquiriesScreen> createState() => _EnquiriesScreenState();
}

class _EnquiriesScreenState extends State<EnquiriesScreen> {
  String searchTerm = '';

  @override
  Widget build(BuildContext context) {
    final enquiries = <Map<String, String>>[
      {
        'id': 'ENQ001',
        'studentName': 'Aarav Kumar',
        'parentName': 'Rajesh Kumar',
        'phone': '+91 98765 43210',
        'email': 'rajesh.kumar@email.com',
        'age': '3 years 11 months',
        'eligibleClass': 'IG2',
        'status': 'pending',
        'source': 'Website',
        'date': '21 Feb 2026',
        'branch': 'Munnekolala',
      },
      {
        'id': 'ENQ002',
        'studentName': 'Diya Sharma',
        'parentName': 'Priya Sharma',
        'phone': '+91 98765 43211',
        'email': 'priya.sharma@email.com',
        'age': '3 years 6 months',
        'eligibleClass': 'IG1',
        'status': 'pending',
        'source': 'Walk-in',
        'date': '20 Feb 2026',
        'branch': 'HSR Layout',
      },
      {
        'id': 'ENQ003',
        'studentName': 'Arjun Patel',
        'parentName': 'Amit Patel',
        'phone': '+91 98765 43212',
        'email': 'amit.patel@email.com',
        'age': '5 years 1 month',
        'eligibleClass': 'IG3',
        'status': 'converted',
        'source': 'Referral',
        'date': '19 Feb 2026',
        'branch': 'Munnekolala',
      },
      {
        'id': 'ENQ004',
        'studentName': 'Ananya Singh',
        'parentName': 'Neha Singh',
        'phone': '+91 98765 43213',
        'email': 'neha.singh@email.com',
        'age': '2 years 8 months',
        'eligibleClass': 'IG1',
        'status': 'pending',
        'source': 'Google Ads',
        'date': '18 Feb 2026',
        'branch': 'Whitefield',
      },
      {
        'id': 'ENQ005',
        'studentName': 'Vihaan Reddy',
        'parentName': 'Karthik Reddy',
        'phone': '+91 98765 43214',
        'email': 'karthik.reddy@email.com',
        'age': '4 years 3 months',
        'eligibleClass': 'IG2',
        'status': 'rejected',
        'source': 'Facebook',
        'date': '17 Feb 2026',
        'branch': 'HSR Layout',
      },
    ];

    final filtered = enquiries.where((e) {
      if (searchTerm.trim().isEmpty) return true;
      final q = searchTerm.trim().toLowerCase();
      return (e['studentName'] ?? '').toLowerCase().contains(q) ||
          (e['parentName'] ?? '').toLowerCase().contains(q) ||
          (e['phone'] ?? '').toLowerCase().contains(q) ||
          (e['email'] ?? '').toLowerCase().contains(q) ||
          (e['id'] ?? '').toLowerCase().contains(q);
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
                  Text('Enquiry Management', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                  SizedBox(height: 4),
                  Text('Track and manage all student enquiries', style: TextStyle(color: AppColors.textSecondary)),
                ],
              ),
            ),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: AppColors.textPrimary),
              onPressed: () {},
              child: const Text('New Enquiry', style: TextStyle(fontWeight: FontWeight.w900)),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 12,
          runSpacing: 12,
          children: const [
            _MiniStat(label: 'Total Enquiries', value: '124', barColor: AppColors.secondary),
            _MiniStat(label: 'Pending', value: '89', barColor: AppColors.primary),
            _MiniStat(label: 'Converted', value: '28', barColor: AppColors.success),
            _MiniStat(label: 'Rejected', value: '7', barColor: AppColors.warning),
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
                    hintText: 'Search by name, phone, email...',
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
                const Text('All Enquiries', style: TextStyle(fontWeight: FontWeight.w900)),
                const SizedBox(height: 12),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    headingRowHeight: 44,
                    dataRowMinHeight: 64,
                    dataRowMaxHeight: 72,
                    headingTextStyle: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textSecondary, fontSize: 12),
                    columns: const [
                      DataColumn(label: Text('Enquiry ID')),
                      DataColumn(label: Text('Student Details')),
                      DataColumn(label: Text('Parent Contact')),
                      DataColumn(label: Text('Age & Class')),
                      DataColumn(label: Text('Branch')),
                      DataColumn(label: Text('Source')),
                      DataColumn(label: Text('Date')),
                      DataColumn(label: Text('Status')),
                      DataColumn(label: Text('Actions')),
                    ],
                    rows: [
                      for (final e in filtered)
                        DataRow(
                          cells: [
                            DataCell(Text(e['id'] ?? '', style: const TextStyle(fontWeight: FontWeight.w800, color: AppColors.textPrimary))),
                            DataCell(
                              Row(
                                children: [
                                  Container(
                                    width: 40,
                                    height: 40,
                                    decoration: const BoxDecoration(
                                      shape: BoxShape.circle,
                                      gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [AppColors.primary, AppColors.primaryDark]),
                                    ),
                                    alignment: Alignment.center,
                                    child: Text((e['studentName'] ?? 'S').substring(0, 1), style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900)),
                                  ),
                                  const SizedBox(width: 10),
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(e['studentName'] ?? '', style: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                                      Text(e['parentName'] ?? '', style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            DataCell(
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Row(
                                    children: [
                                      const Icon(Icons.phone_outlined, size: 14, color: AppColors.textSecondary),
                                      const SizedBox(width: 6),
                                      Text(e['phone'] ?? '', style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                                    ],
                                  ),
                                  const SizedBox(height: 2),
                                  Row(
                                    children: [
                                      const Icon(Icons.mail_outline, size: 14, color: AppColors.textSecondary),
                                      const SizedBox(width: 6),
                                      Text(e['email'] ?? '', style: const TextStyle(color: AppColors.textSecondary, fontSize: 12)),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            DataCell(
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Text(e['age'] ?? '', style: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                                  const SizedBox(height: 4),
                                  _ClassChip(text: e['eligibleClass'] ?? ''),
                                ],
                              ),
                            ),
                            DataCell(Text(e['branch'] ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(Text(e['source'] ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(Text(e['date'] ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(_StatusBadge(status: e['status'] ?? 'pending')),
                            DataCell(
                              Row(
                                children: [
                                  OutlinedButton(onPressed: () {}, child: const Text('View')),
                                  const SizedBox(width: 8),
                                  if ((e['status'] ?? '') == 'pending')
                                    FilledButton(
                                      style: FilledButton.styleFrom(backgroundColor: AppColors.success, foregroundColor: Colors.white),
                                      onPressed: () {},
                                      child: const Text('Convert'),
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
    if (s == 'converted') {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(color: AppColors.success, borderRadius: BorderRadius.circular(999)),
        child: const Text('Converted', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12)),
      );
    }
    if (s == 'rejected') {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(color: AppColors.warning, borderRadius: BorderRadius.circular(999)),
        child: const Text('Rejected', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12)),
      );
    }
    return Text(status, style: const TextStyle(color: AppColors.textSecondary));
  }
}

