import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/welcome_screen.dart';
import '../../shared/widgets/mobile_layout.dart';
import '../../shared/screens/placeholder_screen.dart';
import '../state/session_providers.dart';

import '../../features/school_admin/screens/school_admin_dashboard_screen.dart';
import '../../features/school_admin/screens/admissions_screen.dart';
import '../../features/school_admin/screens/approvals_screen.dart';
import '../../features/school_admin/screens/enquiries_screen.dart';
import '../../features/school_admin/screens/staff_screen.dart';
import '../../features/school_admin/screens/students_screen.dart';
import '../../features/coordinator/screens/coordinator_dashboard_screen.dart';
import '../../features/staff/screens/staff_dashboard_screen.dart';
import '../../features/bus_staff/screens/bus_staff_dashboard_screen.dart';
import '../../features/parent/screens/parent_dashboard_screen.dart';

final _rootNavKey = GlobalKey<NavigatorState>(debugLabel: 'root');
final _schoolAdminShellKey = GlobalKey<NavigatorState>(debugLabel: 'school-admin-shell');
final _coordinatorShellKey = GlobalKey<NavigatorState>(debugLabel: 'coordinator-shell');
final _staffShellKey = GlobalKey<NavigatorState>(debugLabel: 'staff-shell');
final _busStaffShellKey = GlobalKey<NavigatorState>(debugLabel: 'bus-staff-shell');
final _parentShellKey = GlobalKey<NavigatorState>(debugLabel: 'parent-shell');

String _displayRole(String? role) {
  switch (role) {
    case 'school-admin':
      return 'School Admin';
    case 'coordinator':
      return 'Coordinator';
    case 'staff':
      return 'Staff';
    case 'bus-staff':
      return 'Bus Staff';
    case 'parent':
      return 'Parent';
    default:
      return role ?? '';
  }
}

final appRouter = GoRouter(
  navigatorKey: _rootNavKey,
  initialLocation: '/',
  routes: [
    GoRoute(
      path: '/',
      builder: (context, state) => const WelcomeScreen(),
    ),
    GoRoute(
      path: '/login',
      builder: (context, state) => const LoginScreen(),
    ),
    GoRoute(
      path: '/dashboard',
      redirect: (context, state) => '/school-admin',
    ),
    // Super-admin routes removed from the Sunkidz app flow (files can remain in repo).
    ShellRoute(
      navigatorKey: _schoolAdminShellKey,
      builder: (context, state, child) => Consumer(
        builder: (context, ref, _) {
          final s = ref.watch(sessionProvider);
          final name = (s?.fullName != null && s!.fullName!.trim().isNotEmpty)
              ? s.fullName!.trim()
              : ((s?.email ?? '').trim());
          return MobileLayout(
            userName: name.isNotEmpty ? name : 'School Admin',
            userRole: _displayRole(s?.role),
            notificationCount: 8,
            navigationItems: const [
              NavItem(icon: Icons.dashboard, label: 'Dashboard', route: '/school-admin'),
              NavItem(icon: Icons.verified_user, label: 'Approvals', route: '/school-admin/approvals'),
              NavItem(icon: Icons.person_add, label: 'Enquiries', route: '/school-admin/enquiries'),
              NavItem(icon: Icons.school, label: 'Admissions', route: '/school-admin/admissions'),
              NavItem(icon: Icons.groups, label: 'Students', route: '/school-admin/students'),
              NavItem(icon: Icons.check_circle, label: 'Attendance', route: '/school-admin/attendance'),
              NavItem(icon: Icons.currency_rupee, label: 'Fees', route: '/school-admin/fees'),
              NavItem(icon: Icons.badge, label: 'Staff', route: '/school-admin/staff'),
              NavItem(icon: Icons.location_on, label: 'Branches', route: '/school-admin/branches'),
              NavItem(icon: Icons.menu_book, label: 'Academics', route: '/school-admin/academics'),
              NavItem(icon: Icons.event, label: 'Events', route: '/school-admin/events'),
              NavItem(icon: Icons.summarize, label: 'Reports', route: '/school-admin/reports'),
              NavItem(icon: Icons.settings, label: 'Settings', route: '/school-admin/settings'),
            ],
            child: child,
          );
        },
      ),
      routes: [
        GoRoute(path: '/school-admin', builder: (context, state) => const SchoolAdminDashboardScreen()),
        GoRoute(path: '/school-admin/approvals', builder: (context, state) => const ApprovalsScreen()),
        GoRoute(path: '/school-admin/enquiries', builder: (context, state) => const EnquiriesScreen()),
        GoRoute(path: '/school-admin/admissions', builder: (context, state) => const AdmissionsScreen()),
        GoRoute(path: '/school-admin/students', builder: (context, state) => const StudentsScreen()),
        GoRoute(path: '/school-admin/attendance', builder: (context, state) => const PlaceholderScreen(title: 'Attendance', description: 'Daily attendance tracking')),
        GoRoute(path: '/school-admin/fees', builder: (context, state) => const PlaceholderScreen(title: 'Fees', description: 'Fee plans, structures, payments')),
        GoRoute(path: '/school-admin/staff', builder: (context, state) => const StaffScreen()),
        GoRoute(path: '/school-admin/branches', builder: (context, state) => const PlaceholderScreen(title: 'Branches', description: 'Manage branches/campuses')),
        GoRoute(path: '/school-admin/academics', builder: (context, state) => const PlaceholderScreen(title: 'Academics', description: 'Classes, syllabus, timetables')),
        GoRoute(path: '/school-admin/events', builder: (context, state) => const PlaceholderScreen(title: 'Events', description: 'School events calendar')),
        GoRoute(path: '/school-admin/reports', builder: (context, state) => const PlaceholderScreen(title: 'Reports', description: 'Reports and exports')),
        GoRoute(path: '/school-admin/settings', builder: (context, state) => const PlaceholderScreen(title: 'Settings', description: 'School configuration')),
      ],
    ),
    ShellRoute(
      navigatorKey: _coordinatorShellKey,
      builder: (context, state, child) => Consumer(
        builder: (context, ref, _) {
          final s = ref.watch(sessionProvider);
          final name = (s?.fullName != null && s!.fullName!.trim().isNotEmpty)
              ? s.fullName!.trim()
              : ((s?.email ?? '').trim());
          return MobileLayout(
            userName: name.isNotEmpty ? name : 'Coordinator',
            userRole: _displayRole(s?.role),
            notificationCount: 4,
            navigationItems: const [
              NavItem(icon: Icons.dashboard, label: 'Dashboard', route: '/coordinator'),
              NavItem(icon: Icons.person_add, label: 'Enquiries', route: '/coordinator/enquiries'),
              NavItem(icon: Icons.school, label: 'Admissions', route: '/coordinator/admissions'),
              NavItem(icon: Icons.groups, label: 'Students', route: '/coordinator/students'),
              NavItem(icon: Icons.check_circle, label: 'Attendance', route: '/coordinator/attendance'),
              NavItem(icon: Icons.badge, label: 'Staff', route: '/coordinator/staff'),
              NavItem(icon: Icons.event, label: 'Events', route: '/coordinator/events'),
              NavItem(icon: Icons.summarize, label: 'Reports', route: '/coordinator/reports'),
            ],
            child: child,
          );
        },
      ),
      routes: [
        GoRoute(path: '/coordinator', builder: (context, state) => const CoordinatorDashboardScreen()),
        GoRoute(path: '/coordinator/enquiries', builder: (context, state) => const PlaceholderScreen(title: 'Enquiries', description: 'Coordinate enquiries and follow-ups')),
        GoRoute(path: '/coordinator/admissions', builder: (context, state) => const PlaceholderScreen(title: 'Admissions', description: 'Coordinate admissions and docs')),
        GoRoute(path: '/coordinator/students', builder: (context, state) => const PlaceholderScreen(title: 'Students', description: 'Student directory')),
        GoRoute(path: '/coordinator/attendance', builder: (context, state) => const PlaceholderScreen(title: 'Attendance', description: 'Attendance overview')),
        GoRoute(path: '/coordinator/staff', builder: (context, state) => const PlaceholderScreen(title: 'Staff', description: 'Staff overview')),
        GoRoute(path: '/coordinator/events', builder: (context, state) => const PlaceholderScreen(title: 'Events', description: 'Manage events')),
        GoRoute(path: '/coordinator/reports', builder: (context, state) => const PlaceholderScreen(title: 'Reports', description: 'Reports and insights')),
      ],
    ),
    ShellRoute(
      navigatorKey: _staffShellKey,
      builder: (context, state, child) => Consumer(
        builder: (context, ref, _) {
          final s = ref.watch(sessionProvider);
          final name = (s?.fullName != null && s!.fullName!.trim().isNotEmpty)
              ? s.fullName!.trim()
              : ((s?.email ?? '').trim());
          return MobileLayout(
            userName: name.isNotEmpty ? name : 'Staff',
            userRole: _displayRole(s?.role),
            notificationCount: 3,
            navigationItems: const [
              NavItem(icon: Icons.home, label: 'Home', route: '/staff'),
              NavItem(icon: Icons.check_circle, label: 'Attendance', route: '/staff/mark-attendance'),
              NavItem(icon: Icons.groups, label: 'My Students', route: '/staff/my-students'),
              NavItem(icon: Icons.menu_book, label: 'Syllabus', route: '/staff/syllabus'),
              NavItem(icon: Icons.upload, label: 'Upload Event', route: '/staff/upload-event'),
              NavItem(icon: Icons.event, label: 'Events', route: '/staff/events'),
            ],
            child: child,
          );
        },
      ),
      routes: [
        GoRoute(path: '/staff', builder: (context, state) => const StaffDashboardScreen()),
        GoRoute(path: '/staff/my-students', builder: (context, state) => const PlaceholderScreen(title: 'My Students', description: 'Students assigned to you')),
        GoRoute(path: '/staff/mark-attendance', builder: (context, state) => const PlaceholderScreen(title: 'Mark Attendance', description: 'Mark today’s attendance')),
        GoRoute(path: '/staff/syllabus', builder: (context, state) => const PlaceholderScreen(title: 'Weekly Syllabus', description: 'View and update weekly syllabus')),
        GoRoute(path: '/staff/upload-event', builder: (context, state) => const PlaceholderScreen(title: 'Upload Event', description: 'Upload event photos and updates')),
        GoRoute(path: '/staff/events', builder: (context, state) => const PlaceholderScreen(title: 'View Events', description: 'All school events')),
      ],
    ),
    ShellRoute(
      navigatorKey: _busStaffShellKey,
      builder: (context, state, child) => Consumer(
        builder: (context, ref, _) {
          final s = ref.watch(sessionProvider);
          final name = (s?.fullName != null && s!.fullName!.trim().isNotEmpty)
              ? s.fullName!.trim()
              : ((s?.email ?? '').trim());
          return MobileLayout(
            userName: name.isNotEmpty ? name : 'Bus Staff',
            userRole: _displayRole(s?.role),
            notificationCount: 3,
            navigationItems: const [
              NavItem(icon: Icons.directions_bus, label: 'Dashboard', route: '/bus-staff'),
              NavItem(icon: Icons.groups, label: 'Kids List', route: '/bus-staff/kids'),
              NavItem(icon: Icons.map, label: 'My Route', route: '/bus-staff/route'),
              NavItem(icon: Icons.schedule, label: 'Schedule', route: '/bus-staff/schedule'),
              NavItem(icon: Icons.receipt_long, label: 'Reports', route: '/bus-staff/reports'),
              NavItem(icon: Icons.settings, label: 'Settings', route: '/bus-staff/settings'),
            ],
            child: child,
          );
        },
      ),
      routes: [
        GoRoute(path: '/bus-staff', builder: (context, state) => const BusStaffDashboardScreen()),
        GoRoute(path: '/bus-staff/kids', builder: (context, state) => const PlaceholderScreen(title: 'Kids List', description: 'View kids by stop and status')),
        GoRoute(path: '/bus-staff/route', builder: (context, state) => const PlaceholderScreen(title: 'My Route', description: 'Route map and stops')),
        GoRoute(path: '/bus-staff/schedule', builder: (context, state) => const PlaceholderScreen(title: 'Schedule', description: 'Pickup/drop schedule')),
        GoRoute(path: '/bus-staff/reports', builder: (context, state) => const PlaceholderScreen(title: 'Reports', description: 'Trip reports and issues')),
        GoRoute(path: '/bus-staff/settings', builder: (context, state) => const PlaceholderScreen(title: 'Settings', description: 'Bus staff settings')),
      ],
    ),
    ShellRoute(
      navigatorKey: _parentShellKey,
      builder: (context, state, child) => Consumer(
        builder: (context, ref, _) {
          final s = ref.watch(sessionProvider);
          final name = (s?.fullName != null && s!.fullName!.trim().isNotEmpty)
              ? s.fullName!.trim()
              : ((s?.email ?? '').trim());
          return MobileLayout(
            userName: name.isNotEmpty ? name : 'Parent',
            userRole: _displayRole(s?.role),
            notificationCount: 2,
            navigationItems: const [
              NavItem(icon: Icons.dashboard, label: 'Dashboard', route: '/parent'),
              NavItem(icon: Icons.calendar_month, label: 'Attendance', route: '/parent/attendance'),
              NavItem(icon: Icons.currency_rupee, label: 'Fees', route: '/parent/fees'),
              NavItem(icon: Icons.receipt_long, label: 'Receipts', route: '/parent/receipts'),
              NavItem(icon: Icons.event, label: 'Events', route: '/parent/events'),
              NavItem(icon: Icons.campaign, label: 'Announcements', route: '/parent/announcements'),
              NavItem(icon: Icons.directions_walk, label: 'Pickup', route: '/parent/pickup'),
              NavItem(icon: Icons.person, label: 'Profile', route: '/parent/profile'),
            ],
            child: child,
          );
        },
      ),
      routes: [
        GoRoute(path: '/parent', builder: (context, state) => const ParentDashboardScreen()),
        GoRoute(path: '/parent/attendance', builder: (context, state) => const PlaceholderScreen(title: 'Attendance', description: 'Attendance history')),
        GoRoute(path: '/parent/fees', builder: (context, state) => const PlaceholderScreen(title: 'Fees', description: 'Fees overview and payments')),
        GoRoute(path: '/parent/receipts', builder: (context, state) => const PlaceholderScreen(title: 'Receipts', description: 'Download fee receipts')),
        GoRoute(path: '/parent/events', builder: (context, state) => const PlaceholderScreen(title: 'Events', description: 'Upcoming school events')),
        GoRoute(path: '/parent/announcements', builder: (context, state) => const PlaceholderScreen(title: 'Announcements', description: 'School announcements')),
        GoRoute(path: '/parent/pickup', builder: (context, state) => const PlaceholderScreen(title: 'Pickup Authorization', description: 'Manage pickup persons')),
        GoRoute(path: '/parent/profile', builder: (context, state) => const PlaceholderScreen(title: 'Profile', description: 'Manage your profile')),
      ],
    ),
    // Student routes removed: kids are accessed via the parent dashboard only.
  ],
  errorBuilder: (context, state) => Scaffold(
    body: Center(child: Text(state.error?.toString() ?? 'Unknown error')),
  ),
);

