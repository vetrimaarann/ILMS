import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Star, Calendar, BookOpen, Trophy, Heart, Smile, Sun } from "lucide-react";

export function StudentDashboard() {
  const studentInfo = {
    name: 'Arjun',
    class: 'IG3-A',
    teacher: 'Ms. Priya'
  };

  const todayActivities = [
    { time: '9:00 AM', icon: Sun, activity: 'Morning Circle', color: 'bg-[#FFC83D]', completed: true },
    { time: '10:00 AM', icon: BookOpen, activity: 'Story Time', color: 'bg-[#3C9EFF]', completed: true },
    { time: '11:00 AM', icon: Star, activity: 'Math Games', color: 'bg-[#5ED3A1]', completed: false },
    { time: '12:00 PM', icon: Heart, activity: 'Lunch & Play', color: 'bg-[#FF6F61]', completed: false },
  ];

  const achievements = [
    { id: 1, title: 'Star of the Week', icon: Trophy, color: 'bg-[#FFC83D]' },
    { id: 2, title: 'Good Helper', icon: Heart, color: 'bg-[#FF6F61]' },
    { id: 3, title: 'Math Whiz', icon: Star, color: 'bg-[#5ED3A1]' },
  ];

  const upcomingEvents = [
    { id: 1, event: 'Annual Day', date: '28 Feb', emoji: '🎭' },
    { id: 2, event: 'Sports Day', date: '15 Mar', emoji: '⚽' },
    { id: 3, event: 'Art Show', date: '20 Mar', emoji: '🎨' },
  ];

  const weekAttendance = [
    { day: 'Mon', status: 'present' },
    { day: 'Tue', status: 'present' },
    { day: 'Wed', status: 'present' },
    { day: 'Thu', status: 'present' },
    { day: 'Fri', status: 'today' },
  ];

  return (
    <div className="p-6 bg-gradient-to-br from-[#FFC83D]/5 via-[#3C9EFF]/5 to-[#5ED3A1]/5 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Section - Fun & Colorful */}
        <Card className="border-4 border-[#FFC83D] bg-gradient-to-r from-[#FFC83D]/10 to-[#FFB020]/10">
          <CardContent className="p-8">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-4xl">{studentInfo.name.charAt(0)}</span>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-[#0F172A] mb-2">
                  Hello, {studentInfo.name}! 👋
                </h1>
                <div className="flex items-center gap-4">
                  <Badge className="bg-[#FFC83D] hover:bg-[#FFC83D] text-lg py-1 px-4">
                    Class {studentInfo.class}
                  </Badge>
                  <p className="text-lg text-[#64748B]">Teacher: {studentInfo.teacher}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Activities */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-[#3C9EFF]/10 to-transparent">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Calendar className="w-6 h-6 text-[#3C9EFF]" />
              What We're Doing Today! 🎉
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {todayActivities.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`p-6 rounded-2xl border-4 ${
                    item.completed ? 'border-[#5ED3A1] bg-[#5ED3A1]/10' : 'border-gray-200 bg-white'
                  } transition-all hover:scale-105`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl ${item.color} flex items-center justify-center shadow-lg`}>
                      <item.icon className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-[#0F172A]">{item.activity}</p>
                      <p className="text-sm text-[#64748B]">{item.time}</p>
                    </div>
                    {item.completed && (
                      <div className="text-4xl">✓</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* My Achievements */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-[#FFC83D]/10 to-transparent">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Trophy className="w-6 h-6 text-[#FFC83D]" />
                My Super Stars! ⭐
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {achievements.map((achievement) => (
                  <div 
                    key={achievement.id} 
                    className="p-4 bg-gradient-to-r from-[#FFC83D]/10 to-transparent border-2 border-[#FFC83D]/30 rounded-xl flex items-center gap-4"
                  >
                    <div className={`w-14 h-14 rounded-xl ${achievement.color} flex items-center justify-center shadow-lg`}>
                      <achievement.icon className="w-7 h-7 text-white" />
                    </div>
                    <p className="text-lg font-bold text-[#0F172A]">{achievement.title}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Week Attendance */}
          <Card>
            <CardHeader className="bg-gradient-to-r from-[#5ED3A1]/10 to-transparent">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Smile className="w-6 h-6 text-[#5ED3A1]" />
                This Week 📅
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex justify-between gap-3">
                {weekAttendance.map((day, idx) => (
                  <div key={idx} className="flex-1 text-center">
                    <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-2 text-2xl ${
                      day.status === 'present' ? 'bg-[#5ED3A1] text-white' :
                      day.status === 'today' ? 'bg-[#FFC83D] text-white animate-pulse' :
                      'bg-gray-100'
                    }`}>
                      {day.status === 'present' && '✓'}
                      {day.status === 'today' && '😊'}
                    </div>
                    <p className="font-semibold text-[#0F172A]">{day.day}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Fun Events */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-[#FF6F61]/10 to-transparent">
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Star className="w-6 h-6 text-[#FF6F61]" />
              Fun Events Coming Soon! 🎊
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {upcomingEvents.map((event) => (
                <div 
                  key={event.id} 
                  className="p-6 bg-gradient-to-br from-white to-gray-50 border-4 border-dashed border-[#FFC83D] rounded-2xl text-center hover:scale-105 transition-transform"
                >
                  <div className="text-6xl mb-3">{event.emoji}</div>
                  <h3 className="text-xl font-bold text-[#0F172A] mb-2">{event.event}</h3>
                  <Badge className="bg-[#3C9EFF] hover:bg-[#3C9EFF] text-lg py-1">
                    {event.date}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
