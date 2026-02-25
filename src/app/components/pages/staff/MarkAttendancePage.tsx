import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { CheckCircle, XCircle, Clock, Save } from "lucide-react";

export function StaffMarkAttendancePage() {
  const [attendance, setAttendance] = useState<Record<number, 'present' | 'absent' | 'leave'>>({
    1: 'present',
    2: 'present',
    3: 'present',
    4: 'absent',
    5: 'present',
  });

  const students = [
    { id: 1, name: 'Arjun Patel', rollNo: 'IG3A-01' },
    { id: 2, name: 'Meera Nair', rollNo: 'IG3A-02' },
    { id: 3, name: 'Kabir Malhotra', rollNo: 'IG3A-03' },
    { id: 4, name: 'Saanvi Kapoor', rollNo: 'IG3A-04' },
    { id: 5, name: 'Aarav Kumar', rollNo: 'IG3A-05' },
  ];

  const handleAttendanceChange = (studentId: number, status: 'present' | 'absent' | 'leave') => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const absentCount = Object.values(attendance).filter(s => s === 'absent').length;
  const leaveCount = Object.values(attendance).filter(s => s === 'leave').length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Mark Attendance</h1>
          <p className="text-[#64748B] mt-1">Class IG3-A • Saturday, February 21, 2026</p>
        </div>
        <Button className="bg-[#5ED3A1] hover:bg-[#4BC292] text-white">
          <Save className="w-4 h-4 mr-2" />
          Save Attendance
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Total Students</p>
                <h3 className="text-3xl font-bold text-[#0F172A]">{students.length}</h3>
              </div>
              <Clock className="w-8 h-8 text-[#3C9EFF]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Present</p>
                <h3 className="text-3xl font-bold text-[#5ED3A1]">{presentCount}</h3>
              </div>
              <CheckCircle className="w-8 h-8 text-[#5ED3A1]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Absent</p>
                <h3 className="text-3xl font-bold text-[#FF6F61]">{absentCount}</h3>
              </div>
              <XCircle className="w-8 h-8 text-[#FF6F61]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">On Leave</p>
                <h3 className="text-3xl font-bold text-[#FFC83D]">{leaveCount}</h3>
              </div>
              <Clock className="w-8 h-8 text-[#FFC83D]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Attendance List */}
      <Card>
        <CardHeader>
          <CardTitle>Student Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {students.map((student) => (
              <div key={student.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center">
                    <span className="text-white font-bold text-lg">{student.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-[#0F172A]">{student.name}</p>
                    <p className="text-sm text-[#64748B]">{student.rollNo}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={attendance[student.id] === 'present' ? 'default' : 'outline'}
                    className={attendance[student.id] === 'present' ? 'bg-[#5ED3A1] hover:bg-[#4BC292]' : ''}
                    onClick={() => handleAttendanceChange(student.id, 'present')}
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Present
                  </Button>
                  <Button
                    size="sm"
                    variant={attendance[student.id] === 'absent' ? 'default' : 'outline'}
                    className={attendance[student.id] === 'absent' ? 'bg-[#FF6F61] hover:bg-[#FF6F61]' : ''}
                    onClick={() => handleAttendanceChange(student.id, 'absent')}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Absent
                  </Button>
                  <Button
                    size="sm"
                    variant={attendance[student.id] === 'leave' ? 'default' : 'outline'}
                    className={attendance[student.id] === 'leave' ? 'bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]' : ''}
                    onClick={() => handleAttendanceChange(student.id, 'leave')}
                  >
                    <Clock className="w-4 h-4 mr-2" />
                    Leave
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Button variant="outline" className="flex-1">
          Mark All Present
        </Button>
        <Button variant="outline" className="flex-1">
          Reset
        </Button>
        <Button className="flex-1 bg-[#5ED3A1] hover:bg-[#4BC292] text-white">
          <Save className="w-4 h-4 mr-2" />
          Save & Submit
        </Button>
      </div>
    </div>
  );
}
