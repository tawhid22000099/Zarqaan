"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  Lock,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Flame,
  Eye,
  EyeOff,
  ShoppingBag,
  Package,
  Users,
  Layers,
  History,
  Store,
  ExternalLink,
} from "lucide-react";

export default function ResetWebsitePage() {
  // Step 1: Access Gate
  const [isSectionUnlocked, setIsSectionUnlocked] = useState(false);
  const [firstPassword, setFirstPassword] = useState("");
  const [showFirstPassword, setShowFirstPassword] = useState(false);
  const [firstPasswordError, setFirstPasswordError] = useState<string | null>(null);

  // Modal Workflow States
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStage, setModalStage] = useState<
    "PASSWORD_2" | "CONFIRM_1" | "CONFIRM_2" | "RESETTING" | "SUCCESS"
  >("PASSWORD_2");

  // Step 2: Second Password
  const [secondPassword, setSecondPassword] = useState("");
  const [showSecondPassword, setShowSecondPassword] = useState(false);
  const [secondPasswordError, setSecondPasswordError] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Verify 1st Password to enter/unlock section (ZARQAAN PASS - Strictly Case-Sensitive)
  const handleUnlockSection = (e: React.FormEvent) => {
    e.preventDefault();
    setFirstPasswordError(null);

    // Exact case matching required: must be uppercase ZARQAAN PASS
    if (firstPassword.trim() === "ZARQAAN PASS") {
      setIsSectionUnlocked(true);
      setFirstPasswordError(null);
    } else {
      setFirstPasswordError("ভুল পাসওয়ার্ড! পাসওয়ার্ডটি কেস-সেন্সিটিভ (হুবহু বড় হাতের অক্ষরে ZARQAAN PASS দিন)।");
    }
  };

  // Start Reset Workflow
  const handleStartReset = () => {
    setModalStage("PASSWORD_2");
    setSecondPassword("");
    setSecondPasswordError(null);
    setErrorMessage(null);
    setModalOpen(true);
  };

  // 2. Verify 2nd Password (ZARQAAN PASSWD - Strictly Case-Sensitive)
  const handleVerifySecondPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setSecondPasswordError(null);

    // Exact case matching required: must be uppercase ZARQAAN PASSWD
    if (secondPassword.trim() === "ZARQAAN PASSWD") {
      setModalStage("CONFIRM_1");
    } else {
      setSecondPasswordError("ভুল রিসেট পাসওয়ার্ড! পাসওয়ার্ডটি কেস-সেন্সিটিভ (হুবহু বড় হাতের অক্ষরে ZARQAAN PASSWD দিন)।");
    }
  };

  // 3. Confirm 1 -> Confirm 2
  const handleProceedToFinalConfirm = () => {
    setModalStage("CONFIRM_2");
  };

  // 4. Confirm 2 -> Trigger Backend Reset
  const handleExecuteFactoryReset = async () => {
    setModalStage("RESETTING");
    setErrorMessage(null);

    try {
      const res = await fetch("/api/admin/reset-website", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstPassword: firstPassword.trim(),
          secondPassword: secondPassword.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "রিসেট করতে ব্যর্থ হয়েছে");
      }

      setModalStage("SUCCESS");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error executing reset";
      setErrorMessage(msg);
      setModalStage("CONFIRM_2");
    }
  };

  const handleCloseModal = () => {
    if (modalStage === "RESETTING") return;
    setModalOpen(false);
    setModalStage("PASSWORD_2");
    setSecondPassword("");
    setSecondPasswordError(null);
  };

  // ---------------- VIEW 1: LOCKED GATE (FIRST PASSWORD: ZARQAAN PASS) ----------------
  if (!isSectionUnlocked) {
    return (
      <div className="max-w-md mx-auto py-12 sm:py-20 px-4">
        <div className="card-3d-lift modal-3d bg-[#111111] border border-red-900/40 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-red-950/40 border border-red-800/60 text-red-400 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-7 h-7" />
            </div>
            <span className="text-[11px] text-red-400 font-bold uppercase tracking-widest block">
              উচ্চ নিরাপত্তা স্তর (Security Gate)
            </span>
            <h1 className="text-xl font-serif font-bold text-white">
              ওয়েবসাইট রিসেট প্যানেল
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              এই বিভাগে প্রবেশ করতে নির্ধারিত প্রথম সিকিউরিটি পাসওয়ার্ডটি প্রদান করুন
            </p>
          </div>

          {firstPasswordError && (
            <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{firstPasswordError}</span>
            </div>
          )}

          <form onSubmit={handleUnlockSection} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">প্রবেশের পাসওয়ার্ড</label>
              <div className="relative">
                <input
                  type={showFirstPassword ? "text" : "password"}
                  placeholder="পাসওয়ার্ড দিন (ZARQAAN PASS)"
                  value={firstPassword}
                  onChange={(e) => setFirstPassword(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 pr-10 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500 font-mono"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowFirstPassword(!showFirstPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
                >
                  {showFirstPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-3d btn-3d-shine w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-red-600/30"
            >
              <KeyRound className="w-4 h-4" />
              <span>প্রবেশ করুন (Unlock Section)</span>
            </button>
          </form>

          <div className="pt-2 border-t border-[#181818] text-center">
            <Link
              href="/admin/settings"
              className="text-xs text-[#71717A] hover:text-white inline-flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Settings এ ফিরে যান</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- VIEW 2: UNLOCKED DASHBOARD (RESET WEBSITE BUTTON) ----------------
  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/settings"
            className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest bg-red-950/60 border border-red-900/60 px-2 py-0.5 rounded">
                ডেঞ্জার জোন (Danger Zone)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-1 flex items-center gap-2">
              <Flame className="w-6 h-6 text-red-500" />
              ৫. Reset Website (ওয়েবসাইট সম্পূর্ণ ক্লিন ও রিসেট)
            </h1>
            <p className="text-xs text-[#71717A] mt-0.5">
              ওয়েবসাইটের সমস্ত প্রোডাক্ট, ক্যাটাগরি, অর্ডার, কাস্টমার ও পূর্বের হিস্ট্রি সম্পূর্ণ পরিষ্কার করার নিরাপদ ব্যবস্থা
            </p>
          </div>
        </div>
      </div>

      {/* Warning Card */}
      <div className="bg-[#111111] border border-red-900/50 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-950/60 border border-red-800 text-red-400 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white">
              সতর্কবার্তা: সম্পূর্ণ ফ্যাক্টরি রিসেট (Factory Reset)
            </h2>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              এই অপশনটির মাধ্যমে আপনার ওয়েবসাইটের সকল পূর্ববর্তী টেস্ট ডাটা, প্রোডাক্ট, অর্ডার এবং হিস্ট্রি সম্পূর্ণভাবে মুছে ফেলা হবে। রিসেট সম্পন্ন হলে ওয়েবসাইটটি একটি একদম নতুন স্টোর হিসেবে প্রস্তুত হবে।
            </p>
          </div>
        </div>

        {/* Detailed Wipe Breakdown Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
          <div className="p-3.5 bg-[#181818] border border-[#292929] rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-950/40 text-red-400 flex items-center justify-center flex-shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">সকল প্রোডাক্ট ও ভ্যারিয়েন্ট</span>
              <span className="text-[10px] text-[#71717A]">সমস্ত ছবি, স্টক ও পণ্যের তথ্য মুছে যাবে</span>
            </div>
          </div>

          <div className="p-3.5 bg-[#181818] border border-[#292929] rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-950/40 text-red-400 flex items-center justify-center flex-shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">সকল গ্রুপ ও ক্যাটাগরি</span>
              <span className="text-[10px] text-[#71717A]">পূর্বে তৈরি করা সব প্রোডাক্ট গ্রুপ ডিলিট হবে</span>
            </div>
          </div>

          <div className="p-3.5 bg-[#181818] border border-[#292929] rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-950/40 text-red-400 flex items-center justify-center flex-shrink-0">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">সকল অর্ডার ও বিক্রয় ডাটা</span>
              <span className="text-[10px] text-[#71717A]">টেস্ট অর্ডার, ডেলিভারি ও রাজস্ব হিস্ট্রি রিসেট</span>
            </div>
          </div>

          <div className="p-3.5 bg-[#181818] border border-[#292929] rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-950/40 text-red-400 flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">সকল কাস্টমার অ্যাকাউন্ট</span>
              <span className="text-[10px] text-[#71717A]">নিবন্ধিত সকল কাস্টমার ডাটা মুছে যাবে</span>
            </div>
          </div>

          <div className="p-3.5 bg-[#181818] border border-[#292929] rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-950/40 text-red-400 flex items-center justify-center flex-shrink-0">
              <History className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">হিস্ট্রি ও অ্যাক্টিভিটি রিপোর্ট</span>
              <span className="text-[10px] text-[#71717A]">পূর্বে সংরক্ষিত ক্লিনআপ ও অডিট ডাটা ফ্রেশ হবে</span>
            </div>
          </div>

          <div className="p-3.5 bg-[#181818] border border-[#292929] rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-950/40 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">অ্যাডমিন লগইন সুরক্ষিত</span>
              <span className="text-[10px] text-emerald-400">আপনার অ্যাডমিন একাউন্ট অপরিবর্তিত থাকবে</span>
            </div>
          </div>
        </div>

        {/* Action Trigger Button */}
        <div className="pt-4 border-t border-[#181818] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-[#A1A1AA]">
            ক্লিক করার পর আপনাকে পুনরায় পাসওয়ার্ড দিতে হবে এবং দুইবার কনফার্ম করতে হবে।
          </div>

          <button
            onClick={handleStartReset}
            className="btn-3d btn-3d-shine w-full sm:w-auto px-8 py-3.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-xl shadow-red-900/40"
          >
            <Trash2 className="w-4 h-4" />
            <span>রিসেট ওয়েবসাইট (Reset Website)</span>
          </button>
        </div>
      </div>

      {/* ---------------- MULTI-STEP CONFIRMATION MODAL ---------------- */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="modal-3d bg-[#111111] border border-red-900/60 rounded-2xl max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl relative">
            {/* SUB-STEP 1: SECOND PASSWORD */}
            {modalStage === "PASSWORD_2" && (
              <div className="space-y-5">
                <div className="flex items-center gap-3 text-red-400 border-b border-[#292929] pb-3">
                  <Lock className="w-5 h-5 flex-shrink-0" />
                  <div>
                    <h3 className="text-base font-bold text-white">রিসেট অথেনটিকেশন (Reset Authorization)</h3>
                    <p className="text-[11px] text-[#A1A1AA]">রিসেট প্রক্রিয়া শুরু করতে ২য় পাসওয়ার্ডটি দিন</p>
                  </div>
                </div>

                {secondPasswordError && (
                  <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>{secondPasswordError}</span>
                  </div>
                )}

                <form onSubmit={handleVerifySecondPassword} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#A1A1AA]">রিসেট পাসওয়ার্ড</label>
                    <div className="relative">
                      <input
                        type={showSecondPassword ? "text" : "password"}
                        placeholder="পাসওয়ার্ড দিন (ZARQAAN PASSWD)"
                        value={secondPassword}
                        onChange={(e) => setSecondPassword(e.target.value)}
                        className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 pr-10 text-xs sm:text-sm text-white focus:outline-none focus:border-red-500 font-mono"
                        autoFocus
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowSecondPassword(!showSecondPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
                      >
                        {showSecondPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl transition"
                    >
                      বাতিল
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-lg"
                    >
                      <span>পরবর্তী ধাপ</span>
                      <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* SUB-STEP 2: CONFIRMATION 1 */}
            {modalStage === "CONFIRM_1" && (
              <div className="space-y-5">
                <div className="flex items-center gap-3 text-amber-400 border-b border-[#292929] pb-3">
                  <AlertTriangle className="w-6 h-6 flex-shrink-0" />
                  <div>
                    <h3 className="text-base font-bold text-white">১ম কনফার্মেশন (Confirmation 1/2)</h3>
                    <p className="text-[11px] text-amber-400 font-semibold">ধাপ ১: ডাটা ক্লিনিং সম্মতি</p>
                  </div>
                </div>

                <div className="p-4 bg-amber-950/20 border border-amber-900/40 rounded-xl space-y-2 text-xs text-amber-200">
                  <p className="font-bold text-white text-sm">
                    আপনি কি ব্রাউজারে বা ওয়েবসাইটের সকল ডাটা ক্লিন / মুছে ফেলতে চান?
                  </p>
                  <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                    এই প্রক্রিয়ায় ওয়েবসাইটের সকল প্রোডাক্ট, ক্যাটাগরি, অর্ডার এবং কাস্টমার হিস্ট্রি মুছে দেওয়ার জন্য প্রস্তুত করা হবে।
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl transition"
                  >
                    না, বাতিল
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToFinalConfirm}
                    className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-lg"
                  >
                    <span>হ্যাঁ, এগিয়ে যান</span>
                    <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* SUB-STEP 3: CONFIRMATION 2 (FINAL) */}
            {modalStage === "CONFIRM_2" && (
              <div className="space-y-5">
                <div className="flex items-center gap-3 text-red-500 border-b border-[#292929] pb-3">
                  <Flame className="w-6 h-6 flex-shrink-0 animate-pulse" />
                  <div>
                    <h3 className="text-base font-bold text-white">চূড়ান্ত সতর্কতা (Final Confirmation 2/2)</h3>
                    <p className="text-[11px] text-red-400 font-semibold">ধাপ ২: আবারও কনফার্ম হন</p>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="p-4 bg-red-950/40 border border-red-800 rounded-xl space-y-2.5 text-xs text-red-200">
                  <p className="font-bold text-white text-sm">
                    আপনি কি আবারও নিশ্চিত করছেন? (Are you absolutely sure?)
                  </p>
                  <p className="text-[11px] leading-relaxed text-red-300">
                    এই কাজটি সম্পন্ন হলে ওয়েবসাইটের সমস্ত প্রোডাক্ট, অর্ডার, কাস্টমার, ক্যাটাগরি এবং রিপোর্ট <strong>এ-টু-জেড সম্পূর্ণ ক্লিন</strong> হয়ে যাবে। কোনো ডাটা আর কখনো ফিরিয়ে আনা সম্ভব হবে না।
                  </p>
                  <div className="p-2 bg-black/60 rounded-lg text-[10px] text-zinc-400 font-mono">
                    ACTION: PERMANENT_FACTORY_RESET_ALL_DATA
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl transition"
                  >
                    না, ফিরে যান
                  </button>
                  <button
                    type="button"
                    onClick={handleExecuteFactoryReset}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-2xl shadow-red-900/50"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>হ্যাঁ, সম্পূর্ণ রিসেট করুন</span>
                  </button>
                </div>
              </div>
            )}

            {/* SUB-STEP 4: RESETTING LOADER */}
            {modalStage === "RESETTING" && (
              <div className="py-12 text-center space-y-4">
                <div className="w-10 h-10 border-3 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">ওয়েবসাইট সম্পূর্ণ ক্লিন করা হচ্ছে...</h3>
                  <p className="text-xs text-[#A1A1AA]">সমস্ত প্রোডাক্ট, অর্ডার ও কাস্টমার ডাটা মুছে ফেলা হচ্ছে। অনুগ্রহ করে অপেক্ষা করুন...</p>
                </div>
              </div>
            )}

            {/* SUB-STEP 5: SUCCESS STATE */}
            {modalStage === "SUCCESS" && (
              <div className="space-y-5 text-center py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-950/60 border border-emerald-600 text-emerald-400 flex items-center justify-center mx-auto shadow-xl">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xl font-serif font-bold text-white">
                    ওয়েবসাইট সম্পূর্ণ ক্লিন ও রিসেট সফল হয়েছে!
                  </h3>
                  <p className="text-xs text-[#A1A1AA] max-w-sm mx-auto leading-relaxed">
                    সকল প্রোডাক্ট, অর্ডার, কাস্টমার এবং পূর্বের হিস্ট্রি সম্পূর্ণ ক্লিয়ার হয়ে গেছে। ওয়েবসাইটটি এখন সম্পূর্ণ নতুন ও ফ্রেশ স্টোর হিসেবে তৈরি।
                  </p>
                </div>

                <div className="p-3 bg-[#181818] border border-[#292929] rounded-xl text-xs text-emerald-400 font-medium">
                  ✓ সমস্ত ডাটা মুছে ফ্রেশ ক্যাটালগ শুরু হয়েছে
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Link
                    href="/"
                    target="_blank"
                    className="py-2.5 bg-white text-black font-bold text-xs rounded-xl hover:bg-zinc-200 transition flex items-center justify-center gap-1.5 shadow"
                  >
                    <span>লাইভ স্টোর দেখুন</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/admin/activities"
                    className="py-2.5 bg-[#181818] hover:bg-[#252525] border border-[#292929] text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <span>ড্যাশবোর্ডে যান</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
