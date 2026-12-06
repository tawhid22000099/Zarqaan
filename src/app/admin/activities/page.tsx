"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { formatBDT } from "@/lib/format";
import {
  DollarSign,
  TrendingUp,
  Package,
  Clock,
  AlertTriangle,
  Layers,
  ArrowUpRight,
  RefreshCw,
  ShoppingBag,
  CheckCircle,
  XCircle,
  FileText,
  Calendar,
} from "lucide-react";

interface ActivitiesData {
  metrics: {
    currentStockSellingValue: number;
    currentStockPurchaseCost: number;
    potentialStockProfit: number;
    currentStockQuantity: number;
    totalReceivedStockSellingValue: number;
    totalReceivedStockPurchaseCost: number;
    totalSoldProductUnits: number;
    totalRealizedRevenue: number;
    totalCostOfSoldProducts: number;
    totalRealizedGrossProfit: number;
    totalSuccessfulOrders: number;
    currentPendingOrders: number;
    totalRejectedOrders: number;
    totalCanceledOrders: number;
    lastMonth: {
      totalOrders: number;
      realizedRevenue: number;
      costOfSoldProducts: number;
      grossProfit: number;
    };
    filtered: {
      revenue: number;
      costOfSoldProducts: number;
      grossProfit: number;
      ordersCount: number;
      soldUnits: number;
    };
  };
  groupReports: Array<{
    groupId: string;
    groupName: string;
    totalOrdersCount: number;
    totalOrderedItems: number;
    deliveredItemsCount: number;
    pendingOrdersCount: number;
    rejectedOrdersCount: number;
    canceledOrdersCount: number;
    totalOrderValue: number;
    realizedRevenue: number;
    costOfSoldProducts: number;
    grossProfit: number;
    currentStockQty: number;
    currentStockSellingValue: number;
    currentStockPurchaseCost: number;
    potentialStockProfit: number;
  }>;
  lowStockProducts: Array<{ id: string; name: string; sku: string | null; stock: number; groupName: string | null }>;
  stockOutProducts: Array<{ id: string; name: string; sku: string | null; groupName: string | null }>;
  bestSellingProducts: Array<{ productId: string; productName: string; deliveredUnits: number; revenue: number; profit: number }>;
  monthlyTrends: Array<{ label: string; revenue: number; profit: number; orders: number }>;
    recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    phone: string;
    totalAmount: number;
    status: string;
    customerFacingStatus: string;
    itemCount: number;
    createdAt: string;
  }>;
  allProductReports?: Array<{
    id: string;
    name: string;
    sku: string;
    groupName: string;
    regularPrice: number;
    offerPrice?: number | null;
    unitSellingPrice: number;
    unitCost: number;
    unitProfit: number;
    profitMargin: number;
    stockQuantity: number;
    totalStockCost: number;
    totalStockSellingValue: number;
    potentialStockProfit: number;
    soldUnits: number;
    realizedProfit: number;
  }>;
}

export default function ActivitiesDashboardPage() {
  const [data, setData] = useState<ActivitiesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeFilter, setTimeFilter] = useState("all"); // 'all', 'today', 'week', 'this_month', 'last_month'

  const loadActivities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/activities?filter=${timeFilter}`);
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (res.ok) {
        const json = await res.json();
        setData(json);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setError(errJson.error || "হিসাব লোড করতে সমস্যা হয়েছে");
      }
    } catch (err) {
      console.error(err);
      setError("নেটওয়ার্ক সমস্যার কারণে হিসাব লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  }, [timeFilter]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  if (loading && !data) {
    return (
      <div className="py-24 text-center text-[#A1A1AA] space-y-3">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium">ব্যবসায়িক হিসাব ও রিপোর্ট গণনা করা হচ্ছে...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="py-24 text-center space-y-4 max-w-md mx-auto">
        <div className="p-4 bg-red-950/40 border border-red-800 rounded-2xl text-red-300 text-sm">
          {error}
        </div>
        <button
          onClick={loadActivities}
          className="px-5 py-2.5 bg-white text-black text-xs font-bold rounded-xl hover:bg-zinc-200 transition"
        >
          পুনরায় চেষ্টা করুন
        </button>
      </div>
    );
  }

  if (!data) return null;

  const {
    metrics,
    groupReports,
    lowStockProducts,
    stockOutProducts,
    bestSellingProducts,
    monthlyTrends,
    recentOrders,
    allProductReports = [],
  } = data;

  return (
    <div className="space-y-8 pb-12">
      {/* Dashboard Top Header & Time Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-6">
        <div>
          <span className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest">
            ব্যবসায়িক পর্যবেক্ষণ ও আর্থিক হিসাব
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white tracking-tight mt-1 text-3d-title">
            Activities Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Database থেকে স্বয়ংক্রিয়ভাবে হিসাবকৃত নির্ভুল বিক্রয়, স্টক ও Gross Profit পরিসংখ্যান
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Time Filter Buttons */}
          <div className="flex items-center glass-panel border border-slate-200/90 dark:border-white/10 rounded-2xl p-1 text-xs shadow-sm">
            <button
              onClick={() => setTimeFilter("all")}
              className={`btn-3d px-3 py-1.5 rounded-xl transition ${
                timeFilter === "all" ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              সর্বকালীন (All Time)
            </button>
            <button
              onClick={() => setTimeFilter("today")}
              className={`btn-3d px-3 py-1.5 rounded-xl transition ${
                timeFilter === "today" ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              আজকে
            </button>
            <button
              onClick={() => setTimeFilter("week")}
              className={`btn-3d px-3 py-1.5 rounded-xl transition ${
                timeFilter === "week" ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              এই সপ্তাহ
            </button>
            <button
              onClick={() => setTimeFilter("this_month")}
              className={`btn-3d px-3 py-1.5 rounded-xl transition ${
                timeFilter === "this_month" ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              এই মাস
            </button>
            <button
              onClick={() => setTimeFilter("last_month")}
              className={`btn-3d px-3 py-1.5 rounded-xl transition ${
                timeFilter === "last_month" ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30" : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              গত মাস
            </button>
          </div>

          <button
            onClick={loadActivities}
            className="btn-3d p-2.5 glass-panel border border-slate-200/90 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-white rounded-2xl transition shadow-sm"
            title="রিফ্রেশ করুন"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SECTION 1: REALIZED SALES & FINANCIAL PROFIT CARDS (Section 5.6 - 5.12) */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            বাস্তবায়িত বিক্রয় ও লাভ (Realized Sales & Gross Profit)
          </h2>
          {timeFilter !== "all" && (
            <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80 px-2.5 py-0.5 rounded-full self-start sm:self-auto">
              ফিল্টার সক্রিয়: {timeFilter === "today" ? "আজকের হিসাব" : timeFilter === "week" ? "এই সপ্তাহের হিসাব" : timeFilter === "this_month" ? "এই মাসের হিসাব" : "গত মাসের হিসাব"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 5.7: Total Realized Revenue */}
          <div className="card-3d-lift glass-panel border border-slate-200/90 dark:border-white/10 p-5 rounded-2xl space-y-2 relative overflow-hidden shadow-sm">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
              ৫.৭ সফল বিক্রয়মূল্য (Realized Revenue)
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {formatBDT(timeFilter === "all" ? metrics.totalRealizedRevenue : metrics.filtered.revenue)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {timeFilter === "all"
                ? "সফলভাবে ডেলিভারি হওয়া অর্ডার হতে প্রকৃত আয়"
                : `সর্বকালীন মোট আয়: ${formatBDT(metrics.totalRealizedRevenue)}`}
            </p>
          </div>

          {/* 5.8: Cost of Sold Products */}
          <div className="card-3d-lift glass-panel border border-slate-200/90 dark:border-white/10 p-5 rounded-2xl space-y-2 shadow-sm">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
              ৫.৮ বিক্রি হওয়া পণ্যের আসল ক্রয়মূল্য (Cost Basis)
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {formatBDT(timeFilter === "all" ? metrics.totalCostOfSoldProducts : metrics.filtered.costOfSoldProducts)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {timeFilter === "all"
                ? "অর্ডারের সময় রেকর্ডকৃত আসল ক্রয়মূল্য"
                : `সর্বকালীন মোট ক্রয়মূল্য: ${formatBDT(metrics.totalCostOfSoldProducts)}`}
            </p>
          </div>

          {/* 5.9: Total Realized Gross Profit */}
          <div className="card-3d-lift glass-panel border border-emerald-500/40 p-5 rounded-2xl space-y-2 shadow-md shadow-emerald-500/10">
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">
              ৫.৯ মোট Gross Profit (প্রকৃত অর্জিত লাভ)
            </span>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {formatBDT(timeFilter === "all" ? metrics.totalRealizedGrossProfit : metrics.filtered.grossProfit)}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {timeFilter === "all"
                ? "বিক্রয়মূল্য − আসল ক্রয়মূল্য"
                : `সর্বকালীন মোট লাভ: ${formatBDT(metrics.totalRealizedGrossProfit)}`}
            </p>
          </div>

          {/* 5.6: Total Sold Product Units */}
          <div className="card-3d-lift glass-panel border border-slate-200/90 dark:border-white/10 p-5 rounded-2xl space-y-2 shadow-sm">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">
              ৫.৬ বিক্রি হওয়া পণ্যের ইউনিট
            </span>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {timeFilter === "all" ? metrics.totalSoldProductUnits : metrics.filtered.soldUnits}{" "}
              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">টি ইউনিট</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {timeFilter === "all"
                ? "সফলভাবে হস্তান্তরিত মোট আইটেম সংখ্যা"
                : `সর্বকালীন মোট বিক্রি: ${metrics.totalSoldProductUnits} টি`}
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 2: ORDERS FULFILLMENT BREAKDOWN (Section 5.10, 5.11, 5.12) */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          অর্ডার স্ট্যাটাস ও কার্যবিবরণী (Orders Breakdown)
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* 5.10: Successful Orders */}
          <div className="card-3d-lift glass-panel border border-slate-200/90 dark:border-white/10 p-4 rounded-2xl space-y-1 shadow-sm">
            <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <span>৫.১০ সফল অর্ডার</span>
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {metrics.totalSuccessfulOrders}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">ডেলিভারি সম্পন্ন</p>
          </div>

          {/* 5.11: Pending Orders (Quick Access Link) */}
          <Link
            href="/admin/orders?status=PENDING"
            className="card-3d-lift glass-panel border border-amber-500/40 hover:border-amber-500 p-4 rounded-2xl space-y-1 transition group shadow-sm"
          >
            <div className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400 font-semibold">
              <span>৫.১১ বর্তমান Pending</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
            </div>
            <div className="text-xl font-black text-amber-600 dark:text-amber-300">
              {metrics.currentPendingOrders}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">ক্লিক করে পেন্ডিং অর্ডার দেখুন</p>
          </Link>

          {/* 5.12: Rejected Orders */}
          <div className="card-3d-lift glass-panel border border-slate-200/90 dark:border-white/10 p-4 rounded-2xl space-y-1 shadow-sm">
            <div className="flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 font-semibold">
              <span>৫.১২ Rejected Order</span>
              <XCircle className="w-4 h-4" />
            </div>
            <div className="text-xl font-black text-rose-600 dark:text-rose-300">
              {metrics.totalRejectedOrders}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">প্রশাসক দ্বারা প্রত্যাখ্যাত</p>
          </div>

          {/* 5.12 (b): Canceled Orders */}
          <div className="card-3d-lift glass-panel border border-slate-200/90 dark:border-white/10 p-4 rounded-2xl space-y-1 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-semibold">
              <span>Canceled Order</span>
              <Clock className="w-4 h-4" />
            </div>
            <div className="text-xl font-black text-slate-900 dark:text-white">
              {metrics.totalCanceledOrders}
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">গ্রাহক দ্বারা বাতিলকৃত</p>
          </div>
        </div>
      </div>

      {/* SECTION 3: CURRENT INVENTORY & POTENTIAL STOCK PROFIT (Section 5.1, 5.2, 5.3, 5.4, 5.5) */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-400" />
          বর্তমান ইনভেন্টরি ও সম্ভাব্য স্টক লাভ (Current Stock & Potential Profit)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* 5.1: Current Stock Selling Value */}
          <div className="card-3d-lift bg-[#111111] border border-[#292929] p-5 rounded-2xl space-y-2">
            <span className="text-xs text-[#A1A1AA] font-medium">
              ৫.১ বর্তমান মোট প্রোডাক্ট বিক্রয়মূল্য
            </span>
            <div className="text-2xl font-bold text-white">
              {formatBDT(metrics.currentStockSellingValue)}
            </div>
            <p className="text-[11px] text-[#71717A]">
              স্টকে থাকা {metrics.currentStockQuantity} টি ইউনিটের সম্ভাব্য বিক্রয়মূল্য (অফার প্রাইস সহ)
            </p>
          </div>

          {/* 5.2: Current Stock Purchase Cost */}
          <div className="card-3d-lift bg-[#111111] border border-[#292929] p-5 rounded-2xl space-y-2">
            <span className="text-xs text-[#A1A1AA] font-medium">
              ৫.২ বর্তমান প্রোডাক্টের আসল মূল্য (ক্রয়মূল্য)
            </span>
            <div className="text-2xl font-bold text-white">
              {formatBDT(metrics.currentStockPurchaseCost)}
            </div>
            <p className="text-[11px] text-[#71717A]">
              বর্তমান অবিক্রীত স্টকের প্রকৃত ক্রয়মূল্য
            </p>
          </div>

          {/* 5.3: Potential Stock Profit */}
          <div className="card-3d-lift bg-[#111111] border border-emerald-500/30 p-5 rounded-2xl space-y-2">
            <span className="text-xs text-white font-semibold flex items-center justify-between">
              <span>৫.৩ বর্তমান সম্ভাব্য স্টক প্রফিট</span>
              <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded">স্টকের মোট লাভ</span>
            </span>
            <div className="text-2xl font-bold text-white">
              {formatBDT(metrics.potentialStockProfit)}
            </div>
            <p className="text-[11px] text-[#A1A1AA]">
              স্টকে থাকা {metrics.currentStockQuantity} টি ইউনিট বিক্রি হলে সম্ভাব্য মোট লাভ
            </p>
          </div>
        </div>

        {/* Lifetime & Last Month Snapshot row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
          {/* 5.4: Lifetime Received Selling Value */}
          <div className="bg-[#0A0A0A] border border-[#202020] p-4 rounded-xl space-y-1 text-xs">
            <span className="text-[#71717A] block">৫.৪ এখন পর্যন্ত মোট আসা প্রোডাক্টের বিক্রয়মূল্য</span>
            <span className="text-lg font-bold text-white block">
              {formatBDT(metrics.totalReceivedStockSellingValue)}
            </span>
          </div>

          {/* 5.5: Lifetime Received Purchase Cost */}
          <div className="bg-[#0A0A0A] border border-[#202020] p-4 rounded-xl space-y-1 text-xs">
            <span className="text-[#71717A] block">৫.৫ এখন পর্যন্ত আসা প্রোডাক্টের মোট ক্রয়মূল্য</span>
            <span className="text-lg font-bold text-white block">
              {formatBDT(metrics.totalReceivedStockPurchaseCost)}
            </span>
          </div>

          {/* Section 5.13 - 5.16: Last Month Report Snapshot */}
          <div className="bg-[#0A0A0A] border border-[#202020] p-4 rounded-xl space-y-1 text-xs">
            <span className="text-[#71717A] block">৫.১৩-৫.১৬ গত ক্যালেন্ডার মাসের মোট Gross Profit</span>
            <span className="text-lg font-bold text-emerald-400 block">
              {formatBDT(metrics.lastMonth.grossProfit)}
            </span>
            <span className="text-[10px] text-[#71717A]">
              অর্ডার: {metrics.lastMonth.totalOrders} টি | আয়: {formatBDT(metrics.lastMonth.realizedRevenue)}
            </span>
          </div>
        </div>

        {/* Calculation clarity callout */}
        <div className="mt-4 p-4 bg-[#181818] border border-emerald-500/20 rounded-xl flex items-start gap-3 text-xs text-[#A1A1AA]">
          <span className="text-emerald-400 font-bold text-lg leading-none">💡</span>
          <div>
            <span className="font-semibold text-white">পিস প্রতি লাভ বনাম মোট স্টক লাভ: </span>
            <span>
              প্রোডাক্ট অ্যাড করার সময় আপনি যা দেখেন তা হলো <strong className="text-emerald-400">প্রতি ১ পিসের লাভ</strong> (যেমনঃ বিক্রয়মূল্য ১২৫০ − ক্রয়মূল্য ১০০ = ১১৫০ টাকা)। আর এখানে ড্যাশবোর্ডে দেখানো লাভটি হলো বর্তমান স্টকে থাকা সকল পিসের গুণফল (<strong className="text-white">১ পিসের লাভ &times; মোট স্টক</strong>)। প্রতিটি প্রোডাক্টের আলাদা হিসাব নিচের লেজারে বিস্তারিত দেখুন।
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 4: GROUP SALES INFORMATION TABLE (Section 5.17) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              ৫.১৭ Group Sales Information (প্রতিটি গ্রুপের সম্পূর্ণ বিক্রয় ও স্টক রিপোর্ট)
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              একটি অর্ডারে একাধিক গ্রুপের পণ্য থাকলে নিজস্ব পণ্য অনুযায়ী পৃথক হিসাব (কোনো দ্বৈত গণনা নেই)
            </p>
          </div>
        </div>

        <div className="bg-[#111111] border border-[#292929] rounded-2xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181818] border-b border-[#292929] text-[#A1A1AA] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Group Name</th>
                  <th className="py-3 px-4">মোট অর্ডার</th>
                  <th className="py-3 px-4">ডেলিভারি ইউনিট</th>
                  <th className="py-3 px-4">Pending</th>
                  <th className="py-3 px-4">প্রকৃত বিক্রয়মূল্য</th>
                  <th className="py-3 px-4">পণ্যের আসল মূল্য</th>
                  <th className="py-3 px-4 text-emerald-400">Gross Profit</th>
                  <th className="py-3 px-4">বর্তমান স্টক</th>
                  <th className="py-3 px-4">স্টক বিক্রয়মূল্য</th>
                  <th className="py-3 px-4">সম্ভাব্য স্টক লাভ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818] text-[#E4E4E7]">
                {groupReports.map((grp) => (
                  <tr key={grp.groupId} className="hover:bg-[#181818]/60 transition">
                    <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                      {grp.groupName}
                    </td>
                    <td className="py-3.5 px-4">{grp.totalOrdersCount} টি</td>
                    <td className="py-3.5 px-4 text-white font-medium">{grp.deliveredItemsCount} টি</td>
                    <td className="py-3.5 px-4">
                      {grp.pendingOrdersCount > 0 ? (
                        <span className="text-amber-400 font-semibold">{grp.pendingOrdersCount}</span>
                      ) : (
                        "0"
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">
                      {formatBDT(grp.realizedRevenue)}
                    </td>
                    <td className="py-3.5 px-4 text-[#A1A1AA]">
                      {formatBDT(grp.costOfSoldProducts)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-400">
                      {formatBDT(grp.grossProfit)}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">
                      {grp.currentStockQty}
                    </td>
                    <td className="py-3.5 px-4 text-[#A1A1AA]">
                      {formatBDT(grp.currentStockSellingValue)}
                    </td>
                    <td className="py-3.5 px-4 text-white font-medium">
                      {formatBDT(grp.potentialStockProfit)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION: PRODUCT-WISE PROFIT & INVENTORY LEDGER (সকল প্রোডাক্টের বিস্তারিত ক্রয়মূল্য, বিক্রয়মূল্য ও লাভ লেজার) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-400" />
              সকল প্রোডাক্টের বিস্তারিত ক্রয়মূল্য, বিক্রয়মূল্য ও লাভ লেজার (Product Profit Breakdown)
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              প্রতিটি পণ্যের একক ক্রয়মূল্য, বিক্রয়মূল্য, প্রতি পিসে লাভ, স্টক সংখ্যা এবং সব বিক্রি হলে সম্ভাব্য মোট লাভ
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-900/40 px-3 py-1.5 rounded-xl self-start sm:self-auto">
            মোট {allProductReports.length} টি পণ্য
          </span>
        </div>

        <div className="bg-[#111111] border border-[#292929] rounded-2xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181818] border-b border-[#292929] text-[#A1A1AA] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">প্রোডাক্টের নাম</th>
                  <th className="py-3 px-4">SKU / গ্রুপ</th>
                  <th className="py-3 px-4">আসল ক্রয়মূল্য</th>
                  <th className="py-3 px-4">বিক্রয়মূল্য</th>
                  <th className="py-3 px-4 text-emerald-400 font-bold">প্রতি ১ পিসে লাভ</th>
                  <th className="py-3 px-4">মার্জিন (%)</th>
                  <th className="py-3 px-4">বর্তমান স্টক</th>
                  <th className="py-3 px-4">স্টকের মোট ক্রয়মূল্য</th>
                  <th className="py-3 px-4">স্টকের মোট বিক্রয়মূল্য</th>
                  <th className="py-3 px-4 text-emerald-400 font-bold">সব বিক্রি হলে মোট লাভ</th>
                  <th className="py-3 px-4">বিক্রি ও লাভ</th>
                  <th className="py-3 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818] text-[#E4E4E7]">
                {allProductReports.length > 0 ? (
                  allProductReports.map((prod) => (
                    <tr key={prod.id} className="hover:bg-[#181818]/60 transition">
                      <td className="py-3.5 px-4 font-bold text-white whitespace-nowrap">
                        <Link href={`/admin/products/${prod.id}/edit`} className="hover:text-emerald-400 transition">
                          {prod.name}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-[#A1A1AA] whitespace-nowrap">
                        <span className="font-mono text-white text-[11px] block">{prod.sku}</span>
                        <span className="text-[10px] text-[#71717A]">{prod.groupName}</span>
                      </td>
                      <td className="py-3.5 px-4 text-[#A1A1AA] font-mono">
                        {formatBDT(prod.unitCost)}
                        {prod.unitCost === 0 && (
                          <span className="text-[10px] text-amber-400 block font-normal">(ক্রয়মূল্য ০)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white font-mono">
                        {formatBDT(prod.unitSellingPrice)}
                        {prod.offerPrice && prod.offerPrice < prod.regularPrice && (
                          <span className="text-[10px] text-amber-400 ml-1 font-normal">(অফার)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400 font-mono">
                        {formatBDT(prod.unitProfit)}
                        <span className="text-[10px] text-[#71717A] block font-normal">একক লাভ</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            prod.profitMargin >= 0
                              ? "bg-emerald-950/60 text-emerald-400"
                              : "bg-red-950/60 text-red-400"
                          }`}
                        >
                          {prod.profitMargin.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-white">
                        {prod.stockQuantity} টি
                      </td>
                      <td className="py-3.5 px-4 text-[#A1A1AA] font-mono">
                        {formatBDT(prod.totalStockCost)}
                      </td>
                      <td className="py-3.5 px-4 text-white font-mono">
                        {formatBDT(prod.totalStockSellingValue)}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-emerald-400 font-mono">
                        {formatBDT(prod.potentialStockProfit)}
                        <span className="text-[10px] text-[#71717A] block font-normal">স্টকের সম্ভাব্য</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-[11px]">
                        <span className="text-white font-medium block">{prod.soldUnits} টি বিক্রি</span>
                        <span className="text-emerald-400">{formatBDT(prod.realizedProfit)} অর্জিত</span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/admin/products/${prod.id}/edit`}
                          className="px-2.5 py-1 bg-[#181818] hover:bg-[#252525] border border-[#292929] hover:border-emerald-500/50 text-[11px] text-emerald-400 font-medium rounded-lg transition"
                        >
                          এডিট
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={12} className="py-8 text-center text-[#71717A]">
                      কোনো প্রোডাক্ট ডাটা পাওয়া যায়নি।
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 5: INVENTORY ALERTS & BEST PERFORMERS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Stock & Stock Out Alerts */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Low Stock & Stock Out Alerts
          </h3>

          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-4 space-y-3">
            {stockOutProducts.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-red-400 uppercase tracking-wide">
                  স্টক আউট ({stockOutProducts.length} টি পণ্য)
                </span>
                {stockOutProducts.slice(0, 3).map((p) => (
                  <div key={p.id} className="p-2.5 rounded-lg bg-red-950/20 border border-red-900/40 text-xs flex justify-between items-center">
                    <span className="text-white truncate max-w-[180px]">{p.name}</span>
                    <span className="text-red-400 font-bold text-[10px]">০ স্টক</span>
                  </div>
                ))}
              </div>
            )}

            {lowStockProducts.length > 0 ? (
              <div className="space-y-2 pt-2 border-t border-[#181818]">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wide">
                  লো স্টক সতর্কতা (স্টক &le; ৫)
                </span>
                {lowStockProducts.slice(0, 4).map((p) => (
                  <div key={p.id} className="p-2.5 rounded-lg bg-[#181818] border border-[#292929] text-xs flex justify-between items-center">
                    <span className="text-white truncate max-w-[180px]">{p.name}</span>
                    <span className="text-amber-400 font-bold font-mono">{p.stock} টি অবশিষ্ট</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#71717A] py-2">বর্তমানে পর্যাপ্ত স্টক রয়েছে।</p>
            )}
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Best Selling Products
          </h3>

          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-4 space-y-3">
            {bestSellingProducts.length > 0 ? (
              bestSellingProducts.map((p, idx) => (
                <div key={p.productId} className="flex items-center justify-between p-2.5 rounded-xl bg-[#181818] border border-[#292929] text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-emerald-950 text-emerald-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                      #{idx + 1}
                    </span>
                    <span className="text-white font-medium truncate max-w-[160px]">
                      {p.productName}
                    </span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-white font-bold block">{p.deliveredUnits} টি বিক্রি</span>
                    <span className="text-[10px] text-emerald-400">{formatBDT(p.profit)} লাভ</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#71717A] py-4 text-center">এখনো বিক্রয় রেকর্ড নেই।</p>
            )}
          </div>
        </div>

        {/* Sales & Profit 6-Month Trend */}
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            Sales ও Profit ট্রেন্ড (বিগত ৬ মাস)
          </h3>

          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-4 space-y-3">
            {monthlyTrends.map((t) => (
              <div key={t.label} className="space-y-1 text-xs">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-white font-medium">{t.label}</span>
                  <span className="text-emerald-400 font-bold">{formatBDT(t.profit)} Gross Profit</span>
                </div>
                <div className="flex justify-between text-[10px] text-[#71717A]">
                  <span>মোট বিক্রয়: {formatBDT(t.revenue)}</span>
                  <span>অর্ডার: {t.orders} টি</span>
                </div>
                <div className="w-full bg-[#181818] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${Math.min(100, Math.max(5, (t.profit / 10000) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Action Footer: PDF Generator Shortcut (Section 5.18 & 9.2) */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            PDF Generator ও মাসিক রিপোর্ট ডাউনলোড
          </h3>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            বর্তমান সময়ের Running Activity PDF অথবা যেকোনো নির্দিষ্ট মাসের A4 সাইজের প্রিন্টেবল রিপোর্ট ডাউনলোড করুন
          </p>
        </div>

        <Link
          href="/admin/settings/pdf-generator"
          className="px-5 py-2.5 bg-white text-black font-bold text-xs rounded-xl hover:bg-[#E4E4E7] transition flex items-center gap-2 shadow-md flex-shrink-0"
        >
          <span>PDF জেনারেটরে যান</span>
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
