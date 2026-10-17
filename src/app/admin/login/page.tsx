"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, Eye, EyeOff, Shield, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username || !password) {
      setError("Username and password are required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      router.push("/admin/activities");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#111111] border border-[#292929] rounded-2xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center mx-auto text-emerald-400">
            <Shield className="w-6 h-6" />
          </div>
          <span className="font-serif tracking-[0.25em] text-2xl font-extrabold text-white block">
            ZARQAAN
          </span>
          <h1 className="text-lg font-bold text-white tracking-wide">
            Admin Management Portal
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            ওয়েবসাইট ব্যবস্থাপনা ও অ্যাডমিন প্যানেল প্রবেশদ্বার
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Admin Username</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Username (e.g. Zarqaan)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none"
                required
              />
              <User className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-10 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none"
                required
              />
              <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-white text-black font-bold text-xs sm:text-sm rounded-xl hover:bg-[#E4E4E7] transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
          >
            <span>{loading ? "যাচাই করা হচ্ছে..." : "Admin Log In"}</span>
          </button>
        </form>

        <div className="text-center text-[11px] text-[#71717A] border-t border-[#181818] pt-4 space-y-1">
          <p>Initial Credentials: Username: <code>Zarqaan</code> | Password: <code>shopl</code></p>
          <p className="text-[10px]">Production-এ ব্যবহারের পূর্বে Settings থেকে পাসওয়ার্ড পরিবর্তন করুন।</p>
        </div>
      </div>
    </div>
  );
}
