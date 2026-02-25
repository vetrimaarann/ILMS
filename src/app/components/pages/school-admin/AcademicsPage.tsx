import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { BookOpen, Calendar, Upload, FileText } from "lucide-react";

export function AcademicsPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Academic Management</h1>
          <p className="text-[#64748B] mt-1">Manage syllabus, curriculum, and academic content</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <Upload className="w-4 h-4 mr-2" />
          Upload Content
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="w-12 h-12 rounded-xl bg-[#3C9EFF]/10 flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-[#3C9EFF]" />
            </div>
            <h3 className="font-semibold text-[#0F172A] mb-2">Curriculum Planning</h3>
            <p className="text-sm text-[#64748B]">Manage curriculum for all classes</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="w-12 h-12 rounded-xl bg-[#5ED3A1]/10 flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-[#5ED3A1]" />
            </div>
            <h3 className="font-semibold text-[#0F172A] mb-2">Weekly Syllabus</h3>
            <p className="text-sm text-[#64748B]">Plan and track weekly lessons</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <CardContent className="p-6">
            <div className="w-12 h-12 rounded-xl bg-[#FFC83D]/10 flex items-center justify-center mb-4">
              <FileText className="w-6 h-6 text-[#FFC83D]" />
            </div>
            <h3 className="font-semibold text-[#0F172A] mb-2">Assessment Reports</h3>
            <p className="text-sm text-[#64748B]">View student progress reports</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Academic Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-[#64748B]">
            <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No recent academic activities</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
