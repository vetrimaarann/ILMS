import { useState } from "react";
import { Search, Plus, Filter, Download, Phone, Mail, Calendar, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Input } from "../../ui/input";

export function EnquiriesPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const enquiries = [
    {
      id: "ENQ001",
      studentName: "Aarav Kumar",
      parentName: "Rajesh Kumar",
      phone: "+91 98765 43210",
      email: "rajesh.kumar@email.com",
      dob: "15/03/2022",
      age: "3 years 11 months",
      eligibleClass: "IG2",
      status: "pending",
      source: "Website",
      date: "21 Feb 2026",
      branch: "Munnekolala"
    },
    {
      id: "ENQ002",
      studentName: "Diya Sharma",
      parentName: "Priya Sharma",
      phone: "+91 98765 43211",
      email: "priya.sharma@email.com",
      dob: "22/08/2022",
      age: "3 years 6 months",
      eligibleClass: "IG1",
      status: "pending",
      source: "Walk-in",
      date: "20 Feb 2026",
      branch: "HSR Layout"
    },
    {
      id: "ENQ003",
      studentName: "Arjun Patel",
      parentName: "Amit Patel",
      phone: "+91 98765 43212",
      email: "amit.patel@email.com",
      dob: "10/01/2021",
      age: "5 years 1 month",
      eligibleClass: "IG3",
      status: "converted",
      source: "Referral",
      date: "19 Feb 2026",
      branch: "Munnekolala"
    },
    {
      id: "ENQ004",
      studentName: "Ananya Singh",
      parentName: "Neha Singh",
      phone: "+91 98765 43213",
      email: "neha.singh@email.com",
      dob: "05/06/2023",
      age: "2 years 8 months",
      eligibleClass: "IG1",
      status: "pending",
      source: "Google Ads",
      date: "18 Feb 2026",
      branch: "Whitefield"
    },
    {
      id: "ENQ005",
      studentName: "Vihaan Reddy",
      parentName: "Karthik Reddy",
      phone: "+91 98765 43214",
      email: "karthik.reddy@email.com",
      dob: "12/11/2021",
      age: "4 years 3 months",
      eligibleClass: "IG2",
      status: "rejected",
      source: "Facebook",
      date: "17 Feb 2026",
      branch: "HSR Layout"
    },
  ];

  const stats = [
    { label: "Total Enquiries", value: "124", color: "bg-[#3C9EFF]" },
    { label: "Pending", value: "89", color: "bg-[#FFC83D]" },
    { label: "Converted", value: "28", color: "bg-[#5ED3A1]" },
    { label: "Rejected", value: "7", color: "bg-[#FF6F61]" },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">Pending</Badge>;
      case "converted":
        return <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">Converted</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Enquiry Management</h1>
          <p className="text-[#64748B] mt-1">Track and manage all student enquiries</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <Plus className="w-4 h-4 mr-2" />
          New Enquiry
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
                  placeholder="Search by name, phone, email..."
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

      {/* Enquiries Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Enquiries</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Enquiry ID</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Student Details</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Parent Contact</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Age & Class</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Branch</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Source</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enquiry) => (
                  <tr key={enquiry.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <span className="text-sm font-medium text-[#0F172A]">{enquiry.id}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center text-white font-semibold">
                          {enquiry.studentName.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#0F172A]">{enquiry.studentName}</p>
                          <p className="text-xs text-[#64748B]">{enquiry.parentName}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-[#64748B]">
                          <Phone className="w-3 h-3" />
                          {enquiry.phone}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-[#64748B]">
                          <Mail className="w-3 h-3" />
                          {enquiry.email}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div>
                        <p className="text-sm font-medium text-[#0F172A]">{enquiry.age}</p>
                        <Badge variant="outline" className="mt-1 bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">
                          {enquiry.eligibleClass}
                        </Badge>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{enquiry.branch}</td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{enquiry.source}</td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{enquiry.date}</td>
                    <td className="py-4 px-4">{getStatusBadge(enquiry.status)}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">View</Button>
                        {enquiry.status === "pending" && (
                          <Button size="sm" className="bg-[#5ED3A1] hover:bg-[#4BC292] text-white">
                            Convert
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
