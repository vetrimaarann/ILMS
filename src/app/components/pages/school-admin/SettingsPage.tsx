import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Settings, School, Bell, Users, DollarSign, Shield } from "lucide-react";

export function SettingsPage() {
  const settingsCategories = [
    {
      title: "School Information",
      icon: School,
      color: "bg-[#3C9EFF]",
      description: "Manage school details, logo, and contact information"
    },
    {
      title: "Notification Settings",
      icon: Bell,
      color: "bg-[#FFC83D]",
      description: "Configure email and SMS notifications"
    },
    {
      title: "User Permissions",
      icon: Users,
      color: "bg-[#5ED3A1]",
      description: "Manage role-based access control"
    },
    {
      title: "Fee Structure",
      icon: DollarSign,
      color: "bg-[#FF6F61]",
      description: "Configure fee plans and payment terms"
    },
    {
      title: "Security Settings",
      icon: Shield,
      color: "bg-[#8B5CF6]",
      description: "Password policies and two-factor authentication"
    },
    {
      title: "General Settings",
      icon: Settings,
      color: "bg-[#64748B]",
      description: "Academic year, holidays, and system preferences"
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Settings</h1>
          <p className="text-[#64748B] mt-1">Configure system settings and preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {settingsCategories.map((category) => (
          <Card key={category.title} className="hover:shadow-lg transition-all cursor-pointer group">
            <CardContent className="p-6">
              <div className={`w-12 h-12 rounded-xl ${category.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <category.icon className={`w-6 h-6 text-${category.color.replace('bg-', '')}`} />
              </div>
              <h3 className="font-semibold text-[#0F172A] mb-2">{category.title}</h3>
              <p className="text-sm text-[#64748B] mb-4">{category.description}</p>
              <Button variant="outline" size="sm" className="w-full">
                Configure
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Changes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-[#0F172A]">Fee structure updated for IG2</p>
                <p className="text-xs text-[#64748B]">Changed by Roopa S • 2 days ago</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-[#0F172A]">SMS notifications enabled</p>
                <p className="text-xs text-[#64748B]">Changed by Harikrishna S • 5 days ago</p>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm font-medium text-[#0F172A]">Academic year 2026-27 configured</p>
                <p className="text-xs text-[#64748B]">Changed by Roopa S • 1 week ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
