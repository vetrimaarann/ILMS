import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { BookOpen, CheckCircle, Clock } from "lucide-react";

export function StudentHomeworkPage() {
  const homework = [
    { id: 1, subject: 'Math', task: 'Count to 50', dueDate: '22 Feb', status: 'pending', emoji: '🔢' },
    { id: 2, subject: 'English', task: 'Practice writing letter A-E', dueDate: '23 Feb', status: 'pending', emoji: '✏️' },
    { id: 3, subject: 'Art', task: 'Draw your favorite animal', dueDate: '20 Feb', status: 'completed', emoji: '🎨' },
    { id: 4, subject: 'Science', task: 'Learn names of 5 fruits', dueDate: '19 Feb', status: 'completed', emoji: '🍎' },
  ];

  return (
    <div className="p-6 bg-gradient-to-br from-[#FFC83D]/5 via-[#3C9EFF]/5 to-[#5ED3A1]/5 min-h-screen space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0F172A]">My Homework 📚</h1>
        <p className="text-[#64748B] mt-1 text-lg">Let's complete our tasks!</p>
      </div>

      {/* Pending Homework */}
      <Card className="border-4 border-[#FFC83D]">
        <CardHeader className="bg-gradient-to-r from-[#FFC83D]/10 to-transparent">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Clock className="w-6 h-6 text-[#FFC83D]" />
            To Do! 🎯
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {homework.filter(h => h.status === 'pending').map((item) => (
              <div key={item.id} className="p-6 bg-white border-4 border-dashed border-[#FFC83D] rounded-2xl hover:scale-105 transition-transform">
                <div className="flex items-center gap-4">
                  <div className="text-6xl">{item.emoji}</div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-[#0F172A] mb-1">{item.subject}</h3>
                    <p className="text-lg text-[#64748B] mb-3">{item.task}</p>
                    <Badge className="bg-[#FFC83D] hover:bg-[#FFC83D] text-lg py-1 px-4">
                      Due: {item.dueDate}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Completed Homework */}
      <Card className="border-4 border-[#5ED3A1]">
        <CardHeader className="bg-gradient-to-r from-[#5ED3A1]/10 to-transparent">
          <CardTitle className="text-2xl flex items-center gap-2">
            <CheckCircle className="w-6 h-6 text-[#5ED3A1]" />
            Completed! 🌟
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            {homework.filter(h => h.status === 'completed').map((item) => (
              <div key={item.id} className="p-6 bg-[#5ED3A1]/10 border-2 border-[#5ED3A1] rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="text-6xl">{item.emoji}</div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-[#0F172A] mb-1">{item.subject}</h3>
                    <p className="text-lg text-[#64748B]">{item.task}</p>
                  </div>
                  <div className="text-6xl">✓</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
