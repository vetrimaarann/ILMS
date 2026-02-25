import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/dio_provider.dart';
import '../../../core/theme/app_colors.dart';

class StaffScreen extends ConsumerStatefulWidget {
  const StaffScreen({super.key});

  @override
  ConsumerState<StaffScreen> createState() => _StaffScreenState();
}

class _StaffScreenState extends ConsumerState<StaffScreen> {
  bool loading = true;
  String? error;
  List<Map<String, dynamic>> staff = const [];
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
      final res = await dio.get('/staff');
      final items = (res.data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
      setState(() {
        staff = items;
        loading = false;
      });
    } on DioException catch (e) {
      setState(() {
        loading = false;
        error = e.response?.data?.toString() ?? e.message ?? 'Failed to load staff';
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
      builder: (_) => const _AddStaffSheet(),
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

    final filtered = staff.where((s) {
      if (search.trim().isEmpty) return true;
      final q = search.trim().toLowerCase();
      return (s['full_name'] ?? '').toString().toLowerCase().contains(q) ||
          (s['email'] ?? '').toString().toLowerCase().contains(q) ||
          (s['role_name'] ?? '').toString().toLowerCase().contains(q);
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
                  Text('Staff Management', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                  SizedBox(height: 4),
                  Text('Manage teaching and non-teaching staff', style: TextStyle(color: AppColors.textSecondary)),
                ],
              ),
            ),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: AppColors.textPrimary),
              onPressed: _openAdd,
              child: const Text('Add Staff', style: TextStyle(fontWeight: FontWeight.w900)),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: TextField(
              decoration: const InputDecoration(
                hintText: 'Search staff by name or email...',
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
                const Text('All Staff Members', style: TextStyle(fontWeight: FontWeight.w900)),
                const SizedBox(height: 12),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: DataTable(
                    headingTextStyle: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textSecondary, fontSize: 12),
                    columns: const [
                      DataColumn(label: Text('Name')),
                      DataColumn(label: Text('Role')),
                      DataColumn(label: Text('Email')),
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
                                      gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: [AppColors.secondary, Color(0xFF2D7DD2)]),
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
                            DataCell(Text(s['role_name']?.toString() ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(Text(s['email']?.toString() ?? '', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(Text(s['branch_name']?.toString() ?? '-', style: const TextStyle(color: AppColors.textSecondary))),
                            DataCell(_ActiveBadge(active: (s['is_active'] as bool?) ?? true)),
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

class _ActiveBadge extends StatelessWidget {
  const _ActiveBadge({required this.active});
  final bool active;
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(color: active ? AppColors.success : AppColors.warning, borderRadius: BorderRadius.circular(999)),
      child: Text(active ? 'Active' : 'Inactive', style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12)),
    );
  }
}

class _AddStaffSheet extends ConsumerStatefulWidget {
  const _AddStaffSheet();

  @override
  ConsumerState<_AddStaffSheet> createState() => _AddStaffSheetState();
}

class _AddStaffSheetState extends ConsumerState<_AddStaffSheet> {
  bool loading = true;
  String? error;
  List<Map<String, dynamic>> branches = const [];
  int? branchId;
  String roleName = 'staff';

  final nameController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  bool saving = false;

  @override
  void initState() {
    super.initState();
    _loadBranches();
  }

  @override
  void dispose() {
    nameController.dispose();
    emailController.dispose();
    passwordController.dispose();
    super.dispose();
  }

  Future<void> _loadBranches() async {
    try {
      final dio = ref.read(dioProvider);
      final res = await dio.get('/branches');
      setState(() {
        branches = (res.data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
        branchId = branches.isNotEmpty ? branches.first['id'] as int : null;
        loading = false;
      });
    } on DioException catch (e) {
      setState(() {
        loading = false;
        error = e.response?.data?.toString() ?? e.message ?? 'Failed to load branches';
      });
    } catch (e) {
      setState(() {
        loading = false;
        error = e.toString();
      });
    }
  }

  Future<void> _save() async {
    if (nameController.text.trim().isEmpty) return;
    if (emailController.text.trim().isEmpty) return;
    if (passwordController.text.isEmpty) return;

    setState(() => saving = true);
    try {
      final dio = ref.read(dioProvider);
      await dio.post('/staff', data: {
        'branch_id': branchId,
        'full_name': nameController.text.trim(),
        'email': emailController.text.trim(),
        'role_name': roleName,
        'password': passwordController.text,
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
                    const Text('Add Staff Member', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<int?>(
                      initialValue: branchId,
                      decoration: const InputDecoration(labelText: 'Branch (optional)'),
                      items: [
                        const DropdownMenuItem<int?>(value: null, child: Text('None')),
                        for (final b in branches)
                          DropdownMenuItem(
                            value: b['id'] as int,
                            child: Text(b['name']?.toString() ?? 'Branch'),
                          ),
                      ],
                      onChanged: (v) => setState(() => branchId = v),
                    ),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      initialValue: roleName,
                      decoration: const InputDecoration(labelText: 'Role'),
                      items: const [
                        DropdownMenuItem(value: 'staff', child: Text('Teacher/Staff')),
                        DropdownMenuItem(value: 'coordinator', child: Text('Coordinator')),
                        DropdownMenuItem(value: 'bus-staff', child: Text('Bus Driver')),
                      ],
                      onChanged: (v) => setState(() => roleName = v ?? 'staff'),
                    ),
                    const SizedBox(height: 12),
                    TextField(controller: nameController, decoration: const InputDecoration(labelText: 'Full name')),
                    const SizedBox(height: 12),
                    TextField(controller: emailController, decoration: const InputDecoration(labelText: 'Email')),
                    const SizedBox(height: 12),
                    TextField(controller: passwordController, decoration: const InputDecoration(labelText: 'Password')),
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

