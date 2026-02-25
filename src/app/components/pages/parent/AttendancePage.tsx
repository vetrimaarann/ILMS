import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Calendar, TrendingUp, CheckCircle, XCircle } from "lucide-react";

export function ParentAttendancePage() {
  const monthlyData = {
    month: 'February 2026',
    totalDays: 20,
    present: 19,
    absent: 1,
    percentage: 95
  };

  const weekData = [
    { day: 'Monday', date: '17 Feb', status: 'present', time: '8:45 AM' },
    { day: 'Tuesday', date: '18 Feb', status: 'present', time: '8:50 AM' },
    { day: 'Wednesday', date: '19 Feb', status: 'present', time: '8:42 AM' },
    { day: 'Thursday', date: '20 Feb', status: 'present', time: '8:48 AM' },
    { day: 'Friday', date: '21 Feb', status: 'present', time: '8:55 AM' },
  ];

  const monthlyHistory = [
    { month: 'January 2026', present: 20, absent: 1, total: 21, percentage: 95 },
    { month: 'December 2025', present: 18, absent: 0, total: 18, percentage: 100 },
    { month: 'November 2025', present: 19, absent: 2, total: 21, percentage: 90 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Attendance Tracking</h1>
        <p className="text-[#64748B] mt-1">View your child's attendance records</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">This Month</p>
                <h3 className="text-3xl font-bold text-[#5ED3A1]">{monthlyData.percentage}%</h3>
              </div>
              <TrendingUp className="w-8 h-8 text-[#5ED3A1]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Total Days</p>
                <h3 className="text-3xl font-bold text-[#0F172A]">{monthlyData.totalDays}</h3>
              </div>
              <Calendar className="w-8 h-8 text-[#3C9EFF]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Present</p>
                <h3 className="text-3xl font-bold text-[#5ED3A1]">{monthlyData.present}</h3>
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
                <h3 className="text-3xl font-bold text-[#FF6F61]">{monthlyData.absent}</h3>
              </div>
              <XCircle className="w-8 h-8 text-[#FF6F61]" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* This Week */}
      <Card>
        <CardHeader>
          <CardTitle>This Week's Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weekData.map((day, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#5ED3A1] to-[#4BC292] flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-[#0F172A]">{day.day}</p>
                    <p className="text-sm text-[#64748B]">{day.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge className="bg-[#5ED3A1] mb-1">Present</Badge>
                  <p className="text-xs text-[#64748B]">Arrived: {day.time}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Monthly History */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Month</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Present</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Absent</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Total Days</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {monthlyHistory.map((record, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 font-medium text-[#0F172A]">{record.month}</td>
                    <td className="py-4 px-4 text-[#5ED3A1] font-semibold">{record.present}</td>
                    <td className="py-4 px-4 text-[#FF6F61] font-semibold">{record.absent}</td>
                    <td className="py-4 px-4 text-[#64748B]">{record.total}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-100 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-[#5ED3A1] to-[#4BC292] h-2 rounded-full"
                            style={{ width: `${record.percentage}%` }}
                          />
                        </div>
                        <span className="font-semibold text-[#0F172A]">{record.percentage}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
