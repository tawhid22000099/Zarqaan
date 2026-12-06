"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDhakaDate } from "@/lib/format";
import {
  History,
  ArrowLeft,
  Trash2,
  AlertTriangle,
  Archive,
  CheckCircle2,
  Lock,
  Calendar,
  FileText,
  RefreshCw,
} from "lucide-react";

interface AuditLogItem {
  id: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: string | null;
  performedBy: string;
  createdAt: string;
}

interface CleanupItem {
  id: string;
  reportingPeriod: string;
  recordsAffected: number;
  actionType: string;
  reason?: string | null;
  performedBy: string;
  createdAt: string;
}

export default function HistoryAndDeleteReportPage() {
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [cleanupHistory, setCleanupHistory] = useState<CleanupItem[]>([]);
  const [requireSettingsPrompt, setRequireSettingsPrompt] = useState(true);
  const [requireAdminPrompt, setRequireAdminPrompt] = useState(false);
  const [loading, setLoading] = useState(true);

  // Archive modal state
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archivePeriod, setArchivePeriod] = useState("2026-Q1");
  const [archiveReason, setArchiveReason] = useState("");
  const [archiving, setArchiving] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Monthly delete state
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [deleteMode, setDeleteMode] = useState<"ORDERS" | "ARCHIVES">("ORDERS");
  const [deleteReason, setDeleteReason] = useState("");
  const [deletingMonthly, setDeletingMonthly] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/history");
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.auditLogs || []);
        setCleanupHistory(data.cleanupHistory || []);
        if (data.securityToggles) {
          setRequireAdminPrompt(data.securityToggles.requireAdminPrompt);
          setRequireSettingsPrompt(data.securityToggles.requireSettingsPrompt);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleToggleSecurity = async (type: "ADMIN" | "SETTINGS") => {
    const newAdminVal = type === "ADMIN" ? !requireAdminPrompt : requireAdminPrompt;
    const newSettingsVal = type === "SETTINGS" ? !requireSettingsPrompt : requireSettingsPrompt;

    try {
      const res = await fetch("/api/admin/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType: "UPDATE_SECURITY_PROMPT",
          requireAdminPrompt: newAdminVal,
          requireSettingsPrompt: newSettingsVal,
        }),
      });

      if (res.ok) {
        setRequireAdminPrompt(newAdminVal);
        setRequireSettingsPrompt(newSettingsVal);
        setActionSuccess("সিকিউরিটি প্রম্পট সেটিংস সফলভাবে আপডেট হয়েছে।");
        setTimeout(() => setActionSuccess(null), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Archive Report
  const handleArchiveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setArchiving(true);

    try {
      const res = await fetch("/api/admin/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType: "ARCHIVE_REPORT",
          reportingPeriod: archivePeriod,
          reason: archiveReason.trim() || "Maintenance audit archive",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Archive failed");

      setActionSuccess(data.message || "রিপোর্ট সফলভাবে আর্কাইভ করা হয়েছে।");
      setShowArchiveModal(false);
      setArchiveReason("");
      loadHistory();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error executing archive";
      alert(msg);
    } finally {
      setArchiving(false);
    }
  };

  // Delete individual cleanup history record
  const handleDeleteCleanupItem = async (id: string, period: string) => {
    if (!confirm(`আপনি কি নিশ্চিত যে '${period}' এর এই ক্লিনআপ রেকর্ডটি স্থায়ীভাবে মুছে ফেলতে চান?`)) {
      return;
    }
    try {
      const res = await fetch("/api/admin/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType: "DELETE_CLEANUP_ITEM", id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "মুছে ফেলা যায়নি");
      setActionSuccess(data.message || "ক্লিনআপ রেকর্ড সফলভাবে মুছে ফেলা হয়েছে।");
      loadHistory();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error deleting record");
    }
  };

  // Delete monthly records (Orders or Archives)
  const handleDeleteMonthly = async (e: React.FormEvent) => {
    e.preventDefault();
    const monthNames = [
      "জানুয়ারি (০১)",
      "ফেব্রুয়ারি (০২)",
      "মার্চ (০৩)",
      "এপ্রিল (০৪)",
      "মে (০৫)",
      "জুন (০৬)",
      "জুলাই (০৭)",
      "আগস্ট (০৮)",
      "সেপ্টেম্বর (০৯)",
      "অক্টোবর (১০)",
      "নভেম্বর (১১)",
      "ডিসেম্বর (১২)",
    ];
    const monthLabel = `${monthNames[selectedMonth - 1]}, ${selectedYear}`;

    const promptText =
      deleteMode === "ORDERS"
        ? `⚠️ চূড়ান্ত সতর্কতা:\n\nআপনি কি নিশ্চিত যে ${monthLabel} মাসের সকল অর্ডার, পণ্য বিক্রি ও লাভ সংক্রান্ত হিসাব স্থায়ীভাবে মুছে ফেলতে চান?\n\nএর ফলে টেস্ট অর্ডারের সকল হিসাব রিসেট হয়ে যাবে এবং ড্যাশবোর্ড সম্পূর্ণ ক্লিন হয়ে যাবে। এই কাজ আর আনডু করা যাবে না!`
        : `আপনি কি ${monthLabel} মাসের সংরক্ষিত রিপোর্ট ক্লিনআপ হিস্ট্রি মুছে ফেলতে চান?`;

    if (!confirm(promptText)) return;

    setDeletingMonthly(true);
    try {
      const res = await fetch("/api/admin/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType: deleteMode === "ORDERS" ? "DELETE_MONTHLY_ORDERS" : "DELETE_MONTHLY_HISTORY",
          month: selectedMonth,
          year: selectedYear,
          reason: deleteReason.trim() || "User requested monthly cleanup",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "ডিলিট করতে সমস্যা হয়েছে");

      setActionSuccess(data.message || `${monthLabel} এর রেকর্ড সফলভাবে ডিলিট করা হয়েছে।`);
      setDeleteReason("");
      loadHistory();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error deleting monthly data");
    } finally {
      setDeletingMonthly(false);
    }
  };

  // Clear Audit Logs
  const handleClearAuditLogs = async () => {
    if (!confirm("আপনি কি নিশ্চিত যে পূর্ববর্তী সকল অডিট লগ স্থায়ীভাবে পরিষ্কার করতে চান?")) return;
    try {
      const res = await fetch("/api/admin/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType: "CLEAR_AUDIT_LOGS" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "লগ মোছা যায়নি");
      setActionSuccess("সকল অডিট লগ সফলভাবে পরিষ্কার করা হয়েছে।");
      loadHistory();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error clearing logs");
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/settings"
            className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
              <History className="w-6 h-6 text-emerald-400" />
              ৯.৩ History & Delete Report (হিস্ট্রি ও রেকর্ড ম্যানেজমেন্ট)
            </h1>
            <p className="text-xs text-[#71717A] mt-0.5">
              নির্দিষ্ট মাসের রেকর্ড ও অর্ডার ডিলিট, ক্লিনআপ হিস্ট্রি এবং প্রশাসনিক অডিট লগ নিয়ন্ত্রণ
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <Link
            href="/admin/settings/pdf-generator"
            className="px-3.5 py-2 bg-[#111111] hover:bg-[#181818] border border-[#292929] text-xs font-semibold text-[#A1A1AA] hover:text-white rounded-xl transition flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>PDF জেনারেটর</span>
          </Link>

          <button
            onClick={() => setShowArchiveModal(true)}
            className="px-4 py-2 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-bold text-white rounded-xl transition flex items-center gap-2"
          >
            <Archive className="w-4 h-4 text-emerald-400" />
            <span>রিপোর্ট আর্কাইভ</span>
          </button>

          <button
            onClick={loadHistory}
            className="p-2 bg-[#111111] hover:bg-[#181818] border border-[#292929] text-[#A1A1AA] hover:text-white rounded-xl transition"
            title="রিফ্রেশ করুন"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* SECTION: DELETE MONTHLY RECORDS & ORDERS */}
      <div className="bg-[#111111] border border-red-900/40 rounded-2xl p-6 space-y-5 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#292929] pb-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-400" />
              নির্দিষ্ট মাসের রেকর্ড বা রিপোর্ট ডিলিট করুন (Delete Monthly Records)
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              টেস্ট অর্ডার বা ভুল হিসাব রিসেট করার জন্য যেকোনো নির্দিষ্ট মাসের অর্ডার ও বিক্রয় ডাটা স্থায়ীভাবে ডিলিট করতে পারবেন
            </p>
          </div>
          <span className="text-[11px] font-bold text-red-400 bg-red-950/60 border border-red-900/60 px-3 py-1 rounded-full self-start sm:self-auto">
            নিরাপদ রিসেট সিস্টেম
          </span>
        </div>

        <form onSubmit={handleDeleteMonthly} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Year Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">বছর নির্বাচন করুন (Year)</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-400 font-mono"
              >
                {[2024, 2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {y} সাল
                  </option>
                ))}
              </select>
            </div>

            {/* Month Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">মাস নির্বাচন করুন (Month)</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-400"
              >
                <option value={1}>০১ - জানুয়ারি (January)</option>
                <option value={2}>০২ - ফেব্রুয়ারি (February)</option>
                <option value={3}>০৩ - মার্চ (March)</option>
                <option value={4}>০৪ - এপ্রিল (April)</option>
                <option value={5}>০৫ - মে (May)</option>
                <option value={6}>০৬ - জুন (June)</option>
                <option value={7}>০৭ - জুলাই (July)</option>
                <option value={8}>০৮ - আগস্ট (August)</option>
                <option value={9}>০৯ - সেপ্টেম্বর (September)</option>
                <option value={10}>১০ - অক্টোবর (October)</option>
                <option value={11}>১১ - নভেম্বর (November)</option>
                <option value={12}>১২ - ডিসেম্বর (December)</option>
              </select>
            </div>

            {/* Deletion Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">কী ডিলিট করতে চান?</label>
              <select
                value={deleteMode}
                onChange={(e) => setDeleteMode(e.target.value as "ORDERS" | "ARCHIVES")}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-400"
              >
                <option value="ORDERS">এই মাসের সকল অর্ডার ও বিক্রয় ডাটা (Wipe Orders)</option>
                <option value="ARCHIVES">এই মাসের রিপোর্ট ক্লিনআপ ও আর্কাইভ লগ (Wipe Logs)</option>
              </select>
            </div>
          </div>

          {/* Reason Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#A1A1AA]">ডিলিট করার কারণ (ঐচ্ছিক)</label>
            <input
              type="text"
              placeholder="যেমনঃ টেস্ট অর্ডারের হিসাব মুছে ফ্রেশ অ্যাকাউন্ট তৈরি..."
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-400"
            />
          </div>

          <div className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl text-[11px] text-red-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>
              <strong>সতর্কতা:</strong> আপনি যদি &quot;অর্ডার ও বিক্রয় ডাটা&quot; নির্বাচন করেন, তবে নির্বাচিত মাসের সকল টেস্ট অর্ডার ও তাদের পণ্য ডিলিট হয়ে যাবে। এর ফলে ড্যাশবোর্ডের বিক্রয় ও লাভ হিসাব স্বয়ংক্রিয়ভাবে আপডেট হয়ে যাবে।
            </span>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={deletingMonthly}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-lg disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              <span>{deletingMonthly ? "ডিলিট হচ্ছে..." : "নির্বাচিত মাসের ডাটা স্থায়ীভাবে ডিলিট করুন"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Report Cleanup History with Individual Row Delete */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between border-b border-[#292929] pb-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              রিপোর্ট ক্লিনআপ ইতিহাস (Cleanup & Archive History)
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              পূর্বে আর্কাইভ করা বা সংরক্ষিত রিপোর্ট লগ (প্রয়োজনে ডিলিট করতে ট্র্যাশ আইকন চাপুন)
            </p>
          </div>
          <span className="text-xs text-[#71717A] font-mono">{cleanupHistory.length} টি রেকর্ড</span>
        </div>

        {cleanupHistory.length > 0 ? (
          <div className="space-y-2 text-xs">
            {cleanupHistory.map((c) => (
              <div
                key={c.id}
                className="p-3 bg-[#181818] hover:bg-[#202020] rounded-xl border border-[#292929] flex items-center justify-between transition group"
              >
                <div>
                  <span className="font-bold text-white block">পিরিয়ড: {c.reportingPeriod}</span>
                  <span className="text-[11px] text-[#A1A1AA]">{c.reason || "রুটিন মেইনটেন্যান্স"}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right text-[11px] text-[#71717A]">
                    <span>By {c.performedBy}</span>
                    <p>{formatDhakaDate(c.createdAt)}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteCleanupItem(c.id, c.reportingPeriod)}
                    className="p-2 text-[#71717A] hover:text-red-400 hover:bg-red-950/40 rounded-lg transition"
                    title="এই ক্লিনআপ রেকর্ডটি মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#71717A] py-6 text-center">কোনো ক্লিনআপ হিস্ট্রি রেকর্ড পাওয়া যায়নি।</p>
        )}
      </div>

      {/* Security Password Prompts Toggle (Section 9.3) */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="border-b border-[#292929] pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            Admin ও Settings Password Prompt সেটিংস
          </h2>
          <p className="text-xs text-[#71717A] mt-0.5">
            প্রয়োজন অনুযায়ী অ্যাডমিন বা সেটিংস প্যানেলে প্রবেশের অতিরিক্ত পাসওয়ার্ড যাচাই নিয়ন্ত্রণ করুন
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {/* Admin Prompt */}
          <div className="p-4 bg-[#181818] rounded-xl border border-[#292929] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-white block">অ্যাডমিন প্রবেশে অতিরিক্ত প্রম্পট</span>
              <span className="text-[11px] text-[#71717A]">
                {requireAdminPrompt ? "সক্রিয় (Active)" : "নিষ্ক্রিয় (Disabled)"}
              </span>
            </div>
            <button
              onClick={() => handleToggleSecurity("ADMIN")}
              className={`px-3 py-1.5 rounded-full font-bold text-xs transition ${
                requireAdminPrompt ? "bg-emerald-500 text-black" : "bg-[#292929] text-[#71717A]"
              }`}
            >
              {requireAdminPrompt ? "ON" : "OFF"}
            </button>
          </div>

          {/* Settings Gate Prompt */}
          <div className="p-4 bg-[#181818] rounded-xl border border-[#292929] flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="font-bold text-white block">Settings Authentication Gate</span>
              <span className="text-[11px] text-[#71717A]">
                {requireSettingsPrompt ? "সুরক্ষিত (Protected)" : "সরাসরি প্রবেশ"}
              </span>
            </div>
            <button
              onClick={() => handleToggleSecurity("SETTINGS")}
              className={`px-3 py-1.5 rounded-full font-bold text-xs transition ${
                requireSettingsPrompt ? "bg-emerald-500 text-black" : "bg-[#292929] text-[#71717A]"
              }`}
            >
              {requireSettingsPrompt ? "ON" : "OFF"}
            </button>
          </div>
        </div>
      </div>

      {/* Audit Logs Table (Section 9.3 & 18) */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl overflow-hidden shadow-lg space-y-3 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#292929] pb-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              অ্যাডমিনিস্ট্রেটিভ অডিট লগ (Administrative Audit Trail)
            </h2>
            <p className="text-xs text-[#71717A]">প্রশাসনিক সকল কাজের স্বয়ংক্রিয় নিরাপত্তা রেকর্ড</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#71717A]">{auditLogs.length} টি লগ</span>
            {auditLogs.length > 0 && (
              <button
                onClick={handleClearAuditLogs}
                className="px-2.5 py-1 bg-red-950/30 hover:bg-red-950/60 border border-red-800/40 text-red-400 text-[11px] font-medium rounded-lg transition"
              >
                লগ পরিষ্কার করুন
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-[#A1A1AA]">লোড হচ্ছে...</div>
        ) : auditLogs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181818] text-[#A1A1AA] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-2.5 px-3">অ্যাকশন</th>
                  <th className="py-2.5 px-3">টার্গেট</th>
                  <th className="py-2.5 px-3">বিবরণ (Details)</th>
                  <th className="py-2.5 px-3">সম্পাদনকারী</th>
                  <th className="py-2.5 px-3">সময়</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818] text-[#E4E4E7]">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#181818]/60 transition">
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-3 text-[#A1A1AA]">{log.targetType}</td>
                    <td className="py-2.5 px-3 text-white max-w-xs truncate">{log.details || "—"}</td>
                    <td className="py-2.5 px-3 font-semibold text-white">{log.performedBy}</td>
                    <td className="py-2.5 px-3 text-[#71717A] text-[11px]">
                      {formatDhakaDate(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#71717A] py-6 text-center">কোনো অডিট লগ রেকর্ড পাওয়া যায়নি।</p>
        )}
      </div>

      {/* ARCHIVE CONFIRMATION MODAL */}
      {showArchiveModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400 border-b border-[#292929] pb-3">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-white">
                রিপোর্ট আর্কাইভ ও হিস্টোরিক্যাল রেকর্ড
              </h3>
            </div>

            <div className="p-3.5 bg-amber-950/20 border border-amber-900/40 rounded-xl space-y-2 text-xs text-amber-300">
              <p className="font-bold">গুরুত্বপূর্ণ নিরাপত্তা শর্তাবলী (Safety Policy):</p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-[#E4E4E7]">
                <li>সংরক্ষিত রিপোর্ট আর্কাইভ করলেও মূল Order, Customer বা Financial History অক্ষত থাকবে।</li>
                <li>যেকোনো সময় রিপোর্ট পুনরায় স্বয়ংক্রিয়ভাবে তৈরি করা যাবে।</li>
                <li>এই অপারেশনটির একটি স্থায়ী অডিট লগ সংরক্ষিত হবে।</li>
              </ul>
            </div>

            <form onSubmit={handleArchiveReport} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  আর্কাইভ করার রিপোর্টিং পিরিয়ড *
                </label>
                <input
                  type="text"
                  placeholder="যেমনঃ 2026-Q1, October 2026"
                  value={archivePeriod}
                  onChange={(e) => setArchivePeriod(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  ক্লিনআপ বা সংরক্ষণের কারণ *
                </label>
                <textarea
                  rows={2}
                  placeholder="অডিট ও কোয়ার্টারলি আর্কাইভ মেইনটেন্যান্স..."
                  value={archiveReason}
                  onChange={(e) => setArchiveReason(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  required
                />
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-[#181818]">
                <button
                  type="button"
                  onClick={() => setShowArchiveModal(false)}
                  disabled={archiving}
                  className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={archiving}
                  className="flex-1 py-2.5 bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs rounded-xl transition disabled:opacity-50"
                >
                  {archiving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
