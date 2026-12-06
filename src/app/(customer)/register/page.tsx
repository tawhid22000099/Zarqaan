"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Phone, User, Eye, EyeOff, UserPlus, AlertCircle } from "lucide-react";

import Image from "next/image";

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!phone.trim()) {
      setError("মোবাইল নম্বর প্রদান করুন");
      return;
    }
    if (password.length < 6) {
      setError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");
      return;
    }
    if (password !== confirmPassword) {
      setError("পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim() || undefined,
          phone: phone.trim(),
          password,
          confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "নিবন্ধন সম্পন্ন করা সম্ভব হয়নি");
      }

      window.dispatchEvent(new Event("cartUpdated"));
      router.push(redirectUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "নিবন্ধনে সমস্যা হয়েছে";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-20">
      <div className="card-3d-lift modal-3d bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-3">
          <Link href="/" className="inline-block select-none group">
            <div className="relative w-16 h-16 mx-auto rounded-2xl overflow-hidden border border-[#292929] bg-black shadow-md flex items-center justify-center mb-2 group-hover:border-white/40 transition">
              <Image
                src="/images/logo.jpg"
                alt="ZARQAAN Logo"
                fill
                className="object-cover"
                priority
              />
            </div>
            <span className="font-serif tracking-[0.25em] text-2xl font-extrabold text-white block">
              ZARQAAN
            </span>
            <p className="text-[10px] tracking-[0.2em] text-[#A1A1AA] uppercase font-sans">
              Your Vision, Our Commitment
            </p>
          </Link>
          <h1 className="text-xl font-bold text-white pt-1">নতুন অ্যাকাউন্ট তৈরি করুন</h1>
          <p className="text-xs text-[#A1A1AA]">
            নিরাপদ অর্ডার এবং সহজ কেনাকাটার জন্য আপনার তথ্য দিন
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">
              পূর্ণ নাম (ঐচ্ছিক)
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="যেমনঃ তানভীর আহমেদ"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none"
              />
              <User className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">
              মোবাইল নম্বর <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type="tel"
                placeholder="01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none font-mono"
                required
              />
              <Phone className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">
              পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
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

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">
              কনফার্ম পাসওয়ার্ড <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none"
                required
              />
              <Lock className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-3d btn-3d-shine w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <UserPlus className="w-4 h-4" />
            <span>{loading ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "নিবন্ধন সম্পূর্ণ করুন"}</span>
          </button>
        </form>

        <div className="text-center text-xs text-[#71717A] pt-2 border-t border-[#181818]">
          <span>ইতিমধ্যে অ্যাকাউন্ট আছে? </span>
          <Link
            href={`/login?redirect=${encodeURIComponent(redirectUrl)}`}
            className="text-white font-semibold hover:underline"
          >
            এখানে লগইন করুন
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CustomerRegisterPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-white">লোড হচ্ছে...</div>}>
      <RegisterContent />
    </Suspense>
  );
}
