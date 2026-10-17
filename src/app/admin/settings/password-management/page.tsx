"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, KeyRound, Shield, CheckCircle2, AlertCircle, Eye, EyeOff } from "lucide-react";

export default function PasswordManagementPage() {
  const [activeTab, setActiveTab] = useState<"ADMIN" | "SETTINGS">("ADMIN");

  // Admin Credentials form
  const [adminCurrentUsername, setAdminCurrentUsername] = useState("");
  const [adminCurrentPassword, setAdminCurrentPassword] = useState("");
  const [adminNewUsername, setAdminNewUsername] = useState("");
  const [adminNewPassword, setAdminNewPassword] = useState("");
  const [adminConfirmPassword, setAdminConfirmPassword] = useState("");
  const [showAdminCurrentPass, setShowAdminCurrentPass] = useState(false);
  const [showAdminNewPass, setShowAdminNewPass] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminSuccess, setAdminSuccess] = useState<string | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);

  // Settings Credentials form
  const [settingsCurrentUsername, setSettingsCurrentUsername] = useState("");
  const [settingsCurrentPassword, setSettingsCurrentPassword] = useState("");
  const [settingsNewUsername, setSettingsNewUsername] = useState("");
  const [settingsNewPassword, setSettingsNewPassword] = useState("");
  const [settingsConfirmPassword, setSettingsConfirmPassword] = useState("");
  const [showSettingsCurrentPass, setShowSettingsCurrentPass] = useState(false);
  const [showSettingsNewPass, setShowSettingsNewPass] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Handle Admin Credentials Submit (Section 9.1: 6-step flow)
  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    setAdminSuccess(null);

    if (adminNewPassword !== adminConfirmPassword) {
      setAdminError("নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।");
      return;
    }

    setAdminLoading(true);
    try {
      const res = await fetch("/api/admin/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "ADMIN",
          currentUsername: adminCurrentUsername.trim(),
          currentPassword: adminCurrentPassword,
          newUsername: adminNewUsername.trim(),
          newPassword: adminNewPassword,
          confirmPassword: adminConfirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update admin credentials");
      }

      setAdminSuccess(data.message || "Admin credentials updated successfully!");
      setAdminCurrentPassword("");
      setAdminNewPassword("");
      setAdminConfirmPassword("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error updating credentials";
      setAdminError(msg);
    } finally {
      setAdminLoading(false);
    }
  };

  // Handle Settings Credentials Submit (Section 9.1: 6-step flow)
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsError(null);
    setSettingsSuccess(null);

    if (settingsNewPassword !== settingsConfirmPassword) {
      setSettingsError("নতুন পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।");
      return;
    }

    setSettingsLoading(true);
    try {
      const res = await fetch("/api/admin/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "SETTINGS",
          currentUsername: settingsCurrentUsername.trim(),
          currentPassword: settingsCurrentPassword,
          newUsername: settingsNewUsername.trim(),
          newPassword: settingsNewPassword,
          confirmPassword: settingsConfirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update settings credentials");
      }

      setSettingsSuccess(data.message || "Settings credentials updated successfully!");
      setSettingsCurrentPassword("");
      setSettingsNewPassword("");
      setSettingsConfirmPassword("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error updating credentials";
      setSettingsError(msg);
    } finally {
      setSettingsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex items-center gap-3 border-b border-[#181818] pb-6">
        <Link
          href="/admin/settings"
          className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
            <Lock className="w-6 h-6 text-emerald-400" />
            ৯.১ Password Management (পাসওয়ার্ড ব্যবস্থাপনা)
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            Admin Login ও Settings Login এর তথ্য সম্পূর্ণ স্বাধীন ও আলাদাভাবে পরিচালনা করুন
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#292929] pb-2 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("ADMIN")}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === "ADMIN"
              ? "bg-white text-black font-bold shadow-md"
              : "text-[#A1A1AA] hover:text-white bg-[#111111]"
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Admin Login Credentials</span>
        </button>

        <button
          onClick={() => setActiveTab("SETTINGS")}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === "SETTINGS"
              ? "bg-white text-black font-bold shadow-md"
              : "text-[#A1A1AA] hover:text-white bg-[#111111]"
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Settings Login Credentials</span>
        </button>
      </div>

      {/* TAB 1: ADMIN CREDENTIALS */}
      {activeTab === "ADMIN" && (
        <form
          onSubmit={handleAdminSubmit}
          className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl"
        >
          <div className="border-b border-[#292929] pb-3 space-y-1">
            <h2 className="text-base font-serif font-bold text-white">
              Admin Login Credentials পরিবর্তন (ধাপ ১ হতে ৬)
            </h2>
            <p className="text-xs text-[#71717A]">
              এটি পরিবর্তন করলে শুধুমাত্র মূল অ্যাডমিন প্যানেলে লগইনের তথ্য পরিবর্তিত হবে। সেটিংস পাসওয়ার্ড অপরিবর্তিত থাকবে।
            </p>
          </div>

          {adminSuccess && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{adminSuccess}</span>
            </div>
          )}

          {adminError && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{adminError}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Step 1 & 2: Current Username & Password */}
            <div className="p-4 bg-[#181818] rounded-xl border border-[#292929] space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                ধাপ ১ ও ২: বর্তমান তথ্য যাচাই করুন
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">বর্তমান Username *</label>
                  <input
                    type="text"
                    placeholder="বর্তমান ইউজারনেম (e.g. Zarqaan)"
                    value={adminCurrentUsername}
                    onChange={(e) => setAdminCurrentUsername(e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">বর্তমান Password *</label>
                  <div className="relative">
                    <input
                      type={showAdminCurrentPass ? "text" : "password"}
                      placeholder="বর্তমান পাসওয়ার্ড (e.g. shopl)"
                      value={adminCurrentPassword}
                      onChange={(e) => setAdminCurrentPassword(e.target.value)}
                      className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 pr-10 text-xs text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminCurrentPass(!showAdminCurrentPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
                    >
                      {showAdminCurrentPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 & 4: New Username, New Password, Confirm Password */}
            <div className="p-4 bg-[#181818] rounded-xl border border-[#292929] space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                ধাপ ৩ ও ৪: নতুন ইউজারনেম ও পাসওয়ার্ড দিন
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">নতুন Username *</label>
                  <input
                    type="text"
                    placeholder="নতুন ইউজারনেম"
                    value={adminNewUsername}
                    onChange={(e) => setAdminNewUsername(e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">নতুন Password *</label>
                  <div className="relative">
                    <input
                      type={showAdminNewPass ? "text" : "password"}
                      placeholder="কমপক্ষে ৪ অক্ষর"
                      value={adminNewPassword}
                      onChange={(e) => setAdminNewPassword(e.target.value)}
                      className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 pr-10 text-xs text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminNewPass(!showAdminNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
                    >
                      {showAdminNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">পাসওয়ার্ড Confirm করুন *</label>
                  <input
                    type={showAdminNewPass ? "text" : "password"}
                    placeholder="আবার লিখুন"
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#181818] flex justify-end">
            <button
              type="submit"
              disabled={adminLoading}
              className="px-6 py-3 bg-white hover:bg-[#E4E4E7] text-black font-bold text-xs sm:text-sm rounded-xl transition disabled:opacity-50 shadow-md"
            >
              {adminLoading ? "সংরক্ষণ হচ্ছে..." : "ধাপ ৫: Save Admin Credentials"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SETTINGS CREDENTIALS */}
      {activeTab === "SETTINGS" && (
        <form
          onSubmit={handleSettingsSubmit}
          className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl"
        >
          <div className="border-b border-[#292929] pb-3 space-y-1">
            <h2 className="text-base font-serif font-bold text-white">
              Settings Login Credentials পরিবর্তন (ধাপ ১ হতে ৬)
            </h2>
            <p className="text-xs text-[#71717A]">
              এটি পরিবর্তন করলে শুধুমাত্র Settings গেটের পাসওয়ার্ড পরিবর্তিত হবে। মূল Admin Login সম্পূর্ণ অপরিবর্তিত থাকবে।
            </p>
          </div>

          {settingsSuccess && (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{settingsSuccess}</span>
            </div>
          )}

          {settingsError && (
            <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{settingsError}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Step 1 & 2 */}
            <div className="p-4 bg-[#181818] rounded-xl border border-[#292929] space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                ধাপ ১ ও ২: বর্তমান Settings তথ্য যাচাই করুন
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">বর্তমান Settings Username *</label>
                  <input
                    type="text"
                    placeholder="বর্তমান ইউজারনেম (e.g. Zarqaan)"
                    value={settingsCurrentUsername}
                    onChange={(e) => setSettingsCurrentUsername(e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">বর্তমান Settings Password *</label>
                  <div className="relative">
                    <input
                      type={showSettingsCurrentPass ? "text" : "password"}
                      placeholder="বর্তমান পাসওয়ার্ড (e.g. shop)"
                      value={settingsCurrentPassword}
                      onChange={(e) => setSettingsCurrentPassword(e.target.value)}
                      className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 pr-10 text-xs text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSettingsCurrentPass(!showSettingsCurrentPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
                    >
                      {showSettingsCurrentPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 3 & 4 */}
            <div className="p-4 bg-[#181818] rounded-xl border border-[#292929] space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                ধাপ ৩ ও ৪: নতুন Settings তথ্য দিন
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">নতুন Username *</label>
                  <input
                    type="text"
                    placeholder="নতুন ইউজারনেম"
                    value={settingsNewUsername}
                    onChange={(e) => setSettingsNewUsername(e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">নতুন Settings Password *</label>
                  <div className="relative">
                    <input
                      type={showSettingsNewPass ? "text" : "password"}
                      placeholder="নতুন পাসওয়ার্ড"
                      value={settingsNewPassword}
                      onChange={(e) => setSettingsNewPassword(e.target.value)}
                      className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 pr-10 text-xs text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowSettingsNewPass(!showSettingsNewPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-white"
                    >
                      {showSettingsNewPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-[#A1A1AA]">Confirm Password *</label>
                  <input
                    type={showSettingsNewPass ? "text" : "password"}
                    placeholder="আবার লিখুন"
                    value={settingsConfirmPassword}
                    onChange={(e) => setSettingsConfirmPassword(e.target.value)}
                    className="w-full bg-[#111111] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#181818] flex justify-end">
            <button
              type="submit"
              disabled={settingsLoading}
              className="px-6 py-3 bg-white hover:bg-[#E4E4E7] text-black font-bold text-xs sm:text-sm rounded-xl transition disabled:opacity-50 shadow-md"
            >
              {settingsLoading ? "সংরক্ষণ হচ্ছে..." : "ধাপ ৫: Save Settings Credentials"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
