import { MobileLayout } from "./MobileLayout";
import { LayoutDashboard, UserPlus, GraduationCap, Users, ClipboardCheck, UserCog, Calendar, FileText } from "lucide-react";

export function CoordinatorLayout() {
  const navigationItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/coordinator' },
    { icon: UserPlus, label: 'Enquiries', href: '/coordinator/enquiries' },
    { icon: GraduationCap, label: 'Admissions', href: '/coordinator/admissions' },
    { icon: Users, label: 'Students', href: '/coordinator/students' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/coordinator/attendance' },
    { icon: UserCog, label: 'Staff', href: '/coordinator/staff' },
    { icon: Calendar, label: 'Events', href: '/coordinator/events' },
    { icon: FileText, label: 'Reports', href: '/coordinator/reports' },
  ];

  return (
    <MobileLayout
      userName="Meera Nair"
      userRole="Branch Coordinator"
      notificationCount={4}
      navigationItems={navigationItems}
    />
  );
}