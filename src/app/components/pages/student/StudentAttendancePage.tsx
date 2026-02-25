import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Calendar, Smile } from "lucide-react";

export function StudentAttendancePage() {
  const weekAttendance = [
    { day: 'Monday', date: '17 Feb', emoji: '😊', status: 'present' },
    { day: 'Tuesday', date: '18 Feb', emoji: '😊', status: 'present' },
    { day: 'Wednesday', date: '19 Feb', emoji: '😊', status: 'present' },
    { day: 'Thursday', date: '20 Feb', emoji: '😊', status: 'present' },
    { day: 'Friday', date: '21 Feb', emoji: '😊', status: 'today' },
  ];

  const monthStats = {
    present: 19,
    total: 20,
    percentage: 95
  };

  return (
    <div className="p-6 bg-gradient-to-br from-[#FFC83D]/5 via-[#3C9EFF]/5 to-[#5ED3A1]/5 min-h-screen space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0F172A]">My Attendance 📅</h1>
        <p className="text-[#64748B] mt-1 text-lg">See when I came to school!</p>
      </div>

      {/* This Month */}
      <Card className="border-4 border-[#5ED3A1]">
        <CardHeader className="bg-gradient-to-r from-[#5ED3A1]/10 to-transparent">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Smile className="w-6 h-6 text-[#5ED3A1]" />
            This Month 🌟
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-[#5ED3A1] to-[#4BC292] mb-4">
              <span className="text-5xl font-bold text-white">{monthStats.percentage}%</span>
            </div>
            <p className="text-xl text-[#64748B]">I came {monthStats.present} out of {monthStats.total} days!</p>
            <Badge className="bg-[#FFC83D] hover:bg-[#FFC83D] text-xl py-2 px-6 mt-4">
              Super Star! ⭐
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* This Week */}
      <Card className="border-4 border-[#3C9EFF]">
        <CardHeader className="bg-gradient-to-r from-[#3C9EFF]/10 to-transparent">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Calendar className="w-6 h-6 text-[#3C9EFF]" />
            This Week 📆
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-5 gap-3">
            {weekAttendance.map((day, idx) => (
              <div key={idx} className="text-center">
                <div className={`w-full aspect-square rounded-2xl flex flex-col items-center justify-center mb-2 ${
                  day.status === 'present' ? 'bg-[#5ED3A1] text-white' :
                  day.status === 'today' ? 'bg-[#FFC83D] text-white animate-pulse border-4 border-[#FFB020]' :
                  'bg-gray-100'
                }`}>
                  <div className="text-4xl mb-2">{day.emoji}</div>
                  <div className="text-2xl">✓</div>
                </div>
                <p className="font-bold text-[#0F172A]">{day.day}</p>
                <p className="text-sm text-[#64748B]">{day.date}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rewards */}
      <Card className="border-4 border-[#FFC83D] bg-gradient-to-r from-[#FFC83D]/10 to-[#FFB020]/10">
        <CardContent className="p-8 text-center">
          <div className="text-8xl mb-4">🏆</div>
          <h3 className="text-3xl font-bold text-[#0F172A] mb-2">Perfect Attendance Star!</h3>
          <p className="text-xl text-[#64748B]">Keep coming to school every day! 🎉</p>
        </CardContent>
      </Card>
    </div>
  );
}
