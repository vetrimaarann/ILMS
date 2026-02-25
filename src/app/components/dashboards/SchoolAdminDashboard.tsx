import { StatCard } from "../shared/StatCard";
import { QuickAction } from "../shared/QuickAction";
import { ActivityTimeline } from "../shared/ActivityTimeline";
import { 
  UserPlus, 
  GraduationCap, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Armchair,
  UserCog,
  BookOpen
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";

export function SchoolAdminDashboard() {
  // Mock data
  const stats = [
    { title: 'Total Enquiries', value: '124', icon: UserPlus, color: 'secondary' as const, trend: { value: '12%', isPositive: true } },
    { title: 'Pending Admissions', value: '18', icon: GraduationCap, color: 'warning' as const },
    { title: 'Students Enrolled', value: '456', icon: Users, color: 'success' as const, trend: { value: '8%', isPositive: true } },
    { title: 'Attendance Today', value: '94%', icon: TrendingUp, color: 'primary' as const, trend: { value: '2%', isPositive: true } },
  ];

  const feeStats = [
    { title: 'Fee Collection (This Month)', value: '₹12.5L', icon: DollarSign, color: 'success' as const },
    { title: 'Pending Fees', value: '₹2.3L', icon: DollarSign, color: 'warning' as const },
  ];

  const activities = [
    { id: '1', user: 'Roopa S', action: 'converted enquiry to admission', timestamp: '5 mins ago', type: 'admission' as const },
    { id: '2', user: 'Harikrishna S', action: 'updated fee structure for IG2', timestamp: '15 mins ago', type: 'fee' as const },
    { id: '3', user: 'Coordinator (Munnekolala)', action: 'marked attendance for IG1-A', timestamp: '1 hour ago', type: 'attendance' as const },
    { id: '4', user: 'Roopa S', action: 'added new enquiry - Aarav Kumar', timestamp: '2 hours ago', type: 'enquiry' as const },
    { id: '5', user: 'Harikrishna S', action: 'added new staff member', timestamp: '3 hours ago', type: 'staff' as const },
  ];

  const seatAvailability = [
    { class: 'IG1', total: 60, filled: 52, available: 8 },
    { class: 'IG2', total: 50, filled: 45, available: 5 },
    { class: 'IG3', total: 40, filled: 38, available: 2 },
  ];

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Section */}
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">
            Welcome back, Roopa! 👋
          </h2>
          <p className="text-[#64748B]">Here's what's happening at Sunkidz today</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        {/* Fee Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {feeStats.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <QuickAction icon={UserPlus} label="New Enquiry" color="secondary" />
              <QuickAction icon={GraduationCap} label="Convert Admission" color="success" />
              <QuickAction icon={Users} label="Add Student" color="primary" />
              <QuickAction icon={UserCog} label="Add Staff" color="warning" />
            </div>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Seat Availability */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Armchair className="w-5 h-5 text-[#FFC83D]" />
                Seat Availability by Class
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {seatAvailability.map((item) => (
                  <div key={item.class} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center">
                          <span className="text-white font-bold">{item.class}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-[#0F172A]">Class {item.class}</p>
                          <p className="text-sm text-[#64748B]">
                            {item.filled}/{item.total} students
                          </p>
                        </div>
                      </div>
                      <Badge 
                        variant={item.available > 5 ? "default" : "destructive"}
                        className={item.available > 5 ? "bg-[#5ED3A1]" : ""}
                      >
                        {item.available} seats left
                      </Badge>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-[#FFC83D] to-[#FFB020] h-2 rounded-full transition-all"
                        style={{ width: `${(item.filled / item.total) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <ActivityTimeline activities={activities} />
        </div>

        {/* Recent Enquiries */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Recent Enquiries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Student Name</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Parent Contact</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Eligible Class</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'Aarav Kumar', contact: '+91 98765 43210', class: 'IG2', date: '21 Feb 2026', status: 'pending' },
                    { name: 'Diya Sharma', contact: '+91 98765 43211', class: 'IG1', date: '20 Feb 2026', status: 'pending' },
                    { name: 'Arjun Patel', contact: '+91 98765 43212', class: 'IG3', date: '19 Feb 2026', status: 'converted' },
                  ].map((enquiry, idx) => (
                    <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm font-medium text-[#0F172A]">{enquiry.name}</td>
                      <td className="py-3 px-4 text-sm text-[#64748B]">{enquiry.contact}</td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">
                          {enquiry.class}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-[#64748B]">{enquiry.date}</td>
                      <td className="py-3 px-4">
                        <Badge 
                          variant={enquiry.status === 'pending' ? 'outline' : 'default'}
                          className={enquiry.status === 'converted' ? 'bg-[#5ED3A1]' : ''}
                        >
                          {enquiry.status === 'pending' ? 'Pending' : 'Converted'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}