import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import { Building2, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { apiClient } from "../../../services/api";

export function BranchesPage() {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    apiClient
      .get<{ items: any[] }>("/branches")
      .then((res) => {
        if (!mounted) return;
        setBranches(res.items ?? []);
      })
      .catch((e) => {
        if (!mounted) return;
        const msg = e?.response?.data?.detail ?? e?.message ?? "Failed to load branches.";
        setError(typeof msg === "string" ? msg : "Failed to load branches.");
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Branch Management</h1>
          <p className="text-[#64748B] mt-1">Manage all Sunkidz branches</p>
        </div>
        <Button className="bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A]">
          <Building2 className="w-4 h-4 mr-2" />
          Add New Branch
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Branches</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && <div className="text-sm text-[#64748B]">Loading...</div>}
          {error && <div className="text-sm text-red-600">{error}</div>}
          {!loading && !error && branches.length === 0 && (
            <div className="text-sm text-[#64748B]">No branches found.</div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {branches.map((branch) => (
              <Card key={String(branch.id)} className="hover:shadow-lg transition-shadow">
                <CardHeader className="bg-gradient-to-r from-[#FFC83D]/10 to-transparent">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg mb-1">{branch.name}</CardTitle>
                        <div className="flex items-start gap-2 text-sm text-[#64748B]">
                          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                          <span>{branch.address ?? "-"}</span>
                        </div>
                      </div>
                    </div>
                    <Badge className="bg-[#5ED3A1] hover:bg-[#5ED3A1]">Active</Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1">View Details</Button>
                    <Button variant="outline" className="flex-1">Edit Branch</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

    </div>
  );
}
