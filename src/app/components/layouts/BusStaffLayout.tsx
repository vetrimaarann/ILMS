import { Outlet } from "react-router";
import { MobileLayout } from "./MobileLayout";
import { Bus, MapPin, Users, Clock, FileText, Settings } from "lucide-react";

export function BusStaffLayout() {
  const navigationItems = [
    { icon: Bus, label: "Dashboard", href: "/bus-staff" },
    { icon: Users, label: "Kids List", href: "/bus-staff/kids" },
    { icon: MapPin, label: "My Route", href: "/bus-staff/route" },
    { icon: Clock, label: "Schedule", href: "/bus-staff/schedule" },
    { icon: FileText, label: "Reports", href: "/bus-staff/reports" },
    { icon: Settings, label: "Settings", href: "/bus-staff/settings" },
  ];

  return (
    <MobileLayout
      userName="Ramesh Kumar"
      userRole="Bus Driver - Route 3"
      userAvatar="R"
      navigationItems={navigationItems}
      notificationCount={3}
    >
      <Outlet />
    </MobileLayout>
  );
}
