import { MobileLayout } from "./MobileLayout";
import { LayoutDashboard, UserPlus, GraduationCap, Users, ClipboardCheck, DollarSign, UserCog, Building2, BookOpen, Calendar, FileText, Settings } from "lucide-react";

export function SchoolAdminLayout() {
  const navigationItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/school-admin' },
    { icon: UserPlus, label: 'Enquiries', href: '/school-admin/enquiries' },
    { icon: GraduationCap, label: 'Admissions', href: '/school-admin/admissions' },
    { icon: Users, label: 'Students', href: '/school-admin/students' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/school-admin/attendance' },
    { icon: DollarSign, label: 'Fees', href: '/school-admin/fees' },
    { icon: UserCog, label: 'Staff', href: '/school-admin/staff' },
    { icon: Building2, label: 'Branches', href: '/school-admin/branches' },
    { icon: BookOpen, label: 'Academics', href: '/school-admin/academics' },
    { icon: Calendar, label: 'Events', href: '/school-admin/events' },
    { icon: FileText, label: 'Reports', href: '/school-admin/reports' },
    { icon: Settings, label: 'Settings', href: '/school-admin/settings' },
  ];

  return (
    <MobileLayout
      userName="Roopa S"
      userRole="School Admin"
      notificationCount={8}
      navigationItems={navigationItems}
    />
  );
}