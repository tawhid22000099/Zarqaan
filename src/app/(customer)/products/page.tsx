"use client";

import { useState, useEffect, useCallback } from "react";
import ProductCard, { ProductCardProps } from "@/components/customer/ProductCard";
import { Search, Filter, SlidersHorizontal, RefreshCw } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

function ProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<ProductCardProps[]>([]);
  const [groups, setGroups] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [loading, setLoading] = useState(true);

  // Filters state initialized from URL params
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [selectedGroup, setSelectedGroup] = useState(searchParams.get("group") || "all");
  const [selectedSort, setSelectedSort] = useState(searchParams.get("sort") || "newest");
  const [stockFilter, setStockFilter] = useState(searchParams.get("stock") || "all");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Load active groups for filter
  useEffect(() => {
    fetch("/api/groups")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.groups) {
          setGroups(data.groups);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch filtered products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (selectedGroup && selectedGroup !== "all") params.set("group", selectedGroup);
      if (selectedSort) params.set("sort", selectedSort);
      if (stockFilter && stockFilter !== "all") params.set("stock", stockFilter);

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error("Failed to load products", err);
    } finally {
      setLoading(false);
    }
  }, [query, selectedGroup, selectedSort, stockFilter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
    // Update URL
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (selectedGroup !== "all") params.set("group", selectedGroup);
    router.replace(`/products?${params.toString()}`);
  };

  const handleResetFilters = () => {
    setQuery("");
    setSelectedGroup("all");
    setSelectedSort("newest");
    setStockFilter("all");
    router.replace("/products");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Page Title */}
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-white tracking-tight">
          সকল প্রিমিয়াম পোশাক
        </h1>
        <p className="text-xs sm:text-sm text-[#A1A1AA]">
          ZARQAAN এর রাজকীয় পাঞ্জাবি, এক্সিকিউটিভ শার্ট এবং অন্যান্য ফ্যাশন সম্ভার
        </p>
      </div>

      {/* Top Filter Bar */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-4 space-y-4">
        {/* Search input + Mobile Filter Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <input
              type="text"
              placeholder="নাম, কালার, সাইজ, ফেব্রিক বা বিবরণ দিয়ে খুঁজুন..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-4 pr-11 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none transition"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 p-2 text-[#A1A1AA] hover:text-white"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="bg-[#181818] border border-[#292929] text-xs text-white rounded-xl py-2.5 px-3 focus:outline-none focus:border-emerald-500"
            >
              <option value="newest">সর্বশেষ নতুন (Newest)</option>
              <option value="price_asc">মূল্য: কম থেকে বেশি</option>
              <option value="price_desc">মূল্য: বেশি থেকে কম</option>
              <option value="name">নাম অনুযায়ী (A-Z)</option>
              <option value="featured">ফিচার্ড আইটেম</option>
            </select>

            {/* Mobile Filter Button */}
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="sm:hidden p-2.5 bg-[#181818] border border-[#292929] rounded-xl text-white"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Group Badges (Section 6.2 & 10.3) */}
        <div className={`sm:flex flex-wrap items-center gap-2 pt-2 border-t border-[#181818] ${mobileFilterOpen ? "block" : "hidden sm:flex"}`}>
          <span className="text-[11px] text-[#71717A] font-medium mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> গ্রুপ:
          </span>

          <button
            onClick={() => setSelectedGroup("all")}
            className={`px-3 py-1 rounded-full text-xs transition ${
              selectedGroup === "all"
                ? "bg-white text-black font-semibold"
                : "bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#292929]"
            }`}
          >
            All (সবগুলো)
          </button>

          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g.slug)}
              className={`px-3 py-1 rounded-full text-xs transition ${
                selectedGroup === g.slug
                  ? "bg-white text-black font-semibold"
                  : "bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#292929]"
              }`}
            >
              {g.name}
            </button>
          ))}

          <button
            onClick={() => setSelectedGroup("standalone")}
            className={`px-3 py-1 rounded-full text-xs transition ${
              selectedGroup === "standalone"
                ? "bg-white text-black font-semibold"
                : "bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#292929]"
            }`}
          >
            স্ট্যান্ডঅ্যালোন (Standalone)
          </button>

          {/* Reset button if filtered */}
          {(query || selectedGroup !== "all" || stockFilter !== "all") && (
            <button
              onClick={handleResetFilters}
              className="ml-auto text-xs text-red-400 hover:text-red-300 flex items-center gap-1 py-1"
            >
              <RefreshCw className="w-3 h-3" /> রিসেট
            </button>
          )}
        </div>
      </div>

      {/* Product Results */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="aspect-[3/4] rounded-xl bg-[#111111] border border-[#292929] animate-pulse"
            />
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="space-y-4">
          <p className="text-xs text-[#71717A]">
            মোট <span className="text-white font-medium">{products.length}</span> টি পোশাক পাওয়া গেছে
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} {...p} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <Search className="w-12 h-12 text-[#3f3f46] mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-medium text-white">
              কোনো ফলাফল খুঁজে পাওয়া যায়নি
            </h3>
            <p className="text-xs sm:text-sm text-[#71717A] max-w-md mx-auto">
              আপনার দেওয়া ফিল্টার বা কিওয়ার্ড অনুযায়ী কোনো পোশাক মেলেনি। অন্য শব্দ দিয়ে চেষ্টা করুন অথবা ফিল্টার রিসেট করুন।
            </p>
          </div>
          <button
            onClick={handleResetFilters}
            className="px-5 py-2 rounded-full bg-white text-black text-xs font-semibold hover:bg-[#E4E4E7] transition"
          >
            সকল ফিল্টার মুছুন
          </button>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-white">লোড হচ্ছে...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
