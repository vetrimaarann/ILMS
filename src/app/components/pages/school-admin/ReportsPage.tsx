import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { FileText, Download, TrendingUp, Users, DollarSign, Calendar } from "lucide-react";

export function ReportsPage() {
  const reportCategories = [
    {
      title: "Attendance Reports",
      icon: Calendar,
      color: "bg-[#3C9EFF]",
      reports: [
        "Daily Attendance Summary",
        "Monthly Attendance Report",
        "Class-wise Attendance",
        "Student Attendance History"
      ]
    },
    {
      title: "Fee Reports",
      icon: DollarSign,
      color: "bg-[#5ED3A1]",
      reports: [
        "Fee Collection Summary",
        "Pending Fees Report",
        "Overdue Payments",
        "Payment History"
      ]
    },
    {
      title: "Student Reports",
      icon: Users,
      color: "bg-[#FFC83D]",
      reports: [
        "Enrollment Report",
        "Student Demographics",
        "Class Strength Report",
        "Student Performance"
      ]
    },
    {
      title: "Analytics Reports",
      icon: TrendingUp,
      color: "bg-[#FF6F61]",
      reports: [
        "Enquiry Conversion Rate",
        "Branch Performance",
        "Revenue Analytics",
        "Growth Metrics"
      ]
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Reports & Analytics</h1>
          <p className="text-[#64748B] mt-1">Generate and download comprehensive reports</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <FileText className="w-4 h-4 mr-2" />
          Custom Report
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportCategories.map((category) => (
          <Card key={category.title} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl ${category.color}/10 flex items-center justify-center`}>
                  <category.icon className={`w-6 h-6 text-${category.color.replace('bg-', '')}`} />
                </div>
                <CardTitle className="text-lg">{category.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {category.reports.map((report) => (
                  <div key={report} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <span className="text-sm text-[#0F172A]">{report}</span>
                    <Button size="sm" variant="ghost" className="h-8">
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-[#3C9EFF]/5 rounded-lg">
              <p className="text-sm text-[#64748B] mb-1">Reports Generated</p>
              <p className="text-2xl font-bold text-[#3C9EFF]">142</p>
            </div>
            <div className="p-4 bg-[#5ED3A1]/5 rounded-lg">
              <p className="text-sm text-[#64748B] mb-1">This Month</p>
              <p className="text-2xl font-bold text-[#5ED3A1]">28</p>
            </div>
            <div className="p-4 bg-[#FFC83D]/5 rounded-lg">
              <p className="text-sm text-[#64748B] mb-1">Last Downloaded</p>
              <p className="text-sm font-medium text-[#0F172A] mt-2">Fee Collection Report</p>
            </div>
            <div className="p-4 bg-[#FF6F61]/5 rounded-lg">
              <p className="text-sm text-[#64748B] mb-1">Most Popular</p>
              <p className="text-sm font-medium text-[#0F172A] mt-2">Attendance Summary</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
