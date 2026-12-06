"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Flame,
  Star,
  Save,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  CheckCircle,
  AlertCircle,
  HelpCircle,
  ArrowLeft,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import { formatBDT } from "@/lib/format";

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  regularPrice: number;
  offerPrice?: number | null;
  image?: string;
  groupName?: string;
  salesCount?: number;
  avgRating?: number;
  reviewCount?: number;
}

export default function BestSellingReviewsAdminPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Configuration State
  const [bestSellingMode, setBestSellingMode] = useState<"auto" | "manual">("auto");
  const [topRatedMode, setTopRatedMode] = useState<"auto" | "manual">("auto");

  // Product lists
  const [autoBestSelling, setAutoBestSelling] = useState<ProductItem[]>([]);
  const [autoTopRated, setAutoTopRated] = useState<ProductItem[]>([]);
  const [manualBestSelling, setManualBestSelling] = useState<ProductItem[]>([]);
  const [manualTopRated, setManualTopRated] = useState<ProductItem[]>([]);
  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);

  // Picker state
  const [selectedAddBestSelling, setSelectedAddBestSelling] = useState<string>("");
  const [selectedAddTopRated, setSelectedAddTopRated] = useState<string>("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/best-selling-reviews");
      if (!res.ok) throw new Error("Failed to load data");
      const data = await res.json();

      setBestSellingMode(data.config?.bestSellingMode || "auto");
      setTopRatedMode(data.config?.topRatedMode || "auto");

      setAutoBestSelling(
        (data.autoBestSelling || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          regularPrice: p.regularPrice,
          offerPrice: p.offerPrice,
          image: p.images?.[0]?.url || p.image || "/placeholder.jpg",
          groupName: p.group?.name || p.groupName || "কালেকশন",
          salesCount: p.salesCount || 0,
        }))
      );

      setAutoTopRated(
        (data.autoTopRated || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          regularPrice: p.regularPrice,
          offerPrice: p.offerPrice,
          image: p.images?.[0]?.url || p.image || "/placeholder.jpg",
          groupName: p.group?.name || p.groupName || "কালেকশন",
          avgRating: p.avgRating || 5.0,
          reviewCount: p.reviewCount || 0,
        }))
      );

      setManualBestSelling(
        (data.manualBestSelling || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          regularPrice: p.regularPrice,
          offerPrice: p.offerPrice,
          image: p.images?.[0]?.url || p.image || "/placeholder.jpg",
          groupName: p.group?.name || p.groupName || "কালেকশন",
          salesCount: p.salesCount || 0,
        }))
      );

      setManualTopRated(
        (data.manualTopRated || []).map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          regularPrice: p.regularPrice,
          offerPrice: p.offerPrice,
          image: p.images?.[0]?.url || p.image || "/placeholder.jpg",
          groupName: p.group?.name || p.groupName || "কালেকশন",
          avgRating: p.avgRating || 5.0,
          reviewCount: p.reviewCount || 0,
        }))
      );

      setAllProducts(data.allProducts || []);
    } catch (err: any) {
      console.error(err);
      setToastMessage({ type: "error", text: "তথ্য লোড করতে সমস্যা হয়েছে।" });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/best-selling-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bestSellingMode,
          manualBestSellingIds: manualBestSelling.map((p) => p.id).slice(0, 5),
          topRatedMode,
          manualTopRatedIds: manualTopRated.map((p) => p.id).slice(0, 5),
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "সংরক্ষণে ব্যর্থ হয়েছে");

      setToastMessage({ type: "success", text: "সফলভাবে সংরক্ষিত হয়েছে!" });
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err: any) {
      setToastMessage({ type: "error", text: err.message || "সংরক্ষণে ত্রুটি হয়েছে।" });
    } finally {
      setSaving(false);
    }
  };

  // Reorder helpers for Best Selling
  const moveBestSelling = (idx: number, direction: "up" | "down") => {
    const list = [...manualBestSelling];
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = temp;
    setManualBestSelling(list);
  };

  const removeBestSelling = (id: string) => {
    setManualBestSelling(manualBestSelling.filter((p) => p.id !== id));
  };

  const addBestSelling = () => {
    if (!selectedAddBestSelling) return;
    if (manualBestSelling.length >= 5) {
      alert("সর্বোচ্চ ৫টি পণ্য রাখা যাবে।");
      return;
    }
    const found = allProducts.find((p) => p.id === selectedAddBestSelling);
    if (found && !manualBestSelling.some((p) => p.id === found.id)) {
      setManualBestSelling([...manualBestSelling, found]);
      setSelectedAddBestSelling("");
    }
  };

  // Reorder helpers for Top Rated
  const moveTopRated = (idx: number, direction: "up" | "down") => {
    const list = [...manualTopRated];
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const temp = list[idx];
    list[idx] = list[targetIdx];
    list[targetIdx] = temp;
    setManualTopRated(list);
  };

  const removeTopRated = (id: string) => {
    setManualTopRated(manualTopRated.filter((p) => p.id !== id));
  };

  const addTopRated = () => {
    if (!selectedAddTopRated) return;
    if (manualTopRated.length >= 5) {
      alert("সর্বোচ্চ ৫টি পণ্য রাখা যাবে।");
      return;
    }
    const found = allProducts.find((p) => p.id === selectedAddTopRated);
    if (found && !manualTopRated.some((p) => p.id === found.id)) {
      setManualTopRated([...manualTopRated, found]);
      setSelectedAddTopRated("");
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">লোড হচ্ছে...</p>
      </div>
    );
  }

  const activeBestSellingList = bestSellingMode === "auto" ? autoBestSelling : manualBestSelling;
  const activeTopRatedList = topRatedMode === "auto" ? autoTopRated : manualTopRated;

  return (
    <div className="space-y-8 pb-16">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 border text-xs font-bold transition-all ${
            toastMessage.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/80 border-emerald-500 text-emerald-800 dark:text-emerald-200"
              : "bg-rose-50 dark:bg-rose-950/80 border-rose-500 text-rose-800 dark:text-rose-200"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Link
              href="/admin/products"
              className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>পণ্য ব্যবস্থাপনা</span>
            </Link>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Flame className="w-6 h-6 text-orange-500 fill-orange-500" />
            <span>Best Selling &amp; Review Products</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            হোমপেজে প্রদর্শিত শীর্ষ বিক্রিত ৫টি পণ্য এবং সর্বোচ্চ রেটিংপ্রাপ্ত ৫টি পণ্য স্বয়ংক্রিয় বা ম্যানুয়ালি পরিচালনা করুন।
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-glass-primary btn-3d-shine inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</span>
        </button>
      </div>

      {/* ============================================================== */}
      {/* SECTION 1: TOP 5 BEST SELLING PRODUCTS                         */}
      {/* ============================================================== */}
      <div className="bg-white dark:bg-[#0d121f] border border-slate-200/90 dark:border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-5">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
              হোমপেজ সেকশন ১
            </span>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              অধিক বিক্রিত ৫টি পণ্য (Top 5 Best Selling)
            </h2>
            <p className="text-xs text-slate-500">
              শুধুমাত্র টপ ৫টি পণ্য ক্রম অনুসারে (সিরিয়াল ১ থেকে ৫) হোমপেজে প্রদর্শিত হবে।
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setBestSellingMode("auto")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                bestSellingMode === "auto"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              স্বয়ংক্রিয় (Auto by Sales)
            </button>
            <button
              type="button"
              onClick={() => {
                setBestSellingMode("manual");
                if (manualBestSelling.length === 0) {
                  setManualBestSelling(autoBestSelling);
                }
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                bestSellingMode === "manual"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              ম্যানুয়াল নির্বাচন (Manual)
            </button>
          </div>
        </div>

        {/* Info Banner */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0" />
          <span>
            {bestSellingMode === "auto"
              ? "বর্তমানে সক্রিয়: অর্ডারের ডাটা অনুযায়ী স্বয়ংক্রিয়ভাবে শীর্ষ ৫টি বিক্রিত পণ্য র‍্যাংক হচ্ছে।"
              : "বর্তমানে সক্রিয়: আপনি নিচের তালিকা থেকে পণ্যগুলো সাজাতে, ডিলিট বা নতুন যোগ করতে পারেন (সর্বোচ্চ ৫টি)।"}
          </span>
        </div>

        {/* Add Product Dropdown (Only in Manual Mode) */}
        {bestSellingMode === "manual" && (
          <div className="flex flex-col sm:flex-row items-center gap-2.5 p-4 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40">
            <div className="flex-1 w-full">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                + তালিকায় নতুন পণ্য যুক্ত করুন (অবশিষ্ট ফাঁকা: {5 - manualBestSelling.length} টি)
              </label>
              <select
                value={selectedAddBestSelling}
                onChange={(e) => setSelectedAddBestSelling(e.target.value)}
                disabled={manualBestSelling.length >= 5}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-blue-500 disabled:opacity-50"
              >
                <option value="">-- ক্যাটালগ থেকে যেকোনো পণ্য নির্বাচন করুন --</option>
                {allProducts
                  .filter((p) => !manualBestSelling.some((m) => m.id === p.id))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatBDT(p.offerPrice || p.regularPrice)}) - {p.groupName}
                    </option>
                  ))}
              </select>
            </div>
            <button
              type="button"
              onClick={addBestSelling}
              disabled={!selectedAddBestSelling || manualBestSelling.length >= 5}
              className="sm:self-end px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>যুক্ত করুন</span>
            </button>
          </div>
        )}

        {/* Display List (Cards in Order) */}
        <div className="space-y-3">
          {activeBestSellingList.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-white/5 rounded-2xl border border-dashed border-slate-200">
              তালিকায় কোনো পণ্য পাওয়া যায়নি।
            </div>
          ) : (
            activeBestSellingList.slice(0, 5).map((prod, idx) => (
              <div
                key={prod.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-white/10 shadow-sm hover:border-blue-500/40 transition"
              >
                {/* Left: Rank & Product Details */}
                <div className="flex items-center gap-3">
                  {/* Rank Badge */}
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs font-mono shadow ${
                      idx === 0
                        ? "bg-amber-400 text-black shadow-amber-400/30 font-extrabold"
                        : idx === 1
                        ? "bg-slate-300 text-slate-900"
                        : idx === 2
                        ? "bg-amber-700 text-white"
                        : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    #{idx + 1}
                  </span>

                  {/* Thumbnail */}
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prod.image || "/placeholder.jpg"}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                      {prod.name}
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 font-medium">
                      <span className="text-blue-600 dark:text-blue-400 font-bold font-mono">
                        {formatBDT(prod.offerPrice || prod.regularPrice)}
                      </span>
                      <span>•</span>
                      <span>{prod.groupName}</span>
                      {prod.salesCount !== undefined && (
                        <>
                          <span>•</span>
                          <span className="text-orange-600 dark:text-orange-400 font-semibold">
                            {prod.salesCount} টি বিক্রি
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Manual Controls (Move Up/Down, Remove) */}
                {bestSellingMode === "manual" && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveBestSelling(idx, "up")}
                      disabled={idx === 0}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 disabled:opacity-30 transition"
                      title="উপরে নিন"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBestSelling(idx, "down")}
                      disabled={idx === manualBestSelling.length - 1}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 disabled:opacity-30 transition"
                      title="নিচে নিন"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeBestSelling(prod.id)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                      title="তালিকা থেকে বাদ দিন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION 2: TOP 5 HIGHEST RATED / REVIEWED PRODUCTS             */}
      {/* ============================================================== */}
      <div className="bg-white dark:bg-[#0d121f] border border-slate-200/90 dark:border-white/10 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-5">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              হোমপেজ সেকশন ২
            </span>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              সর্বোচ্চ রেটিংপ্রাপ্ত ৫টি পণ্য (Top 5 Highest Rated)
            </h2>
            <p className="text-xs text-slate-500">
              গ্রাহকদের রিভিউ ও স্টার রেটিং অনুসারে শীর্ষ ৫টি পণ্য সিরিয়াল অনুসারে হোমপেজে আসবে।
            </p>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/10 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setTopRatedMode("auto")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                topRatedMode === "auto"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              স্বয়ংক্রিয় (Auto by Rating)
            </button>
            <button
              type="button"
              onClick={() => {
                setTopRatedMode("manual");
                if (manualTopRated.length === 0) {
                  setManualTopRated(autoTopRated);
                }
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                topRatedMode === "manual"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
              }`}
            >
              ম্যানুয়াল নির্বাচন (Manual)
            </button>
          </div>
        </div>

        {/* Info Banner */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2.5">
          <Star className="w-4 h-4 text-amber-500 fill-amber-500 flex-shrink-0" />
          <span>
            {topRatedMode === "auto"
              ? "বর্তমানে সক্রিয়: গ্রাহক রিভিউ ও স্টার রেটিং (★ ৫.০, ★ ৪.৯...) অনুযায়ী শীর্ষ ৫টি পণ্য সিরিয়ালি নির্বাচিত হচ্ছে।"
              : "বর্তমানে সক্রিয়: আপনি নিচের তালিকা থেকে পণ্যগুলো সাজাতে, ডিলিট বা নতুন যোগ করতে পারেন (সর্বোচ্চ ৫টি)।"}
          </span>
        </div>

        {/* Add Product Dropdown (Only in Manual Mode) */}
        {topRatedMode === "manual" && (
          <div className="flex flex-col sm:flex-row items-center gap-2.5 p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40">
            <div className="flex-1 w-full">
              <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                + তালিকায় নতুন পণ্য যুক্ত করুন (অবশিষ্ট ফাঁকা: {5 - manualTopRated.length} টি)
              </label>
              <select
                value={selectedAddTopRated}
                onChange={(e) => setSelectedAddTopRated(e.target.value)}
                disabled={manualTopRated.length >= 5}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/10 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-blue-500 disabled:opacity-50"
              >
                <option value="">-- ক্যাটালগ থেকে যেকোনো পণ্য নির্বাচন করুন --</option>
                {allProducts
                  .filter((p) => !manualTopRated.some((m) => m.id === p.id))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatBDT(p.offerPrice || p.regularPrice)}) - {p.groupName}
                    </option>
                  ))}
              </select>
            </div>
            <button
              type="button"
              onClick={addTopRated}
              disabled={!selectedAddTopRated || manualTopRated.length >= 5}
              className="sm:self-end px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md disabled:opacity-50 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>যুক্ত করুন</span>
            </button>
          </div>
        )}

        {/* Display List (Cards in Order) */}
        <div className="space-y-3">
          {activeTopRatedList.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 dark:bg-white/5 rounded-2xl border border-dashed border-slate-200">
              তালিকায় কোনো পণ্য পাওয়া যায়নি।
            </div>
          ) : (
            activeTopRatedList.slice(0, 5).map((prod, idx) => (
              <div
                key={prod.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-white/10 shadow-sm hover:border-amber-500/40 transition"
              >
                {/* Left: Rank & Product Details */}
                <div className="flex items-center gap-3">
                  {/* Rank Badge */}
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs font-mono shadow ${
                      idx === 0
                        ? "bg-amber-400 text-black shadow-amber-400/30 font-extrabold"
                        : idx === 1
                        ? "bg-slate-300 text-slate-900"
                        : idx === 2
                        ? "bg-amber-700 text-white"
                        : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    #{idx + 1}
                  </span>

                  {/* Thumbnail */}
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/10 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prod.image || "/placeholder.jpg"}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                      {prod.name}
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 font-medium">
                      <span className="text-blue-600 dark:text-blue-400 font-bold font-mono">
                        {formatBDT(prod.offerPrice || prod.regularPrice)}
                      </span>
                      <span>•</span>
                      <span>{prod.groupName}</span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                        <Star className="w-3 h-3 fill-amber-400" />
                        <span>{prod.avgRating || 5.0}</span>
                        <span className="text-slate-400 text-[10px]">
                          ({prod.reviewCount || 0} রিভিউ)
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Manual Controls (Move Up/Down, Remove) */}
                {topRatedMode === "manual" && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveTopRated(idx, "up")}
                      disabled={idx === 0}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 disabled:opacity-30 transition"
                      title="উপরে নিন"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveTopRated(idx, "down")}
                      disabled={idx === manualTopRated.length - 1}
                      className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 disabled:opacity-30 transition"
                      title="নিচে নিন"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTopRated(prod.id)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                      title="তালিকা থেকে বাদ দিন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Save Button at the Bottom */}
      <div className="flex items-center justify-end pt-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-glass-primary btn-3d-shine inline-flex items-center gap-2 px-8 py-3 rounded-2xl text-white font-bold text-xs sm:text-sm shadow-xl shadow-blue-600/30 transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "সংরক্ষণ হচ্ছে..." : "পরিবর্তন সংরক্ষণ করুন"}</span>
        </button>
      </div>
    </div>
  );
}
