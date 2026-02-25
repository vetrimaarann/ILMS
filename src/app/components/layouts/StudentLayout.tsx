import { MobileLayout } from "./MobileLayout";
import { LayoutDashboard, ClipboardCheck, BookOpen, Calendar, FileText, Settings } from "lucide-react";

export function StudentLayout() {
  const navigationItems = [
    { icon: LayoutDashboard, label: 'Home', href: '/student' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/student/attendance' },
    { icon: BookOpen, label: 'Homework', href: '/student/homework' },
    { icon: Calendar, label: 'Events', href: '/student/events' },
    { icon: FileText, label: 'Marks', href: '/student/marks' },
    { icon: Settings, label: 'Profile', href: '/student/profile' },
  ];

  return (
    <MobileLayout
      userName="Arjun Patel"
      userRole="Student"
      notificationCount={1}
      navigationItems={navigationItems}
    />
  );
}