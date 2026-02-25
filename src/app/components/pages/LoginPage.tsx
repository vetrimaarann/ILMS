import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Lock, Mail, Eye, EyeOff, Phone } from "lucide-react";
import sunkidzLogo from "figma:asset/1d8989bf0f8fbce213db97fdb1c1fed7370bd603.png";
import { useAuth } from "../../contexts/AuthContext";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "../../config/firebase";

const SUNKIDZ_TENANT_ID = Number(import.meta.env.VITE_TENANT_ID || 1);

export function LoginPage() {
  const navigate = useNavigate();
  const { login, requestAccess, loginWithFirebasePhoneToken } = useAuth();

  const [tab, setTab] = useState<"staff" | "parent">("staff");
  const [mode, setMode] = useState<"login" | "request">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [requestRole, setRequestRole] = useState<"staff" | "coordinator">("staff");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Parent OTP state
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  useEffect(() => {
    setError(null);
    setSuccess(null);
  }, [tab, mode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    try {
      setLoading(true);
      if (mode === "request") {
        if (!fullName.trim()) {
          setError("Full name is required.");
          return;
        }
        const res = await requestAccess({
          tenantId: SUNKIDZ_TENANT_ID,
          role: requestRole,
          fullName,
          email,
          password,
        });
        setSuccess(res.message);
      } else {
        await login({
          tenantId: SUNKIDZ_TENANT_ID,
          role: "unknown",
          email,
          password,
        });
        // Navigation is based on backend role (set in session by /me)
        // Simple mapping by URL root:
        // school-admin -> /school-admin, coordinator -> /coordinator, staff -> /staff
        // parent should use OTP tab
        const sessionStr = localStorage.getItem("ilms.session");
        const role = sessionStr ? JSON.parse(sessionStr).role : "";
        if (role === "school-admin") navigate("/school-admin");
        else if (role === "coordinator" || role === "branch-coordinator") navigate("/coordinator");
        else if (role === "staff" || role === "teacher" || role === "bus-staff") navigate("/staff");
        else navigate("/login");
      }
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? err?.message ?? "Authentication failed.";
      setError(typeof msg === "string" ? msg : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const ensureRecaptcha = () => {
    const w: any = window as any;
    if (!w.recaptchaVerifier) {
      w.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", { size: "invisible" });
    }
    return w.recaptchaVerifier as RecaptchaVerifier;
  };

  const handleSendOtp = async () => {
    setError(null);
    setSuccess(null);
    if (!phone.trim()) {
      setError("Phone number is required.");
      return;
    }
    try {
      setLoading(true);
      const verifier = ensureRecaptcha();
      const result = await signInWithPhoneNumber(auth, phone, verifier);
      setConfirmationResult(result);
      setSuccess("OTP sent.");
    } catch (err: any) {
      setError(err?.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setSuccess(null);
    if (!confirmationResult) {
      setError("Please request OTP first.");
      return;
    }
    if (!otp.trim()) {
      setError("OTP is required.");
      return;
    }
    try {
      setLoading(true);
      const cred = await confirmationResult.confirm(otp);
      const firebaseIdToken = await cred.user.getIdToken();
      await loginWithFirebasePhoneToken({ tenantId: SUNKIDZ_TENANT_ID, firebaseIdToken });
      navigate("/parent");
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? err?.message ?? "OTP verification failed.";
      setError(typeof msg === "string" ? msg : "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8FAFC] to-[#E2E8F0] px-6 py-8 overflow-y-auto">
      {/* School Header - Mobile */}
      <div className="text-center mb-6">
        <div className="w-24 h-24 mx-auto mb-4 bg-white rounded-3xl shadow-lg flex items-center justify-center p-4">
          <img src={sunkidzLogo} alt="Sunkidz" className="w-full h-full object-contain" />
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A] mb-1">Sunkidz Preschool</h1>
        <p className="text-sm text-[#64748B]">Sign in to continue</p>
      </div>

      {/* Tabs */}
      <div className="max-w-md mx-auto mb-4">
        <div className="grid grid-cols-2 bg-white rounded-2xl p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab("staff")}
            className={`py-3 text-sm font-semibold rounded-xl ${tab === "staff" ? "bg-[#FFC83D] text-[#0F172A]" : "text-[#64748B]"}`}
          >
            Admin / Staff
          </button>
          <button
            type="button"
            onClick={() => setTab("parent")}
            className={`py-3 text-sm font-semibold rounded-xl ${tab === "parent" ? "bg-[#FFC83D] text-[#0F172A]" : "text-[#64748B]"}`}
          >
            Parent
          </button>
        </div>
      </div>

      {/* Login Form - Mobile */}
      <Card className="max-w-md mx-auto shadow-xl border-0">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl text-center">{tab === "parent" ? "Parent Login" : "Admin / Staff Login"}</CardTitle>
        </CardHeader>
        <CardContent>
          {tab === "staff" ? (
            <>
              <div className="flex bg-gray-100 rounded-xl p-1 mb-4">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg ${mode === "login" ? "bg-white shadow" : "text-[#64748B]"}`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode("request")}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg ${mode === "request" ? "bg-white shadow" : "text-[#64748B]"}`}
                >
                  Request Access
                </button>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {mode === "request" && (
                  <>
                    <div>
                      <label className="text-sm font-medium text-[#0F172A] mb-2 block">Role</label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRequestRole("staff")}
                          className={`py-2 rounded-lg text-sm font-semibold ${requestRole === "staff" ? "bg-[#FFC83D]/20 border border-[#FFC83D]" : "bg-gray-50 border border-gray-200"}`}
                        >
                          Staff
                        </button>
                        <button
                          type="button"
                          onClick={() => setRequestRole("coordinator")}
                          className={`py-2 rounded-lg text-sm font-semibold ${requestRole === "coordinator" ? "bg-[#FFC83D]/20 border border-[#FFC83D]" : "bg-gray-50 border border-gray-200"}`}
                        >
                          Coordinator
                        </button>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="fullName" className="text-sm font-medium text-[#0F172A] mb-2 block">
                        Full name
                      </label>
                      <Input
                        id="fullName"
                        type="text"
                        placeholder="Enter full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="h-12 text-base"
                        required
                      />
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="email" className="text-sm font-medium text-[#0F172A] mb-2 block">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-11 h-12 text-base"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="password" className="text-sm font-medium text-[#0F172A] mb-2 block">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-11 pr-11 h-12 text-base"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A] font-bold h-12 text-base shadow-lg"
                  disabled={loading}
                >
                  {loading ? "Please wait..." : mode === "request" ? "Submit for Approval" : "Sign In"}
                </Button>

                {error && <div className="text-sm text-red-600 text-center">{error}</div>}
                {success && <div className="text-sm text-emerald-700 text-center">{success}</div>}
              </form>
            </>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-[#0F172A] mb-2 block">Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="pl-11 h-12 text-base"
                  />
                </div>
                <p className="text-xs text-[#64748B] mt-2">Use your registered mobile number.</p>
              </div>

              <Button
                type="button"
                onClick={handleSendOtp}
                className="w-full bg-white border border-gray-200 text-[#0F172A] font-bold h-12 text-base shadow-sm hover:bg-gray-50"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Send OTP"}
              </Button>

              <div>
                <label className="text-sm font-medium text-[#0F172A] mb-2 block">OTP</label>
                <Input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter OTP" className="h-12 text-base" />
              </div>

              <Button
                type="button"
                onClick={handleVerifyOtp}
                className="w-full bg-[#FFC83D] hover:bg-[#FFB020] text-[#0F172A] font-bold h-12 text-base shadow-lg"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Verify & Login"}
              </Button>

              {error && <div className="text-sm text-red-600 text-center">{error}</div>}
              {success && <div className="text-sm text-emerald-700 text-center">{success}</div>}

              <div id="recaptcha-container" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-center mt-8">
        <p className="text-xs text-[#94A3B8]">Powered by ILMS • Exora Solutions</p>
      </div>
    </div>
  );
}
