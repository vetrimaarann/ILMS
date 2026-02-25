import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Users, Phone, Mail, TrendingUp } from "lucide-react";

export function StaffMyStudentsPage() {
  const students = [
    {
      id: 1,
      name: 'Arjun Patel',
      rollNo: 'IG3A-01',
      parentName: 'Amit Patel',
      parentPhone: '+91 98765 43212',
      parentEmail: 'amit.patel@email.com',
      attendance: '95%',
      behavior: 'Excellent',
      academicProgress: 'Very Good'
    },
    {
      id: 2,
      name: 'Meera Nair',
      rollNo: 'IG3A-02',
      parentName: 'Lakshmi Nair',
      parentPhone: '+91 98765 43216',
      parentEmail: 'lakshmi.nair@email.com',
      attendance: '92%',
      behavior: 'Good',
      academicProgress: 'Good'
    },
    {
      id: 3,
      name: 'Kabir Malhotra',
      rollNo: 'IG3A-03',
      parentName: 'Rohit Malhotra',
      parentPhone: '+91 98765 43217',
      parentEmail: 'rohit.malhotra@email.com',
      attendance: '88%',
      behavior: 'Very Good',
      academicProgress: 'Excellent'
    },
    {
      id: 4,
      name: 'Saanvi Kapoor',
      rollNo: 'IG3A-04',
      parentName: 'Anjali Kapoor',
      parentPhone: '+91 98765 43218',
      parentEmail: 'anjali.kapoor@email.com',
      attendance: '90%',
      behavior: 'Excellent',
      academicProgress: 'Very Good'
    },
    {
      id: 5,
      name: 'Aarav Kumar',
      rollNo: 'IG3A-05',
      parentName: 'Rajesh Kumar',
      parentPhone: '+91 98765 43210',
      parentEmail: 'rajesh.kumar@email.com',
      attendance: '97%',
      behavior: 'Excellent',
      academicProgress: 'Excellent'
    },
  ];

  const classStats = {
    total: 22,
    avgAttendance: '93%',
    excellentBehavior: 18,
    needsAttention: 4
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">My Students - Class IG3-A</h1>
        <p className="text-[#64748B] mt-1">Manage and track your students</p>
      </div>

      {/* Class Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Total Students</p>
                <h3 className="text-3xl font-bold text-[#0F172A]">{classStats.total}</h3>
              </div>
              <Users className="w-8 h-8 text-[#3C9EFF]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Avg Attendance</p>
                <h3 className="text-3xl font-bold text-[#5ED3A1]">{classStats.avgAttendance}</h3>
              </div>
              <TrendingUp className="w-8 h-8 text-[#5ED3A1]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Excellent Behavior</p>
                <h3 className="text-3xl font-bold text-[#FFC83D]">{classStats.excellentBehavior}</h3>
              </div>
              <TrendingUp className="w-8 h-8 text-[#FFC83D]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Needs Attention</p>
                <h3 className="text-3xl font-bold text-[#FF6F61]">{classStats.needsAttention}</h3>
              </div>
              <TrendingUp className="w-8 h-8 text-[#FF6F61]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Students List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            All Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {students.map((student) => (
              <div key={student.id} className="p-4 border border-gray-200 rounded-lg hover:border-[#FFC83D]/50 hover:bg-gray-50 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center">
                      <span className="text-white font-bold text-xl">{student.name.charAt(0)}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#0F172A] text-lg">{student.name}</h3>
                      <p className="text-sm text-[#64748B]">Roll No: {student.rollNo}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">View Profile</Button>
                    <Button size="sm" className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
                      Send Message
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  {/* Parent Info */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-semibold text-[#64748B] mb-2">Parent Information</p>
                    <p className="font-medium text-[#0F172A] mb-2">{student.parentName}</p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-[#64748B]">
                        <Phone className="w-3 h-3" />
                        {student.parentPhone}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-[#64748B]">
                        <Mail className="w-3 h-3" />
                        {student.parentEmail}
                      </div>
                    </div>
                  </div>

                  {/* Performance */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-semibold text-[#64748B] mb-2">Performance</p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-[#64748B]">Attendance:</span>
                        <span className="font-semibold text-[#5ED3A1]">{student.attendance}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-[#64748B]">Behavior:</span>
                        <Badge className="bg-[#5ED3A1]">{student.behavior}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-[#64748B]">Academic:</span>
                        <Badge className="bg-[#FFC83D]">{student.academicProgress}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
