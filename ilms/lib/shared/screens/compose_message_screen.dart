import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/dio_provider.dart';
import '../../core/theme/app_colors.dart';

class ComposeMessageScreen extends ConsumerStatefulWidget {
  const ComposeMessageScreen({super.key});

  @override
  ConsumerState<ComposeMessageScreen> createState() => _ComposeMessageScreenState();
}

class _ComposeMessageScreenState extends ConsumerState<ComposeMessageScreen> {
  final titleController = TextEditingController();
  final bodyController = TextEditingController();

  String scope = 'TENANT_ALL';
  int? roleId;
  bool sending = false;

  @override
  void dispose() {
    titleController.dispose();
    bodyController.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final dio = ref.read(dioProvider);
    if (bodyController.text.trim().isEmpty) return;
    if (scope == 'ROLE' && roleId == null) return;

    setState(() => sending = true);
    try {
      await dio.post('/messages', data: {
        'title': titleController.text.trim().isEmpty ? null : titleController.text.trim(),
        'body': bodyController.text.trim(),
        'scope': scope,
        'target_role_id': scope == 'ROLE' ? roleId : null,
      });
      if (!mounted) return;
      Navigator.pop(context);
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Message sent')));
    } on DioException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Failed: ${e.message}')));
    } finally {
      if (mounted) setState(() => sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final dio = ref.watch(dioProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Compose Message')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  children: [
                    DropdownButtonFormField<String>(
                      initialValue: scope,
                      decoration: const InputDecoration(labelText: 'Audience'),
                      items: const [
                        DropdownMenuItem(value: 'TENANT_ALL', child: Text('All (Tenant)')),
                        DropdownMenuItem(value: 'ROLE', child: Text('By Role')),
                      ],
                      onChanged: (v) => setState(() {
                        scope = v ?? 'TENANT_ALL';
                        if (scope != 'ROLE') roleId = null;
                      }),
                    ),
                    const SizedBox(height: 12),
                    if (scope == 'ROLE')
                      FutureBuilder<Response>(
                        future: dio.get('/public/roles'),
                        builder: (context, snapshot) {
                          if (snapshot.connectionState != ConnectionState.done) {
                            return const LinearProgressIndicator();
                          }
                          if (snapshot.hasError) {
                            return const Text('Failed to load roles');
                          }
                          final data = snapshot.data?.data as Map<String, dynamic>? ?? {};
                          final items = (data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
                          return DropdownButtonFormField<int>(
                            initialValue: roleId,
                            decoration: const InputDecoration(labelText: 'Role'),
                            items: [
                              for (final r in items)
                                DropdownMenuItem(
                                  value: r['id'] as int,
                                  child: Text(r['role_name'] as String),
                                ),
                            ],
                            onChanged: (v) => setState(() => roleId = v),
                          );
                        },
                      ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: titleController,
                      decoration: const InputDecoration(labelText: 'Title (optional)'),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: bodyController,
                      maxLines: 4,
                      decoration: const InputDecoration(labelText: 'Message'),
                    ),
                  ],
                ),
              ),
            ),
            const Spacer(),
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.primary, foregroundColor: AppColors.textPrimary),
              onPressed: sending ? null : _send,
              child: sending
                  ? const SizedBox(height: 18, width: 18, child: CircularProgressIndicator(strokeWidth: 2))
                  : const Text('Send', style: TextStyle(fontWeight: FontWeight.w900)),
            ),
          ],
        ),
      ),
    );
  }
}

