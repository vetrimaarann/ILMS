import { Link, useLocation } from "react-router";
import { cn } from "../ui/utils";
import { 
  LayoutDashboard, 
  Users, 
  UserPlus, 
  GraduationCap,
  ClipboardCheck,
  DollarSign,
  UserCog,
  Building2,
  BookOpen,
  Calendar,
  FileText,
  Settings,
  ChevronLeft,
  School
} from "lucide-react";
import { UserRole } from "../../types";
import logoImage from "figma:asset/1d8989bf0f8fbce213db97fdb1c1fed7370bd603.png";

interface MenuItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

interface SidebarProps {
  role: UserRole;
  collapsed?: boolean;
  onToggle?: () => void;
}

const menuItems: Record<UserRole, MenuItem[]> = {
  'school-admin': [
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
  ],
  'branch-coordinator': [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/coordinator' },
    { icon: UserPlus, label: 'Enquiries', href: '/coordinator/enquiries' },
    { icon: GraduationCap, label: 'Admissions', href: '/coordinator/admissions' },
    { icon: Users, label: 'Students', href: '/coordinator/students' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/coordinator/attendance' },
    { icon: UserCog, label: 'Staff', href: '/coordinator/staff' },
    { icon: Calendar, label: 'Events', href: '/coordinator/events' },
    { icon: FileText, label: 'Reports', href: '/coordinator/reports' },
  ],
  'staff': [
    { icon: LayoutDashboard, label: 'Home', href: '/staff' },
    { icon: ClipboardCheck, label: 'Mark Attendance', href: '/staff/mark-attendance' },
    { icon: Users, label: 'My Students', href: '/staff/my-students' },
    { icon: BookOpen, label: 'Weekly Syllabus', href: '/staff/syllabus' },
    { icon: Calendar, label: 'Upload Event', href: '/staff/upload-event' },
    { icon: Calendar, label: 'View Events', href: '/staff/events' },
  ],
  'student': [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/student' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/student/attendance' },
    { icon: BookOpen, label: 'Homework', href: '/student/homework' },
    { icon: Calendar, label: 'Events', href: '/student/events' },
    { icon: FileText, label: 'Marks', href: '/student/marks' },
    { icon: Settings, label: 'Profile', href: '/student/profile' },
  ],
  'parent': [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/parent' },
    { icon: ClipboardCheck, label: 'Attendance', href: '/parent/attendance' },
    { icon: DollarSign, label: 'Fees', href: '/parent/fees' },
    { icon: FileText, label: 'Receipts', href: '/parent/receipts' },
    { icon: Calendar, label: 'Events', href: '/parent/events' },
    { icon: FileText, label: 'Announcements', href: '/parent/announcements' },
    { icon: UserCog, label: 'Pickup Auth', href: '/parent/pickup' },
    { icon: Settings, label: 'Profile', href: '/parent/profile' },
  ],
};

export function Sidebar({ role, collapsed = false, onToggle }: SidebarProps) {
  const location = useLocation();
  const items = menuItems[role];

  return (
    <aside 
      className={cn(
        "h-screen bg-white border-r border-gray-200 flex flex-col transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Logo Section */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <img src={logoImage} alt="Sunkidz" className="h-8 object-contain" />
          </div>
        )}
        {collapsed && (
          <div className="flex items-center justify-center w-full">
            <School className="w-6 h-6 text-[#FFC83D]" />
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <div className="space-y-1 px-3">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                  "hover:bg-gray-50",
                  isActive 
                    ? "bg-[#FFC83D]/10 text-[#0F172A] font-medium" 
                    : "text-[#64748B]",
                  collapsed && "justify-center"
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={cn("w-5 h-5", isActive && "text-[#FFC83D]")} />
                {!collapsed && <span className="text-sm">{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Toggle Button */}
      {onToggle && (
        <button
          onClick={onToggle}
          className="h-12 flex items-center justify-center border-t border-gray-200 hover:bg-gray-50 transition-colors"
        >
          <ChevronLeft 
            className={cn(
              "w-5 h-5 text-gray-400 transition-transform",
              collapsed && "rotate-180"
            )} 
          />
        </button>
      )}
    </aside>
  );
}