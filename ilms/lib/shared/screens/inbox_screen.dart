import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/network/dio_provider.dart';
import '../../core/theme/app_colors.dart';

class InboxScreen extends ConsumerWidget {
  const InboxScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final dio = ref.watch(dioProvider);
    return Scaffold(
      appBar: AppBar(title: const Text('Messages')),
      body: FutureBuilder<Response>(
        future: dio.get('/messages'),
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(
              child: Text(
                'Failed to load messages.\n${snapshot.error}',
                textAlign: TextAlign.center,
                style: const TextStyle(color: AppColors.textSecondary),
              ),
            );
          }
          final data = snapshot.data?.data as Map<String, dynamic>? ?? {};
          final items = (data['items'] as List<dynamic>? ?? []).cast<Map<String, dynamic>>();
          if (items.isEmpty) {
            return const Center(child: Text('No messages yet.'));
          }
          return ListView.separated(
            padding: const EdgeInsets.all(16),
            itemBuilder: (context, idx) {
              final m = items[idx];
              return Card(
                child: ListTile(
                  title: Text((m['title'] as String?)?.isNotEmpty == true ? m['title'] as String : 'Message'),
                  subtitle: Text(m['body'] as String? ?? ''),
                  trailing: (m['read_at'] == null)
                      ? const Icon(Icons.markunread, color: AppColors.primary)
                      : const Icon(Icons.drafts, color: AppColors.textSecondary),
                  onTap: () async {
                    final id = m['id'];
                    if (id != null) {
                      try {
                        await dio.post('/messages/$id/read');
                      } catch (_) {}
                    }
                    if (context.mounted) {
                      showDialog(
                        context: context,
                        builder: (_) => AlertDialog(
                          title: Text(m['title'] as String? ?? 'Message'),
                          content: Text(m['body'] as String? ?? ''),
                          actions: [
                            TextButton(onPressed: () => Navigator.pop(context), child: const Text('Close')),
                          ],
                        ),
                      );
                    }
                  },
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
}

