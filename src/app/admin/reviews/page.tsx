"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Star,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  Plus,
  RefreshCw,
  Search,
  MessageSquare,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

interface AdminReviewItem {
  id: string;
  rating: number;
  comment: string;
  mediaUrls: string[];
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  isHidden: boolean;
  createdAt: string;
  customerName: string;
  productName?: string;
  productSlug?: string;
  productId: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  // Delete modal state
  const [deletingReview, setDeletingReview] = useState<AdminReviewItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);
  const [deleteAllLoading, setDeleteAllLoading] = useState(false);

  // Create review modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProductId, setNewProductId] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [newReviewerName, setNewReviewerName] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reviews");
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();

    // Load products list for dropdown
    fetch("/api/products?availableOnly=false")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products) {
          setProducts(data.products.map((p: { id: string; name: string }) => ({ id: p.id, name: p.name })));
        }
      })
      .catch(() => {});
  }, [loadReviews]);

  const handleToggleHide = async (review: AdminReviewItem) => {
    try {
      const nextHiddenState = !review.isHidden;
      const res = await fetch("/api/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId: review.id, isHidden: nextHiddenState }),
      });
      if (res.ok) {
        setReviews((prev) =>
          prev.map((r) => (r.id === review.id ? { ...r, isHidden: nextHiddenState } : r))
        );
        showToast(nextHiddenState ? "রিভিউ ওয়েবসাইট থেকে লুকানো হয়েছে (Hidden)!" : "রিভিউ ওয়েবসাইটে দৃশ্যমান করা হয়েছে (Visible)!");
      } else {
        const errData = await res.json().catch(() => null);
        showToast(errData?.error || "হাইড স্ট্যাটাস পরিবর্তন করতে সমস্যা হয়েছে");
      }
    } catch (err) {
      console.error(err);
      showToast("নেটওয়ার্ক সমস্যা: আবার চেষ্টা করুন");
    }
  };

  const handleToggleApprove = async (review: AdminReviewItem) => {
    try {
      const res = await fetch("/api/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId: review.id, isApproved: !review.isApproved }),
      });
      if (res.ok) {
        setReviews((prev) =>
          prev.map((r) => (r.id === review.id ? { ...r, isApproved: !review.isApproved } : r))
        );
        showToast(review.isApproved ? "রিভিউ অনুমোদন বাতিল করা হয়েছে" : "রিভিউ অনুমোদন করা হয়েছে");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReview = async () => {
    if (!deletingReview) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/reviews?id=${deletingReview.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== deletingReview.id));
        setDeletingReview(null);
        showToast("রেটিং ও রিভিউ সফলভাবে মুছে ফেলা হয়েছে!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteAll = async () => {
    setDeleteAllLoading(true);
    try {
      const res = await fetch("/api/reviews?all=true", { method: "DELETE" });
      if (res.ok) {
        setReviews([]);
        setConfirmDeleteAll(false);
        showToast("সকল রেটিং ও রিভিউ সফলভাবে মুছে ফেলা হয়েছে!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteAllLoading(false);
    }
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductId || !newComment.trim()) return;

    setCreateLoading(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: newProductId,
          rating: newRating,
          comment: newComment.trim(),
          reviewerName: newReviewerName.trim() || "Verified Buyer",
          isVerified: true,
        }),
      });

      if (res.ok) {
        setShowAddModal(false);
        setNewComment("");
        setNewReviewerName("");
        loadReviews();
        showToast("নতুন রিভিউ সফলভাবে যুক্ত করা হয়েছে!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCreateLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const filteredReviews = reviews.filter((r) => {
    const matchesQuery =
      (r.customerName && r.customerName.toLowerCase().includes(query.toLowerCase())) ||
      (r.productName && r.productName.toLowerCase().includes(query.toLowerCase())) ||
      (r.comment && r.comment.toLowerCase().includes(query.toLowerCase()));

    if (!matchesQuery) return false;
    if (ratingFilter === "all") return true;
    return r.rating === parseInt(ratingFilter, 10);
  });

  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-blue-600 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-blue-400" />
            কাস্টমার রিভিউ ও রেটিং ব্যবস্থাপনা
          </h1>
          <p className="text-xs text-[#71717A]">
            গ্রাহকদের সকল প্রোডাক্ট রিভিউ পর্যবেক্ষণ, অনুমোদন ও মুছে ফেলার নিয়ন্ত্রণ
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {reviews.length > 0 && (
            <button
              onClick={() => setConfirmDeleteAll(true)}
              className="px-3.5 py-2 bg-rose-950/40 hover:bg-rose-950/70 border border-rose-800/60 text-rose-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5"
              title="ওয়েবসাইট থেকে সব রিভিউ একসাথে ডিলিট করুন"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>সকল রিভিউ মুছুন</span>
            </button>
          )}

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-lg shadow-blue-600/30"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন রিভিউ যোগ করুন</span>
          </button>

          <button
            onClick={loadReviews}
            className="p-2 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-[#A1A1AA] hover:text-white rounded-xl transition"
            title="রিফ্রেশ"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#111111] border border-[#242424] p-4 rounded-xl space-y-1">
          <span className="text-xs text-[#A1A1AA]">মোট রিভিউ সংখ্যা</span>
          <div className="text-2xl font-bold text-white">{totalReviews} টি</div>
        </div>

        <div className="bg-[#111111] border border-[#242424] p-4 rounded-xl space-y-1">
          <span className="text-xs text-amber-400 font-semibold flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400" /> গড় রেটিং স্কোর
          </span>
          <div className="text-2xl font-extrabold text-white">{avgRating} / 5.0</div>
        </div>

        <div className="bg-[#111111] border border-[#242424] p-4 rounded-xl space-y-1">
          <span className="text-xs text-emerald-400 font-semibold">অনুমোদিত রিভিউ</span>
          <div className="text-2xl font-bold text-white">
            {reviews.filter((r) => r.isApproved && !r.isHidden).length} টি
          </div>
        </div>

        <div className="bg-[#111111] border border-[#242424] p-4 rounded-xl space-y-1">
          <span className="text-xs text-zinc-400">লুকানো / অপ্রকাশিত</span>
          <div className="text-2xl font-bold text-white">
            {reviews.filter((r) => r.isHidden || !r.isApproved).length} টি
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-[#111111] border border-[#242424] rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full sm:w-auto">
          <input
            type="text"
            placeholder="কাস্টমার নাম, পণ্যের নাম বা রিভিউর টেক্সট দিয়ে সার্চ করুন..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#181818] border border-[#292929] focus:border-blue-500 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-[#71717A] focus:outline-none"
          />
          <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-[#71717A] whitespace-nowrap">রেটিং ফিল্টার:</span>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="bg-[#181818] border border-[#292929] text-xs text-white rounded-xl py-2 px-3 focus:outline-none focus:border-blue-500"
          >
            <option value="all">সকল রেটিং (1-5)</option>
            <option value="5">৫ স্টার (★★★★★)</option>
            <option value="4">৪ স্টার (★★★★☆)</option>
            <option value="3">৩ স্টার (★★★☆☆)</option>
            <option value="2">২ স্টার (★★☆☆☆)</option>
            <option value="1">১ স্টার (★☆☆☆☆)</option>
          </select>
        </div>
      </div>

      {/* Reviews Table */}
      {loading ? (
        <div className="py-20 text-center text-[#A1A1AA]">রিভিউ লোড হচ্ছে...</div>
      ) : filteredReviews.length > 0 ? (
        <div className="bg-[#111111] border border-[#242424] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181818] border-b border-[#292929] text-[#A1A1AA] uppercase font-semibold">
                <tr>
                  <th className="py-3.5 px-4">পণ্য</th>
                  <th className="py-3.5 px-4">গ্রাহক</th>
                  <th className="py-3.5 px-4">রেটিং</th>
                  <th className="py-3.5 px-4">মন্তব্য (Comment)</th>
                  <th className="py-3.5 px-4">তারিখ</th>
                  <th className="py-3.5 px-4">অবস্থা</th>
                  <th className="py-3.5 px-4 text-right">কার্যক্রম (Action)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818] text-[#E4E4E7]">
                {filteredReviews.map((r) => (
                  <tr key={r.id} className="hover:bg-[#181818]/50 transition">
                    <td className="py-3.5 px-4">
                      {r.productSlug ? (
                        <Link
                          href={`/products/${r.productSlug}`}
                          target="_blank"
                          className="font-bold text-white hover:text-blue-400 transition line-clamp-1 max-w-[180px]"
                        >
                          {r.productName || "পণ্য"}
                        </Link>
                      ) : (
                        <span className="font-bold text-white">{r.productName || "পণ্য"}</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <span className="font-medium text-white block">{r.customerName}</span>
                        {r.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-blue-400 font-medium">
                            <ShieldCheck className="w-3 h-3" /> ভেরিফায়েড
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < r.rating ? "fill-amber-400 text-amber-400" : "text-[#292929]"
                            }`}
                          />
                        ))}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <p className="text-xs text-[#A1A1AA] line-clamp-2 italic leading-relaxed">
                        &quot;{r.comment}&quot;
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-[#71717A] text-[11px] whitespace-nowrap">
                      {new Date(r.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.isHidden
                            ? "bg-zinc-800 text-zinc-400"
                            : r.isApproved
                            ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                            : "bg-amber-950 text-amber-300 border border-amber-800"
                        }`}
                      >
                        {r.isHidden ? "লুকানো" : r.isApproved ? "প্রকাশিত" : "পেন্ডিং"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Toggle Hide */}
                        <button
                          onClick={() => handleToggleHide(r)}
                          className={`p-1.5 rounded-lg border transition ${
                            r.isHidden
                              ? "bg-blue-950/60 border-blue-700 text-blue-300"
                              : "bg-[#181818] border-[#292929] text-[#71717A] hover:text-white"
                          }`}
                          title={r.isHidden ? "দৃশ্যমান করুন" : "লুকিয়ে রাখুন"}
                        >
                          {r.isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>

                        {/* Toggle Approve */}
                        <button
                          onClick={() => handleToggleApprove(r)}
                          className={`p-1.5 rounded-lg border transition ${
                            r.isApproved
                              ? "bg-emerald-950/60 border-emerald-700 text-emerald-300"
                              : "bg-[#181818] border-[#292929] text-[#71717A] hover:text-white"
                          }`}
                          title={r.isApproved ? "অনুমোদন বাতিল করুন" : "অনুমোদন করুন"}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>

                        {/* Permanent Delete Button per User Request */}
                        <button
                          onClick={() => setDeletingReview(r)}
                          className="p-1.5 bg-[#181818] hover:bg-rose-950/40 border border-[#292929] text-[#71717A] hover:text-rose-400 rounded-lg transition"
                          title="রেটিং মুছে ফেলুন (Delete)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-[#111111] border border-[#242424] rounded-2xl p-6 space-y-3">
          <MessageSquare className="w-12 h-12 text-[#3f3f46] mx-auto" />
          <h2 className="text-base font-bold text-white">কোনো রিভিউ পাওয়া যায়নি</h2>
          <p className="text-xs text-[#71717A]">
            বর্তমানে কোনো রিভিউ নেই অথবা ফিল্টারের সাথে মিলছে না।
          </p>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingReview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-serif font-bold text-base text-white">
                রেটিং ও রিভিউ মুছে ফেলতে নিশ্চিত করুন
              </h3>
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              আপনি কি নিশ্চিতভাবে{" "}
              <strong className="text-white">&quot;{deletingReview.customerName}&quot;</strong> এর{" "}
              <strong className="text-amber-400">{deletingReview.rating}★ রেটিং</strong> মুছে ফেলতে
              চান? এটি ওয়েবসাইট থেকে স্থায়ীভাবে ডিলিট হয়ে যাবে।
            </p>
            <div className="p-3 bg-[#181818] rounded-xl text-xs text-zinc-300 italic border border-[#242424]">
              &quot;{deletingReview.comment}&quot;
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingReview(null)}
                className="px-4 py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white bg-[#181818] hover:bg-[#222222] border border-[#292929] transition"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleDeleteReview}
                disabled={deleteLoading}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 disabled:opacity-50"
              >
                {deleteLoading ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, মুছে ফেলুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE ALL CONFIRMATION MODAL */}
      {confirmDeleteAll && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-rose-900/60 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-500">
              <AlertTriangle className="w-7 h-7 flex-shrink-0" />
              <h3 className="font-serif font-bold text-base text-white">
                সকল রিভিউ মুছে ফেলতে নিশ্চিত করুন
              </h3>
            </div>
            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              আপনি কি নিশ্চিতভাবে ওয়েবসাইটের <strong className="text-rose-400">সকল ({reviews.length}টি) রেটিং ও রিভিউ</strong> চিরতরে মুছে ফেলতে চান? এটি আর ফিরিয়ে আনা সম্ভব হবে না।
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteAll(false)}
                className="px-4 py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white bg-[#181818] hover:bg-[#222222] border border-[#292929] transition"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleDeleteAll}
                disabled={deleteAllLoading}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 transition shadow-lg shadow-rose-600/30 disabled:opacity-50"
              >
                {deleteAllLoading ? "মুছে ফেলা হচ্ছে..." : "হ্যাঁ, সবগুলো মুছুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE REVIEW MODAL (Admin Manual Testimonial Entry) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-[#181818]">
              <h3 className="font-serif font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-400" />
                নতুন রেটিং বা রিভিউ যোগ করুন
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-[#71717A] hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReview} className="space-y-4">
              {/* Product Select */}
              <div className="space-y-1">
                <label className="text-xs text-[#A1A1AA] font-medium block">
                  পণ্য নির্বাচন করুন *
                </label>
                <select
                  required
                  value={newProductId}
                  onChange={(e) => setNewProductId(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">পণ্য বেছে নিন...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Reviewer Name */}
              <div className="space-y-1">
                <label className="text-xs text-[#A1A1AA] font-medium block">
                  গ্রাহকের নাম (Reviewer Name)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: তানভীর আহমেদ"
                  value={newReviewerName}
                  onChange={(e) => setNewReviewerName(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Rating Select */}
              <div className="space-y-1">
                <label className="text-xs text-[#A1A1AA] font-medium block">রেটিং (১ - ৫) *</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className={`p-2 rounded-lg border transition ${
                        newRating >= star
                          ? "bg-amber-500/20 border-amber-500/40 text-amber-400"
                          : "bg-[#181818] border-[#292929] text-zinc-600"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${newRating >= star ? "fill-amber-400" : ""}`} />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-white ml-2">{newRating} স্টার</span>
                </div>
              </div>

              {/* Comment text */}
              <div className="space-y-1">
                <label className="text-xs text-[#A1A1AA] font-medium block">
                  রিভিউ মন্তব্য (Customer Comment) *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="গ্রাহকের অভিজ্ঞতা বা পণ্যের গুণগত মান সম্পর্কে মন্তব্য..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A1A1AA] hover:text-white bg-[#181818] hover:bg-[#222222] border border-[#292929] transition"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 transition shadow-lg shadow-blue-600/30 disabled:opacity-50"
                >
                  {createLoading ? "যুক্ত হচ্ছে..." : "রিভিউ সংরক্ষণ করুন"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
