import { StatCard } from "../shared/StatCard";
import { QuickAction } from "../shared/QuickAction";
import { ActivityTimeline } from "../shared/ActivityTimeline";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { UserPlus, Users, TrendingUp, DollarSign, Calendar, UserCog } from "lucide-react";

export function CoordinatorDashboard() {
  const stats = [
    { title: 'Total Students', value: '178', icon: Users, color: 'success' as const },
    { title: 'Attendance Today', value: '92%', icon: TrendingUp, color: 'primary' as const, trend: { value: '3%', isPositive: true } },
    { title: 'Pending Enquiries', value: '12', icon: UserPlus, color: 'warning' as const },
    { title: 'Fee Collection', value: '₹4.2L', icon: DollarSign, color: 'secondary' as const },
  ];

  const activities = [
    { id: '1', user: 'Teacher Priya', action: 'marked attendance for IG1-A', timestamp: '10 mins ago', type: 'attendance' as const },
    { id: '2', user: 'You', action: 'approved leave request for Aarav Kumar', timestamp: '30 mins ago', type: 'approval' as const },
    { id: '3', user: 'Parent - Rajesh Kumar', action: 'paid quarterly fee - ₹45,000', timestamp: '1 hour ago', type: 'fee' as const },
    { id: '4', user: 'Teacher Lakshmi', action: 'updated weekly syllabus for IG2-A', timestamp: '2 hours ago', type: 'academic' as const },
  ];

  const todaySchedule = [
    { time: '09:00 AM', event: 'Morning Assembly', class: 'All Classes' },
    { time: '10:30 AM', event: 'Parent Meeting - Sharma Family', class: 'IG2-A' },
    { time: '02:00 PM', event: 'Staff Meeting', class: 'All Staff' },
    { time: '04:00 PM', event: 'Art & Craft Session', class: 'IG1-A' },
  ];

  const classOverview = [
    { class: 'IG1-A', students: 25, present: 23, teacher: 'Priya Sharma', status: 'ongoing' },
    { class: 'IG1-B', students: 24, present: 24, teacher: 'Lakshmi Menon', status: 'ongoing' },
    { class: 'IG2-A', students: 26, present: 24, teacher: 'Divya Kumar', status: 'ongoing' },
    { class: 'IG3-A', students: 22, present: 21, teacher: 'Kavya Iyer', status: 'completed' },
  ];

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Section */}
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">
            Welcome, Meera! 👋
          </h2>
          <p className="text-[#64748B]">Branch Coordinator - Munnekolala Branch</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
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
              <QuickAction icon={Users} label="View Students" color="primary" />
              <QuickAction icon={Calendar} label="Mark Attendance" color="success" />
              <QuickAction icon={UserCog} label="Staff Schedule" color="warning" />
            </div>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Class Overview */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Today's Class Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {classOverview.map((item) => (
                  <div key={item.class} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{item.class}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-[#0F172A]">Class {item.class}</p>
                        <p className="text-sm text-[#64748B]">Teacher: {item.teacher}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-[#0F172A]">{item.present}/{item.students} Present</p>
                      <Badge 
                        variant={item.status === 'ongoing' ? 'default' : 'outline'}
                        className={item.status === 'ongoing' ? 'bg-[#5ED3A1] mt-1' : 'mt-1'}
                      >
                        {item.status === 'ongoing' ? 'Ongoing' : 'Completed'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <ActivityTimeline activities={activities} />
        </div>

        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#3C9EFF]" />
              Today's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaySchedule.map((item, idx) => (
                <div key={idx} className="flex items-start gap-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-sm font-semibold text-[#3C9EFF] min-w-[80px]">{item.time}</div>
                  <div className="flex-1">
                    <p className="font-medium text-[#0F172A]">{item.event}</p>
                    <p className="text-sm text-[#64748B]">{item.class}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
