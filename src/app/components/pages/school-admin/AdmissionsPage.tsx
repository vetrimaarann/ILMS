import { useState } from "react";
import { Search, Plus, Filter, Download, CheckCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Input } from "../../ui/input";

export function AdmissionsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const admissions = [
    {
      id: "ADM001",
      studentName: "Arjun Patel",
      class: "IG3",
      admissionNumber: "SUN2026001",
      parentName: "Amit Patel",
      phone: "+91 98765 43212",
      feePlan: "Quarterly - ₹45,000",
      status: "completed",
      dateOfAdmission: "19 Feb 2026",
      branch: "Munnekolala"
    },
    {
      id: "ADM002",
      studentName: "Ishaan Verma",
      class: "IG2",
      admissionNumber: "SUN2026002",
      parentName: "Deepak Verma",
      phone: "+91 98765 43215",
      feePlan: "Annual - ₹1,60,000",
      status: "completed",
      dateOfAdmission: "18 Feb 2026",
      branch: "HSR Layout"
    },
    {
      id: "ADM003",
      studentName: "Meera Nair",
      class: "IG1",
      admissionNumber: "Pending",
      parentName: "Lakshmi Nair",
      phone: "+91 98765 43216",
      feePlan: "Monthly - ₹15,000",
      status: "pending",
      dateOfAdmission: "17 Feb 2026",
      branch: "Munnekolala"
    },
    {
      id: "ADM004",
      studentName: "Kabir Malhotra",
      class: "IG2",
      admissionNumber: "SUN2026003",
      parentName: "Rohit Malhotra",
      phone: "+91 98765 43217",
      feePlan: "Quarterly - ₹45,000",
      status: "completed",
      dateOfAdmission: "16 Feb 2026",
      branch: "Whitefield"
    },
    {
      id: "ADM005",
      studentName: "Saanvi Kapoor",
      class: "IG1",
      admissionNumber: "Pending",
      parentName: "Anjali Kapoor",
      phone: "+91 98765 43218",
      feePlan: "Annual - ₹1,50,000",
      status: "pending",
      dateOfAdmission: "15 Feb 2026",
      branch: "HSR Layout"
    },
  ];

  const stats = [
    { label: "Total Admissions", value: "456", color: "bg-[#5ED3A1]", icon: CheckCircle },
    { label: "This Month", value: "18", color: "bg-[#3C9EFF]", icon: CheckCircle },
    { label: "Pending", value: "5", color: "bg-[#FFC83D]", icon: Clock },
    { label: "Revenue (Month)", value: "₹12.5L", color: "bg-[#FF6F61]", icon: CheckCircle },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">Pending</Badge>;
      case "completed":
        return <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Admission Management</h1>
          <p className="text-[#64748B] mt-1">Process and track student admissions</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <Plus className="w-4 h-4 mr-2" />
          New Admission
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#64748B] mb-1">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-[#0F172A]">{stat.value}</h3>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}/10`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color.replace('bg-', '')}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by student name or admission number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Admissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Admissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Admission ID</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Student Details</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Admission Number</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Class</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Fee Plan</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Branch</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {admissions.map((admission) => (
                  <tr key={admission.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <span className="text-sm font-medium text-[#0F172A]">{admission.id}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#5ED3A1] to-[#4BC292] flex items-center justify-center text-white font-semibold">
                          {admission.studentName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#0F172A]">{admission.studentName}</p>
                          <p className="text-xs text-[#64748B]">{admission.parentName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm font-mono text-[#0F172A]">{admission.admissionNumber}</span>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">
                        {admission.class}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{admission.feePlan}</td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{admission.branch}</td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{admission.dateOfAdmission}</td>
                    <td className="py-4 px-4">{getStatusBadge(admission.status)}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">View</Button>
                        {admission.status === "pending" && (
                          <Button size="sm" className="bg-[#5ED3A1] hover:bg-[#4BC292] text-white">
                            Complete
                          </Button>
                        )}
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
