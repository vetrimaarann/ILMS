import { MobileLayout } from "./MobileLayout";
import { LayoutDashboard, ClipboardCheck, Users, BookOpen, Calendar } from "lucide-react";

export function StaffLayout() {
  const navigationItems = [
    { icon: LayoutDashboard, label: 'Home', href: '/staff' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/staff/mark-attendance' },
    { icon: Users, label: 'Students', href: '/staff/my-students' },
    { icon: BookOpen, label: 'Syllabus', href: '/staff/syllabus' },
    { icon: Calendar, label: 'Upload', href: '/staff/upload-event' },
    { icon: Calendar, label: 'Events', href: '/staff/events' },
  ];

  return (
    <MobileLayout
      userName="Priya Sharma"
      userRole="Lead Teacher"
      notificationCount={2}
      navigationItems={navigationItems}
    />
  );
}