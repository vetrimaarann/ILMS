import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/dio_provider.dart';
import '../../../core/theme/app_colors.dart';

class ApplyLeaveScreen extends ConsumerStatefulWidget {
  const ApplyLeaveScreen({super.key, required this.branchId, required this.studentId});

  final int branchId;
  final int studentId;

  @override
  ConsumerState<ApplyLeaveScreen> createState() => _ApplyLeaveScreenState();
}

class _ApplyLeaveScreenState extends ConsumerState<ApplyLeaveScreen> {
  DateTime? fromDate;
  DateTime? toDate;
  final reasonController = TextEditingController();
  bool submitting = false;

  @override
  void dispose() {
    reasonController.dispose();
    super.dispose();
  }

  Future<void> _pickFrom() async {
    final picked = await showDatePicker(
      context: context,
      firstDate: DateTime.now().subtract(const Duration(days: 1)),
      lastDate: DateTime.now().add(const Duration(days: 365)),
      initialDate: DateTime.now(),
    );
    if (picked != null) setState(() => fromDate = picked);
  }

  Future<void> _pickTo() async {
    final base = fromDate ?? DateTime.now();
    final picked = await showDatePicker(
      context: context,
      firstDate: base,
      lastDate: DateTime.now().add(const Duration(days: 365)),
      initialDate: base,
    );
    if (picked != null) setState(() => toDate = picked);
  }

  Future<void> _submit() async {
    if (fromDate == null || toDate == null) return;
    setState(() => submitting = true);
    final dio = ref.read(dioProvider);
    try {
      await dio.post('/leave-requests', data: {
        'branch_id': widget.branchId,
        'student_id': widget.studentId,
        'from_date': _fmt(fromDate!),
        'to_date': _fmt(toDate!),
        'reason': reasonController.text.trim().isEmpty ? null : reasonController.text.trim(),
      });
      if (!mounted) return;
      Navigator.pop(context);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Leave request submitted')));
    } on DioException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed: ${e.message}')));
    } finally {
      if (mounted) setState(() => submitting = false);
    }
  }

  String _fmt(DateTime d) => '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Apply Leave')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    _DateRow(label: 'From', value: fromDate, onPick: _pickFrom),
                    const SizedBox(height: 12),
                    _DateRow(label: 'To', value: toDate, onPick: _pickTo),
                    const SizedBox(height: 12),
                    TextField(
                      controller: reasonController,
                      maxLines: 3,
                      decoration: const InputDecoration(labelText: 'Reason (optional)'),
                    ),
                  ],
                ),
              ),
            ),
            const Spacer(),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: AppColors.textPrimary),
              onPressed: submitting ? null : _submit,
              child: submitting
                  ? const SizedBox(height: 18, width: 18, child: CircularProgressIndicator(strokeWidth: 2))
                  : const Text('Submit', style: TextStyle(fontWeight: FontWeight.w900)),
            ),
          ],
        ),
      ),
    );
  }
}

class _DateRow extends StatelessWidget {
  const _DateRow({required this.label, required this.value, required this.onPick});

  final String label;
  final DateTime? value;
  final VoidCallback onPick;

  @override
  Widget build(BuildContext context) {
    final text = value == null ? 'Select date' : '${value!.day}/${value!.month}/${value!.year}';
    return Row(
      children: [
        SizedBox(width: 56, child: Text(label, style: const TextStyle(fontWeight: FontWeight.w800, color: AppColors.textSecondary))),
        Expanded(
          child: OutlinedButton.icon(
            onPressed: onPick,
            icon: const Icon(Icons.calendar_month),
            label: Text(text),
          ),
        ),
      ],
    );
  }
}

