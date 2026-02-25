import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { UserCog, Plus, Search, Mail } from "lucide-react";
import { Input } from "../../ui/input";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../../services/api";

export function StaffPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    apiClient
      .get<{ items: any[] }>("/staff")
      .then((res) => {
        if (!mounted) return;
        setItems(res.items ?? []);
      })
      .catch((e) => {
        if (!mounted) return;
        const msg = e?.response?.data?.detail ?? e?.message ?? "Failed to load staff.";
        setError(typeof msg === "string" ? msg : "Failed to load staff.");
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return items;
    return items.filter((m) => {
      const id = String(m.id ?? "");
      const name = String(m.full_name ?? "");
      const email = String(m.email ?? "");
      return (
        id.toLowerCase().includes(q) ||
        name.toLowerCase().includes(q) ||
        email.toLowerCase().includes(q)
      );
    });
  }, [items, searchTerm]);

  const stats = [
    { label: "Total Staff", value: String(items.length), color: "bg-[#3C9EFF]" },
    { label: "Active", value: String(items.filter((i) => i.is_active).length), color: "bg-[#5ED3A1]" },
    { label: "Inactive", value: String(items.filter((i) => !i.is_active).length), color: "bg-[#FFC83D]" },
    { label: "Pending Approval", value: String(items.filter((i) => i.status === "PENDING_APPROVAL").length), color: "bg-[#FF6F61]" },
  ];

  const getStatusBadge = (row: any) => {
    if (!row.is_active) {
      return <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">Inactive</Badge>;
    }
    if (row.status === "PENDING_APPROVAL") {
      return <Badge variant="outline" className="bg-[#FFC83D]/10 text-[#FFC83D] border-[#FFC83D]/20">Pending</Badge>;
    }
    return <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">Active</Badge>;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Staff Management</h1>
          <p className="text-[#64748B] mt-1">Manage teaching and non-teaching staff</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <Plus className="w-4 h-4 mr-2" />
          Add Staff Member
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

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search staff by name or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Staff Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCog className="w-5 h-5" />
            All Staff Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div className="text-sm text-[#64748B]">Loading...</div>}
          {error && <div className="text-sm text-red-600">{error}</div>}
          {!loading && !error && filtered.length === 0 && (
            <div className="text-sm text-[#64748B]">No staff found.</div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">ID</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Role</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Contact</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Branch</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-[#64748B]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((member) => (
                  <tr key={String(member.id)} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-4 text-sm font-mono text-[#64748B]">{member.id}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3C9EFF] to-[#2D7DD2] flex items-center justify-center text-white font-semibold">
                          {String(member.full_name ?? "?").charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-[#0F172A]">{member.full_name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{member.role_name}</td>
                    <td className="py-4 px-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-[#64748B]">
                          <Mail className="w-3 h-3" />
                          {member.email}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-[#64748B]">{member.branch_name ?? "-"}</td>
                    <td className="py-4 px-4">{getStatusBadge(member)}</td>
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
