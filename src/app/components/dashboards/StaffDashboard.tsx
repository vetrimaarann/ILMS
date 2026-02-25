import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Users, Calendar, BookOpen, Clock, CheckCircle, Bell } from "lucide-react";

export function StaffDashboard() {
  const myClasses = [
    { class: 'IG3-A', students: 22, present: 21, absent: 1, time: '9:00 AM - 12:00 PM', status: 'ongoing' }
  ];

  const students = [
    { id: 1, name: 'Arjun Patel', rollNo: 'IG3A-01', attendance: '95%', status: 'present' },
    { id: 2, name: 'Meera Nair', rollNo: 'IG3A-02', attendance: '92%', status: 'present' },
    { id: 3, name: 'Kabir Malhotra', rollNo: 'IG3A-03', attendance: '88%', status: 'present' },
    { id: 4, name: 'Saanvi Kapoor', rollNo: 'IG3A-04', attendance: '90%', status: 'absent' },
    { id: 5, name: 'Aarav Kumar', rollNo: 'IG3A-05', attendance: '97%', status: 'present' },
  ];

  const todaySchedule = [
    { time: '09:00 AM', activity: 'Morning Circle Time', status: 'completed' },
    { time: '10:00 AM', activity: 'Language & Literacy', status: 'ongoing' },
    { time: '11:00 AM', activity: 'Math Activities', status: 'upcoming' },
    { time: '11:30 AM', activity: 'Snack Time', status: 'upcoming' },
    { time: '12:00 PM', activity: 'Outdoor Play', status: 'upcoming' },
  ];

  const announcements = [
    { id: 1, title: 'Parent-Teacher Meeting', date: '5 Mar 2026', type: 'meeting' },
    { id: 2, title: 'Annual Day Rehearsal', date: '28 Feb 2026', type: 'event' },
    { id: 3, title: 'Staff Training Session', date: '1 Mar 2026', type: 'training' },
  ];

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Section */}
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">
            Welcome, Priya! 👋
          </h2>
          <p className="text-[#64748B]">Lead Teacher - Class IG3-A • Munnekolala Branch</p>
        </div>

        {/* My Class Overview */}
        <Card className="border-2 border-[#FFC83D]/30">
          <CardHeader className="bg-gradient-to-r from-[#FFC83D]/10 to-transparent">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#FFC83D]" />
              My Class Today
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            {myClasses.map((classItem) => (
              <div key={classItem.class} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center">
                      <span className="text-white font-bold text-lg">{classItem.class}</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-[#0F172A]">Class {classItem.class}</h3>
                      <p className="text-sm text-[#64748B]">{classItem.time}</p>
                    </div>
                  </div>
                  <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">Ongoing</Badge>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-[#3C9EFF]/5 rounded-lg text-center">
                    <p className="text-2xl font-bold text-[#3C9EFF]">{classItem.students}</p>
                    <p className="text-sm text-[#64748B] mt-1">Total Students</p>
                  </div>
                  <div className="p-4 bg-[#5ED3A1]/5 rounded-lg text-center">
                    <p className="text-2xl font-bold text-[#5ED3A1]">{classItem.present}</p>
                    <p className="text-sm text-[#64748B] mt-1">Present</p>
                  </div>
                  <div className="p-4 bg-[#FF6F61]/5 rounded-lg text-center">
                    <p className="text-2xl font-bold text-[#FF6F61]">{classItem.absent}</p>
                    <p className="text-sm text-[#64748B] mt-1">Absent</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Students List */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>My Students</CardTitle>
                <Button size="sm" className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
                  Mark Attendance
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {students.map((student) => (
                  <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center text-white font-semibold">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-[#0F172A]">{student.name}</p>
                        <p className="text-xs text-[#64748B]">{student.rollNo} • Attendance: {student.attendance}</p>
                      </div>
                    </div>
                    <Badge 
                      className={student.status === 'present' ? 'bg-[#5ED3A1]' : 'bg-[#FF6F61]'}
                    >
                      {student.status === 'present' ? 'Present' : 'Absent'}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Today's Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="w-5 h-5 text-[#3C9EFF]" />
                Today's Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todaySchedule.map((item, idx) => (
                  <div key={idx} className={`p-3 rounded-lg ${
                    item.status === 'completed' ? 'bg-[#5ED3A1]/5' :
                    item.status === 'ongoing' ? 'bg-[#FFC83D]/5 border-2 border-[#FFC83D]/30' :
                    'bg-gray-50'
                  }`}>
                    <div className="flex items-start justify-between mb-1">
                      <span className="text-xs font-semibold text-[#64748B]">{item.time}</span>
                      {item.status === 'completed' && <CheckCircle className="w-4 h-4 text-[#5ED3A1]" />}
                      {item.status === 'ongoing' && <Clock className="w-4 h-4 text-[#FFC83D]" />}
                    </div>
                    <p className="text-sm font-medium text-[#0F172A]">{item.activity}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Announcements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#FF6F61]" />
              Announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="p-4 border border-gray-200 rounded-lg hover:border-[#FFC83D]/50 transition-colors">
                  <Badge variant="outline" className="mb-2">
                    {announcement.type}
                  </Badge>
                  <h4 className="font-semibold text-[#0F172A] mb-1">{announcement.title}</h4>
                  <p className="text-sm text-[#64748B]">{announcement.date}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
