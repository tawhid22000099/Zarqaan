"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatBDT, formatDhakaDate } from "@/lib/format";
import {
  FileText,
  Printer,
  Download,
  Calendar,
  Layers,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  DollarSign,
  Package,
  Trash2,
} from "lucide-react";

interface MonthlyReportData {
  period: {
    month: number;
    year: number;
    monthName: string;
    startDate: string;
    endDate: string;
  };
  stats: {
    totalOrders: number;
    successfulOrders: number;
    pendingOrders: number;
    rejectedOrders: number;
    canceledOrders: number;
    totalSoldItems: number;
    totalOrderValue: number;
    realizedRevenue: number;
    costOfSoldProducts: number;
    grossProfit: number;
    newStockUnits: number;
    newStockCost: number;
  };
  groupBreakdown: Array<{
    groupName: string;
    ordersCount: number;
    itemsDelivered: number;
    revenue: number;
    cost: number;
    profit: number;
  }>;
  ordersSummary: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    totalAmount: number;
    status: string;
    customerFacingStatus: string;
    createdAt: string;
  }>;
}

export default function PdfGeneratorPage() {
  const [reportType, setReportType] = useState<"RUNNING" | "MONTHLY">("RUNNING");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const [runningData, setRunningData] = useState<Record<string, unknown> | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [generatedDate, setGeneratedDate] = useState<string>("");

  useEffect(() => {
    setGeneratedDate(new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }));
    loadRunningReport();
  }, []);

  const loadRunningReport = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/activities?filter=all");
      if (res.ok) {
        const json = await res.json();
        setRunningData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMonthlyReport = async (selectedMonth: number, selectedYear: number) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/monthly-report?month=${selectedMonth}&year=${selectedYear}`);
      if (res.ok) {
        const json = await res.json();
        setMonthlyData(json);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchMonth = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratedDate(new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }));
    loadMonthlyReport(month, year);
  };

  // Print function (A4 layout styled for printing or Save as PDF)
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header - Hidden on Print */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/settings"
            className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
              <FileText className="w-6 h-6 text-emerald-400" />
              ৯.২ PDF Generator & Reporting
            </h1>
            <p className="text-xs text-[#71717A] mt-0.5">
              A4 সাইজে বাংলা সমর্থিত রানিং অ্যাক্টিভিটি রিপোর্ট ও নির্দিষ্ট মাসের রিপোর্ট ডাউনলোড
            </p>
          </div>
        </div>

        {/* Print / Download buttons & Delete Monthly Link */}
        <div className="no-print flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/settings/history"
            className="px-4 py-2.5 bg-[#181818] hover:bg-[#202020] border border-red-900/50 hover:border-red-600 text-red-400 text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow"
          >
            <Trash2 className="w-4 h-4" />
            <span>মাসিক রেকর্ড ডিলিট</span>
          </Link>

          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl transition flex items-center gap-2 shadow-lg"
          >
            <Printer className="w-4 h-4 stroke-[2.5]" />
            <span>প্রিন্ট / PDF ডাউনলোড (A4)</span>
          </button>
        </div>
      </div>

      {/* Report Option Tabs - Hidden on Print */}
      <div className="no-print flex flex-wrap items-center gap-3 bg-[#111111] border border-[#292929] rounded-2xl p-3">
        <button
          onClick={() => {
            setReportType("RUNNING");
            loadRunningReport();
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            reportType === "RUNNING"
              ? "bg-white text-black shadow-md"
              : "text-[#A1A1AA] hover:text-white bg-[#181818]"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>১. Running Activity Report</span>
        </button>

        <button
          onClick={() => {
            setReportType("MONTHLY");
            loadMonthlyReport(month, year);
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            reportType === "MONTHLY"
              ? "bg-white text-black shadow-md"
              : "text-[#A1A1AA] hover:text-white bg-[#181818]"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>২ ও ৩. Specific Month Report (মাসিক রিপোর্ট)</span>
        </button>

        {reportType === "MONTHLY" && (
          <form onSubmit={handleFetchMonth} className="flex items-center gap-2 ml-auto">
            <select
              value={month}
              onChange={(e) => setMonth(parseInt(e.target.value, 10))}
              className="bg-[#181818] border border-[#292929] text-xs text-white rounded-xl py-1.5 px-3 focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                <option key={m} value={m}>
                  {new Date(2026, m - 1, 1).toLocaleString("en-US", { month: "long" })}
                </option>
              ))}
            </select>

            <select
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value, 10))}
              className="bg-[#181818] border border-[#292929] text-xs text-white rounded-xl py-1.5 px-3 focus:outline-none"
            >
              {[2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="px-3 py-1.5 bg-[#292929] hover:bg-[#3f3f46] text-white text-xs font-semibold rounded-xl"
            >
              দেখুন
            </button>
          </form>
        )}
      </div>

      {/* PRINT-FRIENDLY A4 REPORT CANVAS */}
      <div
        id="printable-report"
        className="bg-white text-black p-8 sm:p-12 rounded-2xl border border-[#292929] shadow-2xl space-y-8 max-w-4xl mx-auto print:max-w-none print:shadow-none print:border-none print:p-0"
      >
        {/* Report Header Branding (Section 9.2: ZARQAAN Branding, Report Title, Timestamp) */}
        <div className="border-b-2 border-black pb-6 flex items-start justify-between">
          <div>
            <span className="font-serif tracking-[0.25em] text-3xl font-extrabold text-black block">
              ZARQAAN
            </span>
            <span className="text-[10px] tracking-[0.3em] uppercase text-zinc-600 block mt-0.5">
              Luxury Fashion & E-Commerce Report
            </span>
            <p className="text-xs text-zinc-700 mt-2 font-medium">
              ঢাকা, বাংলাদেশ • কাস্টমার সাপোর্ট: 8801700000000
            </p>
          </div>

          <div className="text-right space-y-1">
            <span className="inline-block bg-black text-white text-xs font-bold px-3 py-1 rounded">
              OFFICIAL BUSINESS STATEMENT
            </span>
            <p className="text-xs font-bold text-black pt-1">
              রিপোর্ট টাইপ: {reportType === "RUNNING" ? "Running Activity Statement" : `মাসিক রিপোর্ট: ${monthlyData?.period.monthName || ""} ${year}`}
            </p>
            <p className="text-[11px] text-zinc-600">
              তৈরির সময়: {generatedDate} (Asia/Dhaka)
            </p>
          </div>
        </div>

        {/* REPORT CONTENT: 1. RUNNING REPORT */}
        {reportType === "RUNNING" && runningData && (
          <div className="space-y-6">
            <h2 className="text-base font-bold text-black border-b border-zinc-300 pb-2 uppercase tracking-wide">
              ১. সামগ্রিক ব্যবসায়িক ও ইনভেন্টরি হিসাব (All-Time & Current Snapshot)
            </h2>

            {/* Metrics Key-Value Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">বর্তমান মোট প্রোডাক্ট বিক্রয়মূল্য</span>
                <strong className="text-black text-sm block">
                  {formatBDT((runningData.metrics as Record<string, number>).currentStockSellingValue)}
                </strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">বর্তমান প্রোডাক্টের আসল ক্রয়মূল্য</span>
                <strong className="text-black text-sm block">
                  {formatBDT((runningData.metrics as Record<string, number>).currentStockPurchaseCost)}
                </strong>
              </div>

              <div className="border border-black p-3 rounded-lg bg-zinc-100 font-bold">
                <span className="text-black block text-[11px]">বর্তমান সম্ভাব্য স্টক লাভ (Stock Profit)</span>
                <strong className="text-black text-sm block">
                  {formatBDT((runningData.metrics as Record<string, number>).potentialStockProfit)}
                </strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">মোট সফল বিক্রয়মূল্য (Realized)</span>
                <strong className="text-black text-sm block">
                  {formatBDT((runningData.metrics as Record<string, number>).totalRealizedRevenue)}
                </strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">বিক্রি হওয়া পণ্যের আসল ক্রয়মূল্য</span>
                <strong className="text-black text-sm block">
                  {formatBDT((runningData.metrics as Record<string, number>).totalCostOfSoldProducts)}
                </strong>
              </div>

              <div className="border border-black p-3 rounded-lg bg-zinc-100 font-bold">
                <span className="text-black block text-[11px]">মোট Gross Profit (প্রকৃত লাভ)</span>
                <strong className="text-black text-sm block">
                  {formatBDT((runningData.metrics as Record<string, number>).totalRealizedGrossProfit)}
                </strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">সফল অর্ডার সংখ্যা</span>
                <strong className="text-black text-sm block">
                  {(runningData.metrics as Record<string, number>).totalSuccessfulOrders} টি
                </strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">বর্তমান Pending অর্ডার</span>
                <strong className="text-black text-sm block">
                  {(runningData.metrics as Record<string, number>).currentPendingOrders} টি
                </strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">Rejected ও Canceled অর্ডার</span>
                <strong className="text-black text-sm block">
                  {(runningData.metrics as Record<string, number>).totalRejectedOrders + (runningData.metrics as Record<string, number>).totalCanceledOrders} টি
                </strong>
              </div>
            </div>

            {/* Group-wise Performance Table (Section 9.2: Group-wise Performance) */}
            <div className="space-y-2 pt-4">
              <h3 className="text-xs font-bold text-black uppercase tracking-wider">
                গ্রুপভিত্তিক বিক্রয় ও লাভ-ক্ষতির তালিকা (Group Performance Table)
              </h3>

              <table className="w-full text-left text-xs border border-zinc-300 border-collapse">
                <thead className="bg-zinc-100 border-b border-zinc-300 font-bold text-black">
                  <tr>
                    <th className="p-2 border-r border-zinc-300">Group Name</th>
                    <th className="p-2 border-r border-zinc-300">মোট অর্ডার</th>
                    <th className="p-2 border-r border-zinc-300">ডেলিভারি ইউনিট</th>
                    <th className="p-2 border-r border-zinc-300">বিক্রয়মূল্য</th>
                    <th className="p-2 border-r border-zinc-300">ক্রয়মূল্য</th>
                    <th className="p-2 border-r border-zinc-300">Gross Profit</th>
                    <th className="p-2">বর্তমান স্টক</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {((runningData.groupReports || []) as Array<Record<string, unknown>>).map((g, idx) => (
                    <tr key={idx} className="hover:bg-zinc-50">
                      <td className="p-2 border-r border-zinc-300 font-semibold">{String(g.groupName)}</td>
                      <td className="p-2 border-r border-zinc-300">{Number(g.totalOrdersCount)} টি</td>
                      <td className="p-2 border-r border-zinc-300">{Number(g.deliveredItemsCount)} টি</td>
                      <td className="p-2 border-r border-zinc-300 font-semibold">{formatBDT(Number(g.realizedRevenue))}</td>
                      <td className="p-2 border-r border-zinc-300">{formatBDT(Number(g.costOfSoldProducts))}</td>
                      <td className="p-2 border-r border-zinc-300 font-bold">{formatBDT(Number(g.grossProfit))}</td>
                      <td className="p-2">{Number(g.currentStockQty)} টি</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT CONTENT: 2. SPECIFIC MONTH REPORT */}
        {reportType === "MONTHLY" && monthlyData && (
          <div className="space-y-6">
            <h2 className="text-base font-bold text-black border-b border-zinc-300 pb-2 uppercase tracking-wide">
              {monthlyData.period.monthName} {monthlyData.period.year} — মাসিক বিক্রয় ও মুনাফা বিবরণী
            </h2>

            {/* Monthly Key Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">মোট তৈরি অর্ডার</span>
                <strong className="text-black text-sm block">{monthlyData.stats.totalOrders} টি</strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">সফলভাবে ডেলিভারি</span>
                <strong className="text-black text-sm block">{monthlyData.stats.successfulOrders} টি</strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">মোট বিক্রিত ইউনিট</span>
                <strong className="text-black text-sm block">{monthlyData.stats.totalSoldItems} টি</strong>
              </div>

              <div className="border border-black p-3 rounded-lg bg-zinc-100 font-bold">
                <span className="text-black block text-[11px]">মাসের Gross Profit</span>
                <strong className="text-black text-sm block">{formatBDT(monthlyData.stats.grossProfit)}</strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">প্রকৃত বিক্রয়মূল্য</span>
                <strong className="text-black text-sm block">{formatBDT(monthlyData.stats.realizedRevenue)}</strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">বিক্রিত পণ্যের ক্রয়মূল্য</span>
                <strong className="text-black text-sm block">{formatBDT(monthlyData.stats.costOfSoldProducts)}</strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">মাসে নতুন স্টক গ্রহণ</span>
                <strong className="text-black text-sm block">{monthlyData.stats.newStockUnits} টি</strong>
              </div>

              <div className="border border-zinc-200 p-3 rounded-lg bg-zinc-50">
                <span className="text-zinc-600 block text-[11px]">গৃহীত স্টকের ক্রয়মূল্য</span>
                <strong className="text-black text-sm block">{formatBDT(monthlyData.stats.newStockCost)}</strong>
              </div>
            </div>

            {/* Monthly Group Breakdown */}
            <div className="space-y-2 pt-4">
              <h3 className="text-xs font-bold text-black uppercase tracking-wider">
                গ্রুপভিত্তিক পারফরম্যান্স
              </h3>

              {monthlyData.groupBreakdown.length > 0 ? (
                <table className="w-full text-left text-xs border border-zinc-300 border-collapse">
                  <thead className="bg-zinc-100 border-b border-zinc-300 font-bold text-black">
                    <tr>
                      <th className="p-2 border-r border-zinc-300">গ্রুপের নাম</th>
                      <th className="p-2 border-r border-zinc-300">ডেলিভারি ইউনিট</th>
                      <th className="p-2 border-r border-zinc-300">বিক্রয়মূল্য</th>
                      <th className="p-2 border-r border-zinc-300">ক্রয়মূল্য</th>
                      <th className="p-2">Gross Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200">
                    {monthlyData.groupBreakdown.map((g, idx) => (
                      <tr key={idx}>
                        <td className="p-2 border-r border-zinc-300 font-semibold">{g.groupName}</td>
                        <td className="p-2 border-r border-zinc-300">{g.itemsDelivered} টি</td>
                        <td className="p-2 border-r border-zinc-300 font-semibold">{formatBDT(g.revenue)}</td>
                        <td className="p-2 border-r border-zinc-300">{formatBDT(g.cost)}</td>
                        <td className="p-2 font-bold">{formatBDT(g.profit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-zinc-500 py-3 italic">
                  এই নির্দিষ্ট মাসে কোনো বিক্রয় সম্পন্ন হয়নি (হিসাব শূন্য)।
                </p>
              )}
            </div>
          </div>
        )}

        {/* Footer Authorization Signature */}
        <div className="border-t border-zinc-300 pt-6 flex justify-between items-end text-xs text-zinc-600">
          <div>
            <p>ZARQAAN Management & Audit System</p>
            <p className="text-[10px]">All monetary values recorded in Bangladeshi Taka (৳ BDT).</p>
          </div>
          <div className="text-right space-y-1">
            <div className="w-32 border-b border-black mb-1 ml-auto" />
            <p className="font-semibold text-black">অনুমোদিত স্বাক্ষর</p>
            <p className="text-[10px]">Zarqaan Administrator</p>
          </div>
        </div>
      </div>
    </div>
  );
}
