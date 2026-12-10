"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Phone, Eye, EyeOff, LogIn, AlertCircle } from "lucide-react";

import Image from "next/image";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!phone || !password) {
      setError("ফোন নম্বর এবং পাসওয়ার্ড প্রদান করুন");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "লগইন করতে ব্যর্থ হয়েছে");
      }

      // Check if there are guest cart items in sessionStorage to merge
      const guestCheckout = sessionStorage.getItem("zarqaan_cart_checkout");
      if (guestCheckout) {
        try {
          const guestItems = JSON.parse(guestCheckout);
          await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ guestItems }),
          });
        } catch {
          // ignore
        }
      }

      window.dispatchEvent(new Event("cartUpdated"));
      router.push(redirectUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "লগইন করতে সমস্যা হয়েছে";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24">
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
          <h1 className="text-xl font-bold text-white pt-1">কাস্টমার লগইন</h1>
          <p className="text-xs text-[#A1A1AA]">
            আপনার অর্ডার ট্র্যাকিং এবং শপিং ব্যাগ ব্যবস্থাপনার জন্য লগইন করুন
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">
              মোবাইল নম্বর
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

          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="font-medium text-[#A1A1AA]">পাসওয়ার্ড</label>
            </div>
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

          <button
            type="submit"
            disabled={loading}
            className="btn-glass-primary btn-3d-shine w-full py-3 text-white font-semibold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
          >
            <LogIn className="w-4 h-4" />
            <span>{loading ? "যাচাই করা হচ্ছে..." : "লগইন করুন"}</span>
          </button>
        </form>

        <div className="text-center text-xs text-[#71717A] pt-2 border-t border-[#181818]">
          <span>অ্যাকাউন্ট নেই? </span>
          <Link
            href={`/register?redirect=${encodeURIComponent(redirectUrl)}`}
            className="text-emerald-400 font-semibold hover:underline"
          >
            নতুন অ্যাকাউন্ট তৈরি করুন
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-white">লোড হচ্ছে...</div>}>
      <LoginContent />
    </Suspense>
  );
}
