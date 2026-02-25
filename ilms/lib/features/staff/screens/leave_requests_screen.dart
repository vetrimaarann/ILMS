import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/dio_provider.dart';
import '../../../core/theme/app_colors.dart';

class LeaveRequestsScreen extends ConsumerWidget {
  const LeaveRequestsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final dio = ref.watch(dioProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Leave Requests')),
      body: FutureBuilder<Response>(
        future: dio.get('/leave-requests'),
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text('Failed to load.\n${snapshot.error}', textAlign: TextAlign.center));
          }
          final data = snapshot.data?.data as Map<String, dynamic>? ?? {};
          final items = (data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
          if (items.isEmpty) return const Center(child: Text('No leave requests.'));
          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemBuilder: (context, idx) {
              final lr = items[idx];
              final status = (lr['status'] as String?) ?? 'PENDING';
              final student = (lr['student_name'] as String?) ?? 'Student';
              final parent = (lr['parent_name'] as String?) ?? '';
              final from = lr['from_date']?.toString() ?? '';
              final to = lr['to_date']?.toString() ?? '';
              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(child: Text(student, style: const TextStyle(fontWeight: FontWeight.w900))),
                          _StatusChip(status: status),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text('Parent: $parent', style: const TextStyle(color: AppColors.textSecondary)),
                      const SizedBox(height: 4),
                      Text('Dates: $from → $to', style: const TextStyle(color: AppColors.textSecondary)),
                      if ((lr['reason'] as String?)?.isNotEmpty == true) ...[
                        const SizedBox(height: 8),
                        Text(lr['reason'] as String, style: const TextStyle(color: AppColors.textPrimary)),
                      ],
                      if (status == 'PENDING') ...[
                        const SizedBox(height: 12),
                        Row(
                          children: [
                            Expanded(
                              child: FilledButton.tonal(
                                onPressed: () => _decide(context, dio, lr['id'], 'REJECTED'),
                                style: FilledButton.styleFrom(foregroundColor: AppColors.warning),
                                child: const Text('Reject'),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: FilledButton(
                                onPressed: () => _decide(context, dio, lr['id'], 'APPROVED'),
                                style: FilledButton.styleFrom(backgroundColor: AppColors.success, foregroundColor: Colors.white),
                                child: const Text('Approve'),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ],
                  ),
                ),
              );
            },
            separatorBuilder: (context, idx) => const SizedBox(height: 10),
            itemCount: items.length,
          );
        },
      ),
    );
  }

  Future<void> _decide(BuildContext context, Dio dio, dynamic id, String status) async {
    try {
      await dio.post('/leave-requests/$id/decide', data: {'status': status});
      if (context.mounted) {
        Navigator.pop(context);
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Marked as $status')));
      }
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed: $e')));
      }
    }
  }
}

class _StatusChip extends StatelessWidget {
  const _StatusChip({required this.status});

  final String status;

  @override
  Widget build(BuildContext context) {
    Color color;
    switch (status) {
      case 'APPROVED':
        color = AppColors.success;
        break;
      case 'REJECTED':
        color = AppColors.warning;
        break;
      default:
        color = AppColors.primary;
    }
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(999)),
      child: Text(status, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 12)),
    );
  }
}

