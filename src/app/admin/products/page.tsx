"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatBDT } from "@/lib/format";
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Package,
  Layers,
  AlertTriangle,
  RefreshCw,
  Power,
  ChevronRight,
} from "lucide-react";

interface AdminProductItem {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  fabric: string | null;
  regularPrice: number;
  offerPrice: number | null;
  actualPurchaseCost: number;
  availableStock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  group?: { id: string; name: string } | null;
  images: Array<{ url: string }>;
  colors: string[];
  sizes: string[];
  variants: Array<{ id: string; sku: string; color: string; size: string; stockQuantity: number; isAvailable: boolean }>;
}

function ProductsListContent() {
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [groups, setGroups] = useState<Array<{ id: string; name: string; slug: string }>>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [selectedGroup, setSelectedGroup] = useState(searchParams.get("group") || "all");
  const [stockStatus, setStockStatus] = useState("all");

  // Delete modal state
  const [deletingProduct, setDeletingProduct] = useState<AdminProductItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Load groups for filter
  useEffect(() => {
    fetch("/api/groups?all=true")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.groups) setGroups(data.groups);
      })
      .catch(() => {});
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (selectedGroup && selectedGroup !== "all") params.set("group", selectedGroup);
      if (stockStatus && stockStatus !== "all") params.set("stock", stockStatus);
      params.set("availableOnly", "false"); // Admin sees all products

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [query, selectedGroup, stockStatus]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Handle Availability Toggle (Section 6.2: Product Availability ON/OFF Toggle)
  const handleToggleAvailability = async (productId: string, currentStatus: boolean) => {
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !currentStatus }),
      });

      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? { ...p, isAvailable: !currentStatus } : p))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Safe delete product (Section 6.2)
  const handleDeleteProduct = async () => {
    if (!deletingProduct) return;
    setDeleteLoading(true);

    try {
      const res = await fetch(`/api/products/${deletingProduct.id}`, { method: "DELETE" });
      if (res.ok) {
        setDeletingProduct(null);
        loadProducts();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header with Plus Button & Group Management Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div>
          <span className="text-xs text-emerald-400 font-semibold uppercase tracking-widest">
            ইনভেন্টরি ও ক্যাটালগ
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-1 flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-400" />
            Product Management (পণ্য ব্যবস্থাপনা)
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            পণ্য তৈরি, ভ্যারিয়েন্ট, ক্রয়মূল্য, বিক্রয়মূল্য ও লাইভ স্টক পরিচালনা
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/groups"
            className="px-3.5 py-2.5 bg-[#111111] hover:bg-[#181818] border border-[#292929] text-[#A1A1AA] hover:text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>গ্রুপ ব্যবস্থাপনা</span>
          </Link>

          {/* Plus (+) icon button per Section 6.2 */}
          <Link
            href="/admin/products/new"
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl transition flex items-center gap-2 shadow-lg"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>নতুন পণ্য যোগ করুন (+)</span>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar (Section 6.2) */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Text Search */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="পণ্যের নাম, বিক্রয়মূল্য, কালার, সাইজ, ফেব্রিক বা SKU দিয়ে সার্চ করুন..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-[#71717A] focus:outline-none"
            />
            <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Stock status filter */}
          <select
            value={stockStatus}
            onChange={(e) => setStockStatus(e.target.value)}
            className="bg-[#181818] border border-[#292929] text-xs text-white rounded-xl py-2.5 px-3 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">সব স্টক স্ট্যাটাস</option>
            <option value="in_stock">স্টকে আছে (In Stock)</option>
            <option value="low_stock">লো স্টক (Low Stock &le; 5)</option>
            <option value="out_of_stock">স্টক আউট (0 Stock)</option>
          </select>

          <button
            onClick={loadProducts}
            className="p-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-[#A1A1AA] hover:text-white rounded-xl"
            title="রিফ্রেশ"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Group Badges (Section 6.2: Group Filter: All, প্রতিটি আলাদা Group, Standalone Products) */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#181818]">
          <span className="text-[11px] text-[#71717A] font-semibold mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" /> গ্রুপ ফিল্টার:
          </span>

          <button
            onClick={() => setSelectedGroup("all")}
            className={`px-3 py-1 rounded-full text-xs transition ${
              selectedGroup === "all"
                ? "bg-white text-black font-bold"
                : "bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#292929]"
            }`}
          >
            All (সব পণ্য)
          </button>

          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g.id)}
              className={`px-3 py-1 rounded-full text-xs transition ${
                selectedGroup === g.id
                  ? "bg-white text-black font-bold"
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
                ? "bg-white text-black font-bold"
                : "bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#292929]"
            }`}
          >
            Standalone Products (গ্রুপহীন)
          </button>
        </div>
      </div>

      {/* Products Table */}
      {loading ? (
        <div className="py-20 text-center text-[#A1A1AA]">লোড হচ্ছে...</div>
      ) : products.length > 0 ? (
        <div className="bg-[#111111] border border-[#292929] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181818] border-b border-[#292929] text-[#A1A1AA] uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3.5 px-4">পণ্য</th>
                  <th className="py-3.5 px-4">গ্রুপ</th>
                  <th className="py-3.5 px-4">বিক্রয়মূল্য (Regular/Offer)</th>
                  <th className="py-3.5 px-4 text-emerald-400">ক্রয়মূল্য (Cost)</th>
                  <th className="py-3.5 px-4">স্টক পরিমাণ</th>
                  <th className="py-3.5 px-4">উপলব্ধতা (Availability)</th>
                  <th className="py-3.5 px-4 text-right">কার্যক্রম</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818] text-[#E4E4E7]">
                {products.map((p) => {
                  const mainImg = p.images[0]?.url || "/placeholder.jpg";
                  const hasOffer = p.offerPrice !== null && p.offerPrice !== undefined && p.offerPrice < p.regularPrice;

                  return (
                    <tr key={p.id} className="hover:bg-[#181818]/60 transition">
                      {/* Product Thumbnail & Details */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={mainImg}
                            alt={p.name}
                            className="w-12 h-16 object-cover object-top rounded-lg bg-[#181818] border border-[#292929] flex-shrink-0"
                          />
                          <div className="space-y-0.5 max-w-[200px]">
                            <p className="font-bold text-white line-clamp-1">{p.name}</p>
                            <p className="text-[11px] text-[#71717A] font-mono">SKU: {p.sku || "N/A"}</p>
                            <div className="flex flex-wrap gap-1 text-[10px] text-[#A1A1AA]">
                              {p.sizes.slice(0, 3).join(", ")}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Group */}
                      <td className="py-3.5 px-4">
                        {p.group ? (
                          <span className="text-white font-medium">{p.group.name}</span>
                        ) : (
                          <span className="text-[11px] text-[#71717A] italic">Standalone</span>
                        )}
                      </td>

                      {/* Selling Price */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-white block">
                            {formatBDT(hasOffer ? p.offerPrice : p.regularPrice)}
                          </span>
                          {hasOffer && (
                            <span className="text-[10px] text-[#71717A] line-through block">
                              {formatBDT(p.regularPrice)}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Purchase Cost (Strictly Admin only per Section 6.2 & 16) */}
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                        {formatBDT(p.actualPurchaseCost)}
                      </td>

                      {/* Stock Quantity */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <span className={`font-mono font-bold ${
                            p.availableStock === 0
                              ? "text-red-400"
                              : p.availableStock <= 5
                              ? "text-amber-400"
                              : "text-white"
                          }`}>
                            {p.availableStock} টি
                          </span>
                          {p.availableStock === 0 && (
                            <span className="text-[10px] text-red-400 block font-semibold">স্টক আউট</span>
                          )}
                        </div>
                      </td>

                      {/* Availability ON/OFF Toggle (Section 6.2) */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleAvailability(p.id, p.isAvailable)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition flex items-center gap-1.5 ${
                            p.isAvailable
                              ? "bg-emerald-950/80 text-emerald-300 border border-emerald-700"
                              : "bg-[#181818] text-[#71717A] border border-[#292929]"
                          }`}
                        >
                          <Power className="w-3 h-3" />
                          <span>{p.isAvailable ? "Available (ON)" : "Unavailable (OFF)"}</span>
                        </button>
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className="p-2 text-[#A1A1AA] hover:text-white bg-[#181818] hover:bg-[#222222] border border-[#292929] rounded-lg transition"
                            title="সম্পাদনা করুন"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => setDeletingProduct(p)}
                            className="p-2 text-[#71717A] hover:text-red-400 bg-[#181818] hover:bg-red-950/30 border border-[#292929] rounded-lg transition"
                            title="মুছে ফেলুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <Package className="w-12 h-12 text-[#3f3f46] mx-auto" />
          <h2 className="text-lg font-bold text-white">কোনো পণ্য পাওয়া যায়নি</h2>
          <p className="text-xs text-[#71717A]">
            ফিল্টারের সাথে মেলে এমন কোনো পণ্য নেই অথবা এখনো কোনো পণ্য যোগ করা হয়নি।
          </p>
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 text-black font-bold text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন পণ্য তৈরি করুন</span>
          </Link>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL (Section 6.2) */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-white">
                &apos;{deletingProduct.name}&apos; ডিলিট করতে চান?
              </h3>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Section 6.2 এর নিয়ম অনুযায়ী, কোনো পণ্য অতীতে কোনো অর্ডারের অংশ হয়ে থাকলে পুরোনো অর্ডার ইতিহাস ও লাভ অক্ষত রাখতে পণ্যটি সরাসরি ডিলিট করার পরিবর্তে ওয়েবসাইট থেকে সম্পূর্ণ নিরাপদভাবে Deactivate (স্টক আউট ও অপ্রকাশিত) করা হবে।
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeletingProduct(null)}
                disabled={deleteLoading}
                className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl"
              >
                বাতিল
              </button>
              <button
                onClick={handleDeleteProduct}
                disabled={deleteLoading}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-xs font-bold text-white rounded-xl transition disabled:opacity-50"
              >
                {deleteLoading ? "প্রক্রিয়াকরণ হচ্ছে..." : "হ্যাঁ, ডিলিট / ডিঅ্যাক্টিভেট করুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-white">লোড হচ্ছে...</div>}>
      <ProductsListContent />
    </Suspense>
  );
}
