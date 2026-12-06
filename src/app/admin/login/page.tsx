"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, Eye, EyeOff, Shield, AlertCircle } from "lucide-react";

import Image from "next/image";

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

      const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
      const nextUrl = search?.get("from") || "/admin/activities";
      window.location.href = nextUrl;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-white text-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full glass-panel border border-slate-200/90 rounded-3xl p-8 space-y-6 shadow-xl">
        <div className="text-center space-y-3">
          <div className="relative w-16 h-16 mx-auto rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-md flex items-center justify-center">
            <Image
              src="/images/logo.jpg"
              alt="ZARQAAN Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div>
            <span className="font-serif tracking-[0.25em] text-2xl font-extrabold text-slate-900 block text-3d-title">
              ZARQAAN
            </span>
            <p className="text-[10px] tracking-[0.2em] text-slate-500 uppercase font-sans">
              Your Vision, Our Commitment
            </p>
          </div>
          <h1 className="text-base font-bold text-slate-900 tracking-wide pt-1">
            Admin Management Portal
          </h1>
          <p className="text-xs text-slate-500">
            ওয়েবসাইট ব্যবস্থাপনা ও অ্যাডমিন প্যানেল প্রবেশদ্বার
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Admin Username</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Username (e.g. Zarqaan)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full glass-panel border border-slate-200/90 focus:border-blue-500 rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none shadow-inner"
                required
              />
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full glass-panel border border-slate-200/90 focus:border-blue-500 rounded-xl py-2.5 pl-10 pr-10 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none shadow-inner"
                required
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-glass-primary btn-3d-shine w-full py-3.5 text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 disabled:opacity-50"
          >
            <span>{loading ? "যাচাই করা হচ্ছে..." : "Admin Log In"}</span>
          </button>
        </form>

        <div className="text-center text-[11px] text-slate-500 border-t border-slate-200/80 pt-4 space-y-1">
          <p>Initial Credentials: Username: <code>Zarqaan</code> | Password: <code>shopl</code></p>
          <p className="text-[10px]">Production-এ ব্যবহারের পূর্বে Settings থেকে পাসওয়ার্ড পরিবর্তন করুন।</p>
        </div>
      </div>
    </div>
  );
}
