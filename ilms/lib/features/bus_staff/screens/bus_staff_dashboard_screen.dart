import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/network/dio_provider.dart';
import '../../../core/theme/app_colors.dart';

class BusStaffDashboardScreen extends ConsumerStatefulWidget {
  const BusStaffDashboardScreen({super.key});

  @override
  ConsumerState<BusStaffDashboardScreen> createState() => _BusStaffDashboardScreenState();
}

class _BusStaffDashboardScreenState extends ConsumerState<BusStaffDashboardScreen> {
  bool busStarted = false;
  String currentLocation = 'Parking - Sunkidz School';

  int? routeId;
  int? tripId;

  bool loading = true;
  String? loadError;

  final List<_Kid> kids = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final dio = ref.read(dioProvider);
    setState(() {
      loading = true;
      loadError = null;
    });
    try {
      final routesRes = await dio.get('/transport/routes');
      final routes = (routesRes.data['items'] as List<dynamic>).cast<Map<String, dynamic>>();
      if (routes.isEmpty) {
        setState(() {
          loading = false;
          loadError = 'No transport routes assigned.';
        });
        return;
      }
      routeId = routes.first['id'] as int;

      final kidsRes = await dio.get('/transport/routes/$routeId/kids');
      final items = (kidsRes.data['items'] as List<dynamic>).cast<Map<String, dynamic>>();
      kids
        ..clear()
        ..addAll(
          items.map(
            (k) => _Kid(
              studentId: k['student_id'] as int,
              name: (k['student_name'] as String?) ?? 'Kid',
              rollNo: (k['class_roll_no'] as String?) ?? '',
              stop: (k['stop_name'] as String?) ?? '',
              parent: (k['parent_name'] as String?) ?? 'Parent',
              phone: '', // keep placeholder; can be added to API later
              pickupTime: (k['pickup_time'] as String?) ?? '',
            ),
          ),
        );

      setState(() => loading = false);
    } on DioException catch (e) {
      setState(() {
        loading = false;
        loadError = e.message ?? 'Failed to load route';
      });
    } catch (e) {
      setState(() {
        loading = false;
        loadError = e.toString();
      });
    }
  }

  Future<void> _startBus() async {
    setState(() {
      busStarted = true;
      currentLocation = 'En route';
    });

    final dio = ref.read(dioProvider);
    try {
      if (routeId != null) {
        final res = await dio.post('/transport/trips/start', data: {'route_id': routeId, 'direction': 'PICKUP'});
        tripId = res.data['item']?['id'] as int?;
      }
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Bus Started!')),
      );
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Bus started (API not available).')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (loading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (loadError != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(loadError!, textAlign: TextAlign.center),
              const SizedBox(height: 12),
              FilledButton.tonal(onPressed: _load, child: const Text('Retry')),
            ],
          ),
        ),
      );
    }

    final waiting = kids.where((k) => k.status == _KidStatus.waiting).length;
    final onboard = kids.where((k) => k.status == _KidStatus.onboard).length;
    final dropped = kids.where((k) => k.status == _KidStatus.dropped).length;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Welcome, Ramesh! 🚌', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
        const SizedBox(height: 4),
        const Text('Bus Driver - Route 3 • Munnekolala Branch', style: TextStyle(color: AppColors.textSecondary)),
        const SizedBox(height: 16),
        Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.primary.withValues(alpha: 0.30), width: 2),
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [AppColors.primary.withValues(alpha: 0.05), Colors.white],
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: const [
                        Icon(Icons.directions_bus_filled, color: AppColors.primary, size: 24),
                        SizedBox(width: 8),
                        Text('Bus Status - KA-01-AB-1234', style: TextStyle(fontWeight: FontWeight.w900)),
                      ],
                    ),
                    if (busStarted)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(color: AppColors.success, borderRadius: BorderRadius.circular(999)),
                        child: Row(
                          children: const [
                            Icon(Icons.near_me, size: 14, color: Colors.white),
                            SizedBox(width: 4),
                            Text('In Transit', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 12)),
                          ],
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    _MiniStat(label: 'Total Kids', value: '${kids.length}', color: AppColors.secondary),
                    const SizedBox(width: 12),
                    _MiniStat(label: 'Waiting', value: '$waiting', color: AppColors.primary),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    _MiniStat(label: 'Onboard', value: '$onboard', color: AppColors.success),
                    const SizedBox(width: 12),
                    _MiniStat(label: 'At School', value: '$dropped', color: AppColors.purple),
                  ],
                ),
                const SizedBox(height: 12),
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(color: AppColors.secondary.withValues(alpha: 0.30), width: 2),
                    color: Colors.white,
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.location_on_outlined, color: AppColors.secondary),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('Current Location', style: TextStyle(fontSize: 12, color: AppColors.textSecondary, fontWeight: FontWeight.w700)),
                            const SizedBox(height: 2),
                            Text(currentLocation, style: const TextStyle(fontWeight: FontWeight.w900, color: AppColors.textPrimary)),
                          ],
                        ),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(borderRadius: BorderRadius.circular(999), border: Border.all(color: AppColors.border)),
                        child: const Text('Live', style: TextStyle(fontSize: 11, color: AppColors.textSecondary, fontWeight: FontWeight.w700)),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                if (!busStarted)
                  FilledButton(
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      foregroundColor: AppColors.textPrimary,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    onPressed: _startBus,
                    child: const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.send),
                        SizedBox(width: 8),
                        Text('Start Bus & Notify All Parents', style: TextStyle(fontWeight: FontWeight.w900)),
                      ],
                    ),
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
                    const Text('Kids Onboarding List', style: TextStyle(fontWeight: FontWeight.w900)),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                      decoration: BoxDecoration(color: Colors.transparent, borderRadius: BorderRadius.circular(999), border: Border.all(color: AppColors.border)),
                      child: const Text('5 Stops', style: TextStyle(fontSize: 12)),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                for (final kid in kids)
                  _KidTile(
                    kid: kid,
                    busStarted: busStarted,
                    onChanged: () async {
                      setState(() {});
                      final dio = ref.read(dioProvider);
                      if (tripId == null) return;
                      if (kid.status == _KidStatus.onboard) {
                        await dio.post('/transport/trips/$tripId/kids/${kid.studentId}', data: {'status': 'ONBOARD'});
                      } else if (kid.status == _KidStatus.dropped) {
                        await dio.post('/transport/trips/$tripId/kids/${kid.studentId}', data: {'status': 'DROPPED'});
                      }
                    },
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
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: AppColors.border),
        ),
        child: Column(
          children: [
            Text(value, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: color)),
            const SizedBox(height: 2),
            Text(label, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
          ],
        ),
      ),
    );
  }
}

enum _KidStatus { waiting, onboard, dropped }

class _Kid {
  _Kid({
    required this.studentId,
    required this.name,
    required this.rollNo,
    required this.stop,
    required this.parent,
    required this.phone,
    required this.pickupTime,
  });

  final int studentId;
  final String name;
  final String rollNo;
  final String stop;
  final String parent;
  final String phone;
  final String pickupTime;

  _KidStatus status = _KidStatus.waiting;
}

class _KidTile extends StatelessWidget {
  const _KidTile({required this.kid, required this.busStarted, required this.onChanged});

  final _Kid kid;
  final bool busStarted;
  final VoidCallback onChanged;

  @override
  Widget build(BuildContext context) {
    Color border;
    Color bg;
    if (kid.status == _KidStatus.onboard) {
      border = AppColors.success.withValues(alpha: 0.3);
      bg = AppColors.success.withValues(alpha: 0.06);
    } else if (kid.status == _KidStatus.dropped) {
      border = AppColors.purple.withValues(alpha: 0.3);
      bg = AppColors.purple.withValues(alpha: 0.06);
    } else {
      border = AppColors.border;
      bg = Colors.white;
    }

    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: border, width: 2),
      ),
      child: Row(
        children: [
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: kid.status == _KidStatus.onboard
                  ? AppColors.success
                  : kid.status == _KidStatus.dropped
                      ? AppColors.purple
                      : null,
              gradient: kid.status == _KidStatus.waiting
                  ? const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [AppColors.primary, AppColors.primaryDark],
                    )
                  : null,
            ),
            alignment: Alignment.center,
            child: Text(kid.name[0], style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 18)),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text(kid.name, style: const TextStyle(fontWeight: FontWeight.w900)),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(borderRadius: BorderRadius.circular(999), border: Border.all(color: AppColors.border)),
                      child: Text(kid.rollNo, style: const TextStyle(fontSize: 11)),
                    ),
                  ],
                ),
                const SizedBox(height: 4),
                Row(
                  children: [
                    const Icon(Icons.location_on_outlined, size: 14, color: AppColors.textSecondary),
                    const SizedBox(width: 4),
                    Expanded(child: Text(kid.stop, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary))),
                    const Icon(Icons.schedule, size: 14, color: AppColors.textSecondary),
                    const SizedBox(width: 4),
                    Text(kid.pickupTime, style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                  ],
                ),
                const SizedBox(height: 4),
                Text('${kid.parent} • ${kid.phone}', style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
              ],
            ),
          ),
          const SizedBox(width: 8),
          if (kid.status == _KidStatus.waiting && busStarted)
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.success, foregroundColor: Colors.white),
              onPressed: () {
                kid.status = _KidStatus.onboard;
                onChanged();
              },
              child: const Text('Onboard'),
            )
          else if (kid.status == _KidStatus.onboard)
            FilledButton(
              style: FilledButton.styleFrom(backgroundColor: AppColors.purple, foregroundColor: Colors.white),
              onPressed: () {
                kid.status = _KidStatus.dropped;
                onChanged();
              },
              child: const Text('Dropped'),
            )
          else if (kid.status == _KidStatus.dropped)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(color: AppColors.purple, borderRadius: BorderRadius.circular(999)),
              child: const Text('At School', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 12)),
            )
          else
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(borderRadius: BorderRadius.circular(999), border: Border.all(color: AppColors.border)),
              child: const Text('Waiting', style: TextStyle(fontSize: 12)),
            ),
        ],
      ),
    );
  }
}

