import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Calendar, CheckCircle, XCircle, Clock } from "lucide-react";

export function AttendancePage() {
  const todayAttendance = {
    total: 442,
    present: 418,
    absent: 18,
    leave: 6,
    percentage: 94.6
  };

  const classAttendance = [
    { class: "IG1-A", total: 25, present: 23, absent: 2, percentage: 92 },
    { class: "IG1-B", total: 24, present: 24, absent: 0, percentage: 100 },
    { class: "IG2-A", total: 26, present: 25, absent: 1, percentage: 96 },
    { class: "IG2-B", total: 25, present: 24, absent: 1, percentage: 96 },
    { class: "IG3-A", total: 22, present: 21, absent: 1, percentage: 95 },
    { class: "IG3-B", total: 23, present: 22, absent: 1, percentage: 96 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Attendance Management</h1>
          <p className="text-[#64748B] mt-1">Track student attendance across all branches</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#64748B]">
          <Calendar className="w-4 h-4" />
          <span>Saturday, February 21, 2026</span>
        </div>
      </div>

      {/* Today's Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Total Students</p>
                <h3 className="text-3xl font-bold text-[#0F172A]">{todayAttendance.total}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#3C9EFF]/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-[#3C9EFF]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Present</p>
                <h3 className="text-3xl font-bold text-[#5ED3A1]">{todayAttendance.present}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#5ED3A1]/10 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-[#5ED3A1]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Absent</p>
                <h3 className="text-3xl font-bold text-[#FF6F61]">{todayAttendance.absent}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#FF6F61]/10 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-[#FF6F61]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Attendance %</p>
                <h3 className="text-3xl font-bold text-[#FFC83D]">{todayAttendance.percentage}%</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#FFC83D]/10 flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#FFC83D]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Class-wise Attendance */}
      <Card>
        <CardHeader>
          <CardTitle>Class-wise Attendance Today</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {classAttendance.map((item) => (
              <div key={item.class} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center">
                    <span className="text-white font-bold text-lg">{item.class}</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-[#0F172A] mb-2">Class {item.class}</h4>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-[#5ED3A1]" />
                        <span className="text-[#64748B]">Present: <span className="font-medium text-[#0F172A]">{item.present}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <XCircle className="w-4 h-4 text-[#FF6F61]" />
                        <span className="text-[#64748B]">Absent: <span className="font-medium text-[#0F172A]">{item.absent}</span></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#64748B]">Total: <span className="font-medium text-[#0F172A]">{item.total}</span></span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-[#0F172A]">{item.percentage}%</div>
                    <div className="w-32 bg-gray-200 rounded-full h-2 mt-2">
                      <div
                        className="bg-gradient-to-r from-[#5ED3A1] to-[#4BC292] h-2 rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                  <Button size="sm" variant="outline">View Details</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
