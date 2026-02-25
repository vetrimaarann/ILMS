import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/dio_provider.dart';
import '../../../core/theme/app_colors.dart';

class StudentsScreen extends ConsumerStatefulWidget {
  const StudentsScreen({super.key});

  @override
  ConsumerState<StudentsScreen> createState() => _StudentsScreenState();
}

class _StudentsScreenState extends ConsumerState<StudentsScreen> {
  bool loading = true;
  String? error;
  List<Map<String, dynamic>> students = const [];
  String search = '';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      loading = true;
      error = null;
    });
    try {
      final dio = ref.read(dioProvider);
      final res = await dio.get('/students');
      final items = (res.data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
      setState(() {
        students = items;
        loading = false;
      });
    } on DioException catch (e) {
      setState(() {
        loading = false;
        error = e.response?.data?.toString() ?? e.message ?? 'Failed to load students';
      });
    } catch (e) {
      setState(() {
        loading = false;
        error = e.toString();
      });
    }
  }

  void _openAdd() async {
    final created = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (_) => const _AddStudentSheet(),
    );
    if (created == true) _load();
  }

  @override
  Widget build(BuildContext context) {
    if (loading) return const Center(child: CircularProgressIndicator());
    if (error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(error!, textAlign: TextAlign.center),
              const SizedBox(height: 12),
              FilledButton.tonal(onPressed: _load, child: const Text('Retry')),
            ],
          ),
        ),
      );
    }

    final filtered = students.where((s) {
      if (search.trim().isEmpty) return true;
      final q = search.trim().toLowerCase();
      return (s['full_name'] ?? '').toString().toLowerCase().contains(q) ||
          (s['admission_number'] ?? '').toString().toLowerCase().contains(q) ||
          (s['class_name'] ?? '').toString().toLowerCase().contains(q);
    }).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            const Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Student Management', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                  SizedBox(height: 4),
                  Text('View and manage all enrolled students', style: TextStyle(color: AppColors.textSecondary)),
                ],
              ),
            ),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: AppColors.textPrimary),
              onPressed: _openAdd,
              child: const Text('Add Student', style: TextStyle(fontWeight: FontWeight.w900)),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search by name or admission number...',
                prefixIcon: Icon(Icons.search),
              ),
              onChanged: (v) => setState(() => search = v),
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
                const Text('All Students', style: TextStyle(fontWeight: FontWeight.w900)),
                const SizedBox(height: 12),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    headingTextStyle: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textSecondary, fontSize: 12),
                    columns: const [
                      DataColumn(label: Text('Student')),
                      DataColumn(label: Text('Admission No.')),
                      DataColumn(label: Text('Class')),
                      DataColumn(label: Text('Branch')),
                      DataColumn(label: Text('Status')),
                    ],
                    rows: [
                      for (final s in filtered)
                        DataRow(
                          cells: [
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
                                    child: Text(
                                      (s['full_name'] ?? 'S').toString().substring(0, 1),
                                      style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900),
                                    ),
                                  ),
                                  const SizedBox(width: 10),
                                  Text(s['full_name']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w900)),
                                ],
                              ),
                            ),
                            DataCell(Text(s['admission_number']?.toString() ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(_Chip(text: (s['class_name']?.toString() ?? '').isEmpty ? '-' : s['class_name'].toString())),
                            DataCell(Text(s['branch_name']?.toString() ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(_Status(text: s['status']?.toString() ?? 'ACTIVE')),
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

class _Chip extends StatelessWidget {
  const _Chip({required this.text});
  final String text;
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: AppColors.primary.withValues(alpha: 0.10),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: AppColors.primary.withValues(alpha: 0.20)),
      ),
      child: Text(text, style: const TextStyle(color: AppColors.primary, fontWeight: FontWeight.w900, fontSize: 12)),
    );
  }
}

class _Status extends StatelessWidget {
  const _Status({required this.text});
  final String text;
  @override
  Widget build(BuildContext context) {
    final t = text.toUpperCase();
    final isActive = t == 'ACTIVE';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: isActive ? AppColors.success : AppColors.warning,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Text(isActive ? 'Active' : text, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12)),
    );
  }
}

class _AddStudentSheet extends ConsumerStatefulWidget {
  const _AddStudentSheet();

  @override
  ConsumerState<_AddStudentSheet> createState() => _AddStudentSheetState();
}

class _AddStudentSheetState extends ConsumerState<_AddStudentSheet> {
  bool loading = true;
  String? error;

  List<Map<String, dynamic>> branches = const [];
  List<Map<String, dynamic>> classes = const [];

  int? branchId;
  int? classId;

  final nameController = TextEditingController();
  final dobController = TextEditingController();
  final genderController = TextEditingController();
  final admissionController = TextEditingController();
  final rollController = TextEditingController();

  bool saving = false;

  @override
  void initState() {
    super.initState();
    _loadMeta();
  }

  @override
  void dispose() {
    nameController.dispose();
    dobController.dispose();
    genderController.dispose();
    admissionController.dispose();
    rollController.dispose();
    super.dispose();
  }

  Future<void> _loadMeta() async {
    try {
      final dio = ref.read(dioProvider);
      final b = await dio.get('/branches');
      final c = await dio.get('/classes');
      setState(() {
        branches = (b.data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
        classes = (c.data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
        branchId = branches.isNotEmpty ? branches.first['id'] as int : null;
        loading = false;
      });
    } on DioException catch (e) {
      setState(() {
        loading = false;
        error = e.response?.data?.toString() ?? e.message ?? 'Failed to load meta';
      });
    } catch (e) {
      setState(() {
        loading = false;
        error = e.toString();
      });
    }
  }

  Future<void> _save() async {
    if (branchId == null) return;
    if (nameController.text.trim().isEmpty) return;
    if (dobController.text.trim().isEmpty) return;

    setState(() => saving = true);
    try {
      final dio = ref.read(dioProvider);
      await dio.post('/students', data: {
        'branch_id': branchId,
        'full_name': nameController.text.trim(),
        'dob': dobController.text.trim(), // yyyy-mm-dd
        'gender': genderController.text.trim().isEmpty ? null : genderController.text.trim(),
        'admission_number': admissionController.text.trim().isEmpty ? null : admissionController.text.trim(),
        'class_roll_no': rollController.text.trim().isEmpty ? null : rollController.text.trim(),
        'class_id': classId,
      });
      if (!mounted) return;
      Navigator.of(context).pop(true);
    } on DioException catch (e) {
      setState(() => saving = false);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.response?.data?.toString() ?? e.message ?? 'Failed')));
    } catch (e) {
      setState(() => saving = false);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  @override
  Widget build(BuildContext context) {
    final bottomPad = MediaQuery.of(context).viewInsets.bottom;
    return Padding(
      padding: EdgeInsets.fromLTRB(16, 16, 16, 16 + bottomPad),
      child: loading
          ? const SizedBox(height: 220, child: Center(child: CircularProgressIndicator()))
          : error != null
              ? SizedBox(height: 220, child: Center(child: Text(error!, textAlign: TextAlign.center)))
              : Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text('Add Student', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<int>(
                      initialValue: branchId,
                      decoration: const InputDecoration(labelText: 'Branch'),
                      items: [
                        for (final b in branches)
                          DropdownMenuItem(
                            value: b['id'] as int,
                            child: Text(b['name']?.toString() ?? 'Branch'),
                          ),
                      ],
                      onChanged: (v) => setState(() => branchId = v),
                    ),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<int?>(
                      initialValue: classId,
                      decoration: const InputDecoration(labelText: 'Class (optional)'),
                      items: [
                        const DropdownMenuItem<int?>(value: null, child: Text('None')),
                        for (final c in classes)
                          DropdownMenuItem(
                            value: c['id'] as int,
                            child: Text(c['name']?.toString() ?? 'Class'),
                          ),
                      ],
                      onChanged: (v) => setState(() => classId = v),
                    ),
                    const SizedBox(height: 12),
                    TextField(controller: nameController, decoration: const InputDecoration(labelText: 'Full name')),
                    const SizedBox(height: 12),
                    TextField(controller: dobController, decoration: const InputDecoration(labelText: 'DOB (YYYY-MM-DD)')),
                    const SizedBox(height: 12),
                    TextField(controller: genderController, decoration: const InputDecoration(labelText: 'Gender (optional)')),
                    const SizedBox(height: 12),
                    TextField(controller: admissionController, decoration: const InputDecoration(labelText: 'Admission number (optional)')),
                    const SizedBox(height: 12),
                    TextField(controller: rollController, decoration: const InputDecoration(labelText: 'Class roll no (optional)')),
                    const SizedBox(height: 16),
                    FilledButton(
                      style: FilledButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: AppColors.textPrimary),
                      onPressed: saving ? null : _save,
                      child: saving
                          ? const SizedBox(height: 18, width: 18, child: CircularProgressIndicator(strokeWidth: 2))
                          : const Text('Save', style: TextStyle(fontWeight: FontWeight.w900)),
                    ),
                  ],
                ),
    );
  }
}

