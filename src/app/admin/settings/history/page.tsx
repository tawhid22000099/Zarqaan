"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDhakaDate } from "@/lib/format";
import {
  History,
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  RefreshCw,
  Archive,
  CheckCircle2,
  Lock,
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

  // Submit Archive Report with explicit confirmation per Section 9.3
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
              ৯.৩ History & Delete Report (অডিট লগ ও হিস্ট্রি)
            </h1>
            <p className="text-xs text-[#71717A] mt-0.5">
              প্রশাসনিক অডিট লগ, রিপোর্ট আর্কাইভ এবং নিরাপত্তা অনুমোদন নিয়ন্ত্রণ
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowArchiveModal(true)}
          className="px-4 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-bold text-white rounded-xl transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Archive className="w-4 h-4 text-emerald-400" />
          <span>রিপোর্ট ক্লিনআপ / আর্কাইভ</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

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
        <div className="flex items-center justify-between border-b border-[#292929] pb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            অ্যাডমিনিস্ট্রেটিভ অডিট লগ (Administrative Audit Trail)
          </h2>
          <span className="text-xs text-[#71717A]">{auditLogs.length} টি লগ রেকর্ড</span>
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

      {/* Report Cleanup History */}
      {cleanupHistory.length > 0 && (
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3">
            রিপোর্ট ক্লিনআপ ইতিহাস (Cleanup & Archive History)
          </h2>

          <div className="space-y-2 text-xs">
            {cleanupHistory.map((c) => (
              <div
                key={c.id}
                className="p-3 bg-[#181818] rounded-xl border border-[#292929] flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-white block">পিরিয়ড: {c.reportingPeriod}</span>
                  <span className="text-[11px] text-[#A1A1AA]">{c.reason || "রুটিন মেইনটেন্যান্স"}</span>
                </div>
                <div className="text-right text-[11px] text-[#71717A]">
                  <span>By {c.performedBy}</span>
                  <p>{formatDhakaDate(c.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ARCHIVE CONFIRMATION MODAL WITH 5 SAFETY STEPS (Section 9.3) */}
      {showArchiveModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-400 border-b border-[#292929] pb-3">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-white">
                রিপোর্ট আর্কাইভ ও হিস্টোরিক্যাল ক্লিনআপ
              </h3>
            </div>

            {/* Mandatory Safety Notifications per Section 9.3 */}
            <div className="p-3.5 bg-amber-950/20 border border-amber-900/40 rounded-xl space-y-2 text-xs text-amber-300">
              <p className="font-bold">গুরুত্বপূর্ণ নিরাপত্তা শর্তাবলী (Safety Policy):</p>
              <ul className="list-disc list-inside space-y-1 text-[11px] text-[#E4E4E7]">
                <li>সংরক্ষিত রিপোর্ট আর্কাইভ করলেও মূল Order, Customer, Inventory Movement বা Financial History কখনোই মোছা হবে না।</li>
                <li>মূল ডাটা অক্ষত থাকায় যেকোনো সময় রিপোর্ট পুনরায় স্বয়ংক্রিয়ভাবে তৈরি করা যাবে।</li>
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
                  {archiving ? "সংরক্ষণ হচ্ছে..." : "স্পষ্ট অনুমোদন সহ সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
