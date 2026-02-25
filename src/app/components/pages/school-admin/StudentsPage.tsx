import { useState } from "react";
import { Search, Plus, Filter, Download, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Input } from "../../ui/input";

export function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const students = [
    {
      id: "1",
      name: "Arjun Patel",
      admissionNumber: "SUN2026001",
      class: "IG3",
      age: "5 years",
      parentName: "Amit Patel",
      phone: "+91 98765 43212",
      status: "active",
      attendance: "95%",
      branch: "Munnekolala"
    },
    {
      id: "2",
      name: "Ishaan Verma",
      admissionNumber: "SUN2026002",
      class: "IG2",
      age: "4 years",
      parentName: "Deepak Verma",
      phone: "+91 98765 43215",
      status: "active",
      attendance: "92%",
      branch: "HSR Layout"
    },
    {
      id: "3",
      name: "Meera Nair",
      admissionNumber: "SUN2026003",
      class: "IG1",
      age: "3 years",
      parentName: "Lakshmi Nair",
      phone: "+91 98765 43216",
      status: "active",
      attendance: "88%",
      branch: "Munnekolala"
    },
    {
      id: "4",
      name: "Kabir Malhotra",
      admissionNumber: "SUN2026004",
      class: "IG2",
      age: "4 years",
      parentName: "Rohit Malhotra",
      phone: "+91 98765 43217",
      status: "active",
      attendance: "97%",
      branch: "Whitefield"
    },
    {
      id: "5",
      name: "Saanvi Kapoor",
      admissionNumber: "SUN2025189",
      class: "IG1",
      age: "3 years",
      parentName: "Anjali Kapoor",
      phone: "+91 98765 43218",
      status: "inactive",
      attendance: "45%",
      branch: "HSR Layout"
    },
  ];

  const stats = [
    { label: "Total Students", value: "456", color: "bg-[#3C9EFF]" },
    { label: "Active Students", value: "442", color: "bg-[#5ED3A1]" },
    { label: "IG1 Students", value: "156", color: "bg-[#FFC83D]" },
    { label: "IG2 Students", value: "162", color: "bg-[#FF6F61]" },
  ];

  const getStatusBadge = (status: string) => {
    if (status === "active") {
      return <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">Active</Badge>;
    }
    return <Badge variant="destructive">Inactive</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Student Management</h1>
          <p className="text-[#64748B] mt-1">View and manage all enrolled students</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <Plus className="w-4 h-4 mr-2" />
          Add Student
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
                <div className={`w-2 h-12 rounded-full ${stat.color}`} />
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
                  placeholder="Search by name or admission number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filter by Class
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            All Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Student</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Admission No.</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Class</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Age</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Parent</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Branch</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Attendance</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center text-white font-semibold">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#0F172A]">{student.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm font-mono text-[#64748B]">{student.admissionNumber}</span>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">
                        {student.class}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{student.age}</td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="text-sm text-[#0F172A]">{student.parentName}</p>
                        <p className="text-xs text-[#64748B]">{student.phone}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{student.branch}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-full max-w-[60px] bg-gray-100 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-[#5ED3A1] to-[#4BC292] h-2 rounded-full"
                            style={{ width: student.attendance }}
                          />
                        </div>
                        <span className="text-sm text-[#64748B]">{student.attendance}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">{getStatusBadge(student.status)}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">View</Button>
                        <Button size="sm" variant="outline">Edit</Button>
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
