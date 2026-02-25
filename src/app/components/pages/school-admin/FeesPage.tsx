import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { DollarSign, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";

export function FeesPage() {
  const feeStats = {
    totalCollection: "12,45,000",
    pending: "2,34,000",
    overdue: "45,000",
    collectionRate: 84
  };

  const recentPayments = [
    { id: "FEE001", studentName: "Arjun Patel", class: "IG3", amount: "45,000", date: "20 Feb 2026", method: "UPI", status: "completed" },
    { id: "FEE002", studentName: "Ishaan Verma", class: "IG2", amount: "15,000", date: "19 Feb 2026", method: "Card", status: "completed" },
    { id: "FEE003", studentName: "Meera Nair", class: "IG1", amount: "15,000", date: "18 Feb 2026", method: "Cash", status: "completed" },
    { id: "FEE004", studentName: "Kabir Malhotra", class: "IG2", amount: "45,000", date: "17 Feb 2026", method: "Bank Transfer", status: "pending" },
  ];

  const overduePayments = [
    { studentName: "Saanvi Kapoor", class: "IG1", amount: "15,000", dueDate: "10 Feb 2026", overdueDays: 11 },
    { studentName: "Aarav Sharma", class: "IG2", amount: "15,000", dueDate: "5 Feb 2026", overdueDays: 16 },
    { studentName: "Diya Gupta", class: "IG3", amount: "15,000", dueDate: "1 Feb 2026", overdueDays: 20 },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Fee Management</h1>
          <p className="text-[#64748B] mt-1">Track fee collection and payments</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <DollarSign className="w-4 h-4 mr-2" />
          Record Payment
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Total Collection (Month)</p>
                <h3 className="text-2xl font-bold text-[#0F172A]">₹{feeStats.totalCollection}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#5ED3A1]/10 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-[#5ED3A1]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Pending Fees</p>
                <h3 className="text-2xl font-bold text-[#FFC83D]">₹{feeStats.pending}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#FFC83D]/10 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-[#FFC83D]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Overdue Amount</p>
                <h3 className="text-2xl font-bold text-[#FF6F61]">₹{feeStats.overdue}</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#FF6F61]/10 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-[#FF6F61]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Collection Rate</p>
                <h3 className="text-2xl font-bold text-[#3C9EFF]">{feeStats.collectionRate}%</h3>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#3C9EFF]/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-[#3C9EFF]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Payments */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Payments</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Receipt No.</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Student</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Class</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Amount</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Payment Method</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map((payment) => (
                  <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 text-sm font-mono text-[#64748B]">{payment.id}</td>
                    <td className="py-4 px-4 text-sm font-medium text-[#0F172A]">{payment.studentName}</td>
                    <td className="py-4 px-4">
                      <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">
                        {payment.class}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-sm font-semibold text-[#0F172A]">₹{payment.amount}</td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{payment.date}</td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{payment.method}</td>
                    <td className="py-4 px-4">
                      {payment.status === "completed" ? (
                        <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Completed
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">Pending</Badge>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <Button size="sm" variant="outline">View Receipt</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Overdue Payments */}
      <Card className="border-[#FF6F61]/20">
        <CardHeader className="bg-[#FF6F61]/5">
          <CardTitle className="flex items-center gap-2 text-[#FF6F61]">
            <AlertCircle className="w-5 h-5" />
            Overdue Payments
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-3">
            {overduePayments.map((payment, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-[#FF6F61]/5 rounded-lg border border-[#FF6F61]/10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#FF6F61]/10 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-[#FF6F61]" />
                  </div>
                  <div>
                    <p className="font-medium text-[#0F172A]">{payment.studentName}</p>
                    <p className="text-sm text-[#64748B]">Class {payment.class} • Due: {payment.dueDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold text-[#FF6F61]">₹{payment.amount}</p>
                    <p className="text-xs text-[#64748B]">{payment.overdueDays} days overdue</p>
                  </div>
                  <Button size="sm" variant="outline" className="border-[#FF6F61] text-[#FF6F61]">
                    Send Reminder
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
