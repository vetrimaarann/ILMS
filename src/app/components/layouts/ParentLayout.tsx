import { MobileLayout } from "./MobileLayout";
import { LayoutDashboard, ClipboardCheck, DollarSign, FileText, Calendar, Bell, UserCog, Settings } from "lucide-react";

export function ParentLayout() {
  const navigationItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/parent' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/parent/attendance' },
    { icon: DollarSign, label: 'Fees', href: '/parent/fees' },
    { icon: FileText, label: 'Receipts', href: '/parent/receipts' },
    { icon: Calendar, label: 'Events', href: '/parent/events' },
    { icon: Bell, label: 'Notices', href: '/parent/announcements' },
    { icon: UserCog, label: 'Pickup', href: '/parent/pickup' },
    { icon: Settings, label: 'Profile', href: '/parent/profile' },
  ];

  return (
    <MobileLayout
      userName="Amit Patel"
      userRole="Parent"
      notificationCount={3}
      navigationItems={navigationItems}
    />
  );
}