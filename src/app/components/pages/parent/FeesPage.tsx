import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { DollarSign, Download, CreditCard, CheckCircle } from "lucide-react";

export function ParentFeesPage() {
  const currentFee = {
    plan: 'Quarterly',
    amount: 45000,
    nextDueDate: '1 May 2026',
    status: 'paid',
    paidDate: '28 Jan 2026'
  };

  const paymentHistory = [
    { id: 'FEE001', date: '28 Jan 2026', amount: 45000, term: 'Q4 2025-26', method: 'UPI', status: 'paid' },
    { id: 'FEE002', date: '28 Oct 2025', amount: 45000, term: 'Q3 2025-26', method: 'Bank Transfer', status: 'paid' },
    { id: 'FEE003', date: '28 Jul 2025', amount: 45000, term: 'Q2 2025-26', method: 'Card', status: 'paid' },
    { id: 'FEE004', date: '28 Apr 2025', amount: 45000, term: 'Q1 2025-26', method: 'UPI', status: 'paid' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Fee Management</h1>
        <p className="text-[#64748B] mt-1">View and manage your child's fee payments</p>
      </div>

      {/* Current Fee Status */}
      <Card className="border-2 border-[#5ED3A1]/30">
        <CardHeader className="bg-gradient-to-r from-[#5ED3A1]/10 to-transparent">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-[#5ED3A1]" />
            Current Fee Status
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-[#64748B] mb-2">Fee Plan</p>
              <p className="text-xl font-bold text-[#0F172A] mb-4">{currentFee.plan}</p>
              
              <p className="text-sm text-[#64748B] mb-2">Amount</p>
              <p className="text-3xl font-bold text-[#FFC83D] mb-4">₹{currentFee.amount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-[#64748B] mb-2">Last Payment</p>
              <p className="text-lg font-semibold text-[#0F172A] mb-4">{currentFee.paidDate}</p>
              
              <p className="text-sm text-[#64748B] mb-2">Next Due Date</p>
              <p className="text-lg font-semibold text-[#0F172A] mb-4">{currentFee.nextDueDate}</p>
              
              <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1] text-lg py-2 px-4">
                ✓ All Fees Paid
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Receipt No.</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Term</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Amount</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Payment Method</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.map((payment) => (
                  <tr key={payment.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 font-mono text-sm text-[#64748B]">{payment.id}</td>
                    <td className="py-4 px-4 text-sm text-[#0F172A]">{payment.date}</td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{payment.term}</td>
                    <td className="py-4 px-4 font-semibold text-[#0F172A]">₹{payment.amount.toLocaleString()}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#64748B]" />
                        <span className="text-sm text-[#64748B]">{payment.method}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">Paid</Badge>
                    </td>
                    <td className="py-4 px-4">
                      <Button size="sm" variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Receipt
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Payment Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Total Paid (This Year)</p>
                <h3 className="text-2xl font-bold text-[#0F172A]">₹1,80,000</h3>
              </div>
              <DollarSign className="w-8 h-8 text-[#5ED3A1]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Pending Amount</p>
                <h3 className="text-2xl font-bold text-[#FFC83D]">₹0</h3>
              </div>
              <CheckCircle className="w-8 h-8 text-[#FFC83D]" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">On-Time Payments</p>
                <h3 className="text-2xl font-bold text-[#5ED3A1]">100%</h3>
              </div>
              <CheckCircle className="w-8 h-8 text-[#5ED3A1]" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
