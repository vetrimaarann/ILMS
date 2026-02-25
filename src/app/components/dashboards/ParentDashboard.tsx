import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { User, Calendar, DollarSign, Bell, BookOpen, Activity, Heart } from "lucide-react";

export function ParentDashboard() {
  const childInfo = {
    name: 'Arjun Patel',
    class: 'IG3-A',
    rollNo: 'SUN2026001',
    teacher: 'Priya Sharma',
    branch: 'Munnekolala',
    dob: '10 Jan 2021',
    age: '5 years 1 month'
  };

  const attendanceData = {
    thisMonth: '95%',
    present: 19,
    absent: 1,
    total: 20
  };

  const feeInfo = {
    plan: 'Quarterly',
    amount: '₹45,000',
    nextDue: '1 May 2026',
    status: 'paid'
  };

  const recentActivities = [
    { id: 1, activity: 'Participated in Art & Craft', date: '21 Feb 2026', type: 'academic' },
    { id: 2, activity: 'Completed Math Worksheet', date: '20 Feb 2026', type: 'academic' },
    { id: 3, activity: 'Won Star of the Week', date: '19 Feb 2026', type: 'achievement' },
    { id: 4, activity: 'Morning Assembly Presentation', date: '18 Feb 2026', type: 'event' },
  ];

  const upcomingEvents = [
    { id: 1, event: 'Parent-Teacher Meeting', date: '5 Mar 2026', time: '3:00 PM' },
    { id: 2, event: 'Annual Day Celebration', date: '28 Feb 2026', time: '10:00 AM' },
  ];

  const teacherMessages = [
    { id: 1, from: 'Priya Sharma', message: 'Arjun showed excellent progress in Math activities today!', time: '2 hours ago' },
  ];

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Child Card - Mobile Optimized */}
      <Card className="border-2 border-[#FFC83D]/30 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-2xl">{childInfo.name.charAt(0)}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg text-[#0F172A]">{childInfo.name}</h3>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge className="bg-[#FFC83D] hover:bg-[#FFC83D]">{childInfo.class}</Badge>
                <span className="text-xs text-[#64748B]">{childInfo.rollNo}</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-[#64748B] text-xs mb-1">Teacher</p>
              <p className="font-semibold text-[#0F172A]">{childInfo.teacher}</p>
            </div>
            <div>
              <p className="text-[#64748B] text-xs mb-1">Branch</p>
              <p className="font-semibold text-[#0F172A]">{childInfo.branch}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats - Mobile Grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Attendance */}
        <Card className="shadow-md">
          <CardContent className="p-4">
            <Calendar className="w-8 h-8 text-[#5ED3A1] mb-2" />
            <p className="text-2xl font-bold text-[#5ED3A1]">{attendanceData.thisMonth}</p>
            <p className="text-xs text-[#64748B] mt-1">Attendance</p>
          </CardContent>
        </Card>

        {/* Fee Status */}
        <Card className="shadow-md">
          <CardContent className="p-4">
            <DollarSign className="w-8 h-8 text-[#FFC83D] mb-2" />
            <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1] mb-1">Paid</Badge>
            <p className="text-xs text-[#64748B]">All Fees Clear</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card className="shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#FF6F61]" />
            Recent Activities
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {recentActivities.slice(0, 3).map((item) => (
            <div key={item.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-2 h-2 rounded-full bg-[#FFC83D] mt-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#0F172A]">{item.activity}</p>
                <p className="text-xs text-[#64748B]">{item.date}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Upcoming Events */}
      <Card className="shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#3C9EFF]" />
            Upcoming Events
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcomingEvents.map((item) => (
            <div key={item.id} className="p-3 border-l-4 border-[#FFC83D] bg-[#FFC83D]/5 rounded-r-lg">
              <h4 className="font-semibold text-[#0F172A]">{item.event}</h4>
              <p className="text-sm text-[#64748B] mt-1">{item.date} • {item.time}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Teacher Messages */}
      <Card className="shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#FFC83D]" />
            Messages
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {teacherMessages.map((msg) => (
            <div key={msg.id} className="p-3 bg-[#FFC83D]/5 border border-[#FFC83D]/20 rounded-lg">
              <div className="flex items-start justify-between mb-2">
                <p className="font-semibold text-[#0F172A] text-sm">{msg.from}</p>
                <span className="text-xs text-[#64748B]">{msg.time}</span>
              </div>
              <p className="text-sm text-[#64748B]">{msg.message}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}