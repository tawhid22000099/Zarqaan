"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Settings,
  Lock,
  FileText,
  History,
  PhoneCall,
  Shield,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Store,
  Save,
  Flame,
  Truck,
} from "lucide-react";

export default function AdminSettingsPage() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Settings Gate login form state (Section 9: Initial Settings Login: Zarqaan / shop)
  const [gateUsername, setGateUsername] = useState("");
  const [gatePassword, setGatePassword] = useState("");
  const [showGatePassword, setShowGatePassword] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const [gateLoading, setGateLoading] = useState(false);

  // Store branding settings state (Section 19.1 & 19.2)
  const [storeName, setStoreName] = useState("ZARQAAN");
  const [brandDesc, setBrandDesc] = useState("");
  const [defaultShipping, setDefaultShipping] = useState("80");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState("3000");
  const [lowStockThreshold, setLowStockThreshold] = useState("5");
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  useEffect(() => {
    // Check if settings session exists
    const checkSettings = async () => {
      try {
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          if (data?.storeSettings) {
            setStoreName(data.storeSettings.storeName || "ZARQAAN");
            setBrandDesc(data.storeSettings.brandDescription || "");
            setDefaultShipping(String(data.storeSettings.defaultShippingCharge || 80));
            setFreeShippingThreshold(String(data.storeSettings.freeShippingThreshold || 3000));
            setLowStockThreshold(String(data.storeSettings.lowStockThreshold || 5));
          }
          // Check server-verified httpOnly settings session
          setIsUnlocked(Boolean(data?.settingsUnlocked));
        }
      } catch {
        // ignore
      } finally {
        setCheckingAuth(false);
      }
    };

    checkSettings();
  }, []);

  const handleGateUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setGateError(null);
    setGateLoading(true);

    try {
      const res = await fetch("/api/auth/settings/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: gateUsername.trim(),
          password: gatePassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Settings authentication failed");
      }

      setIsUnlocked(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid settings credentials";
      setGateError(msg);
    } finally {
      setGateLoading(false);
    }
  };

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSettingsSuccess(false);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName,
          brandDescription: brandDesc,
          defaultShippingCharge: parseFloat(defaultShipping),
          freeShippingThreshold: parseFloat(freeShippingThreshold),
          lowStockThreshold: parseInt(lowStockThreshold, 10),
        }),
      });

      if (res.ok) {
        setSettingsSuccess(true);
        setTimeout(() => setSettingsSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingSettings(false);
    }
  };

  if (checkingAuth) {
    return <div className="py-20 text-center text-[#A1A1AA]">লোড হচ্ছে...</div>;
  }

  // ---------------- SETTINGS GATE (Section 9) ----------------
  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto py-12 sm:py-20">
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-[#181818] border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
              <KeyRound className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-serif font-bold text-white">
              Settings Authentication Gate
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Settings বিভাগে প্রবেশের জন্য নির্ধারিত Settings Credentials যাচাই করুন
            </p>
          </div>

          {gateError && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{gateError}</span>
            </div>
          )}

          <form onSubmit={handleGateUnlock} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Settings Username</label>
              <input
                type="text"
                placeholder="Username (e.g. Zarqaan)"
                value={gateUsername}
                onChange={(e) => setGateUsername(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-2.5 text-xs text-white focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">Settings Password</label>
              <div className="relative">
                <input
                  type={showGatePassword ? "text" : "password"}
                  placeholder="Password"
                  value={gatePassword}
                  onChange={(e) => setGatePassword(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-2.5 pr-10 text-xs text-white focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowGatePassword(!showGatePassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
                >
                  {showGatePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={gateLoading}
              className="w-full py-3 bg-white text-black font-bold text-xs sm:text-sm rounded-xl hover:bg-[#E4E4E7] transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              <span>{gateLoading ? "যাচাই হচ্ছে..." : "Unlock Settings (প্রবেশ করুন)"}</span>
            </button>
          </form>

          <div className="text-[11px] text-center text-[#71717A] pt-2 border-t border-[#181818] space-y-1">
            <p>Initial Settings Login: Username: <code>Zarqaan</code> | Password: <code>shop</code></p>
            <p className="text-[10px]">অ্যাডমিন পাসওয়ার্ড থেকে সেটিংস পাসওয়ার্ড সম্পূর্ণ পৃথক।</p>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- UNLOCKED SETTINGS HUB (Section 9) ----------------
  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div className="border-b border-[#181818] pb-6">
        <span className="text-xs text-emerald-400 font-semibold uppercase tracking-widest">
          কনফিগারেশন ও নিরাপত্তা
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-1 flex items-center gap-2">
          <Settings className="w-6 h-6 text-emerald-400" />
          Settings (সেটিংস ও নিরাপত্তা হাব)
        </h1>
        <p className="text-xs text-[#71717A] mt-0.5">
          পাসওয়ার্ড ব্যবস্থাপনা, PDF জেনারেটর, অডিট হিস্ট্রি এবং হেল্প সেন্টার কনফিগারেশন
        </p>
      </div>

      {/* The Main Settings Sub-options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* 1. Password Management */}
        <Link
          href="/admin/settings/password-management"
          className="bg-[#111111] border border-[#292929] hover:border-emerald-500/60 p-5 rounded-2xl transition space-y-3 group shadow-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center text-emerald-400 group-hover:bg-emerald-950 transition">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-white group-hover:text-emerald-400 transition font-serif">
            ১. Password Management
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Admin Login ও Settings Login এর তথ্য সম্পূর্ণ আলাদাভাবে ধাপে ধাপে পরিবর্তন করুন।
          </p>
        </Link>

        {/* 2. PDF Generator */}
        <Link
          href="/admin/settings/pdf-generator"
          className="bg-[#111111] border border-[#292929] hover:border-emerald-500/60 p-5 rounded-2xl transition space-y-3 group shadow-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center text-emerald-400 group-hover:bg-emerald-950 transition">
            <FileText className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-white group-hover:text-emerald-400 transition font-serif">
            ২. PDF Generator
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            রানিং অ্যাক্টিভিটি রিপোর্ট ও যেকোনো মাসের A4 সাইজের প্রিন্ট ও PDF ডাউনলোড।
          </p>
        </Link>

        {/* 3. History & Delete Report */}
        <Link
          href="/admin/settings/history"
          className="bg-[#111111] border border-[#292929] hover:border-emerald-500/60 p-5 rounded-2xl transition space-y-3 group shadow-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center text-emerald-400 group-hover:bg-emerald-950 transition">
            <History className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-white group-hover:text-emerald-400 transition font-serif">
            ৩. History & Delete Report
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            সকল অডিট লগ, রিপোর্ট আর্কাইভ, নির্দিষ্ট মাসের ডাটা ডিলিট ও সিকিউরিটি প্রম্পট।
          </p>
        </Link>

        {/* 4. Help Centre Settings */}
        <Link
          href="/admin/settings/help-centre"
          className="bg-[#111111] border border-[#292929] hover:border-emerald-500/60 p-5 rounded-2xl transition space-y-3 group shadow-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center text-emerald-400 group-hover:bg-emerald-950 transition">
            <PhoneCall className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-white group-hover:text-emerald-400 transition font-serif">
            ৪. Help Centre Settings
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            কাস্টমার সাপোর্টের WhatsApp নম্বর এবং সাপোর্ট নির্দেশনা নির্ধারণ করুন।
          </p>
        </Link>

        {/* 5. Homepage & 3D Logo Customization */}
        <Link
          href="/admin/settings/homepage"
          className="bg-[#111111] border border-[#292929] hover:border-blue-500/60 p-5 rounded-2xl transition space-y-3 group shadow-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center text-blue-400 group-hover:bg-blue-950 transition">
            <Store className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-white group-hover:text-blue-400 transition font-serif">
            ৫. Homepage &amp; 3D Logo
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            হোমপেজের ব্যানার, হেডলাইন, সেকশন ভিজিবিলিটি এবং 3D লোগো নিয়ন্ত্রণ করুন।
          </p>
        </Link>

        {/* 6. Reset Website (Factory Reset) */}
        <Link
          href="/admin/settings/reset-website"
          className="bg-[#111111] border border-red-900/40 hover:border-red-500 p-5 rounded-2xl transition space-y-3 group shadow-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-red-950/40 border border-red-800 flex items-center justify-center text-red-400 group-hover:bg-red-900/60 transition">
            <Flame className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-white group-hover:text-red-400 transition font-serif">
            ৬. Reset Website
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            ওয়েবসাইটের সমস্ত প্রোডাক্ট, অর্ডার ও কাস্টমার ডাটা সম্পূর্ণ মুছে ফ্যাক্টরি রিসেট করুন।
          </p>
        </Link>

        {/* 7. Delivery & Trust System */}
        <Link
          href="/admin/settings/delivery"
          className="bg-[#111111] border border-[#292929] hover:border-emerald-500/60 p-5 rounded-2xl transition space-y-3 group shadow-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#292929] flex items-center justify-center text-emerald-400 group-hover:bg-emerald-950 transition">
            <Truck className="w-5 h-5" />
          </div>
          <h2 className="text-sm font-bold text-white group-hover:text-emerald-400 transition font-serif">
            ৭. Delivery &amp; Trust System
          </h2>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            কাস্টম ডেলিভারি চার্জ, প্রোডাক্ট ট্রাস্ট ব্যাজ (৩-৪টি), ফ্রি ডেলিভারি ও টপ নোটিস বার।
          </p>
        </Link>
      </div>

      {/* Store Branding & Operational Configuration (Section 19.1 & 19.2) */}
      <form
        onSubmit={handleSaveStoreSettings}
        className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl"
      >
        <div className="border-b border-[#292929] pb-4 flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-base font-serif font-bold text-white flex items-center gap-2">
              <Store className="w-4 h-4 text-emerald-400" />
              Store Branding & Shipping Rules (ব্র্যান্ড ও শিপিং সেটিংস)
            </h2>
            <p className="text-xs text-[#71717A]">
              ওয়েবসাইটের নাম, শিপিং চার্জ এবং লো স্টক অ্যালার্ট লিমিট নির্ধারণ
            </p>
          </div>

          {settingsSuccess && (
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> সংরক্ষিত হয়েছে!
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="text-[#A1A1AA] font-medium">Store Name</label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500 font-serif font-bold"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A1A1AA] font-medium">ডিফল্ট শিপিং চার্জ (৳ BDT)</label>
            <input
              type="number"
              value={defaultShipping}
              onChange={(e) => setDefaultShipping(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A1A1AA] font-medium">ফ্রি শিপিং থ্রেশহোল্ড (৳ BDT)</label>
            <input
              type="number"
              value={freeShippingThreshold}
              onChange={(e) => setFreeShippingThreshold(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[#A1A1AA] font-medium">লো স্টক অ্যালার্ট থ্রেশহোল্ড (Low Stock Limit)</label>
            <input
              type="number"
              value={lowStockThreshold}
              onChange={(e) => setLowStockThreshold(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-[#A1A1AA] font-medium">Brand Description (সংক্ষিপ্ত ব্র্যান্ড বর্ণনা)</label>
            <textarea
              rows={2}
              value={brandDesc}
              onChange={(e) => setBrandDesc(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-[#181818]">
          <button
            type="submit"
            disabled={savingSettings}
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-md disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{savingSettings ? "সংরক্ষণ হচ্ছে..." : "সেটিংস সংরক্ষণ করুন"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
