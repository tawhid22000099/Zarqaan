"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatBDT, formatDhakaDateOnly } from "@/lib/format";
import {
  Package,
  Search,
  Filter,
  Eye,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  AlertCircle,
} from "lucide-react";

interface AdminOrderItem {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  createdAt: string;
  status: string;
  customerFacingStatus: string;
  totalAmount: number;
  items: Array<{
    id: string;
    productName: string;
    productImage?: string | null;
    quantity: number;
    color?: string | null;
    size?: string | null;
    groupName?: string | null;
  }>;
}

function OrdersListContent() {
  const searchParams = useSearchParams();

  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "ALL");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("search", query.trim());
      if (statusFilter && statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/orders?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <div className="space-y-8 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div>
          <span className="text-xs text-emerald-400 font-semibold uppercase tracking-widest">
            অর্ডার ও ডেলিভারি ব্যবস্থাপনা
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-1 flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-400" />
            My Orders (অর্ডারসমূহ)
          </h1>
          <p className="text-xs text-[#71717A] mt-0.5">
            সকল অর্ডারের তালিকা, স্ট্যাটাস পরিবর্তন ও পার্সেল ট্র্যাকিং
          </p>
        </div>

        <button
          onClick={loadOrders}
          className="p-2.5 bg-[#111111] hover:bg-[#181818] border border-[#292929] text-[#A1A1AA] hover:text-white rounded-xl transition self-start sm:self-auto flex items-center gap-2 text-xs"
        >
          <RefreshCw className="w-4 h-4" />
          <span>রিফ্রেশ করুন</span>
        </button>
      </div>

      {/* Filter and Search Bar (Section 7) */}
      <div className="bg-[#111111] border border-[#292929] rounded-2xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Order ID, Customer Name, Phone Number বা পণ্যের নাম দিয়ে খুঁজুন..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-[#71717A] focus:outline-none"
            />
            <Search className="w-4 h-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* Status Filter Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#181818] border border-[#292929] text-xs text-white rounded-xl py-2.5 px-3 focus:outline-none focus:border-emerald-500"
          >
            <option value="ALL">সকল স্ট্যাটাস (All Orders)</option>
            <option value="PENDING">Pending (অপেক্ষমাণ)</option>
            <option value="READY_FOR_DISPATCH">Ready for Dispatch (পার্সেল প্রস্তুত)</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery (ডেলিভারির পথে)</option>
            <option value="DELIVERED">Delivered (সফল ডেলিভারি)</option>
            <option value="REJECTED">Rejected (প্রত্যাখ্যাত)</option>
            <option value="CANCELED">Canceled (বাতিলকৃত)</option>
          </select>
        </div>

        {/* Quick status counters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#181818] text-xs">
          <span className="text-[11px] text-[#71717A] flex items-center gap-1 font-semibold">
            <Filter className="w-3 h-3" /> দ্রুত ফিল্টার:
          </span>

          <button
            onClick={() => setStatusFilter("ALL")}
            className={`px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "ALL"
                ? "bg-white text-black font-bold"
                : "bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#292929]"
            }`}
          >
            All ({orders.length})
          </button>

          <button
            onClick={() => setStatusFilter("PENDING")}
            className={`px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "PENDING"
                ? "bg-amber-400 text-black font-bold"
                : "bg-[#181818] text-amber-300 hover:text-amber-200 border border-[#292929]"
            }`}
          >
            Pending
          </button>

          <button
            onClick={() => setStatusFilter("DELIVERED")}
            className={`px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "DELIVERED"
                ? "bg-emerald-500 text-black font-bold"
                : "bg-[#181818] text-emerald-400 hover:text-emerald-300 border border-[#292929]"
            }`}
          >
            Delivered
          </button>

          <button
            onClick={() => setStatusFilter("REJECTED")}
            className={`px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "REJECTED"
                ? "bg-red-500 text-white font-bold"
                : "bg-[#181818] text-red-400 hover:text-red-300 border border-[#292929]"
            }`}
          >
            Rejected
          </button>
        </div>
      </div>

      {/* Orders Grid (Section 7: মোবাইলে পাশাপাশি দুটি কার্ড, ডেস্কটপে একাধিক কার্ড) */}
      {loading ? (
        <div className="py-20 text-center text-[#A1A1AA]">লোড হচ্ছে...</div>
      ) : orders.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {orders.map((ord) => {
            const firstImg = ord.items[0]?.productImage || "/placeholder.jpg";
            const itemCount = ord.items.reduce((acc, i) => acc + i.quantity, 0);
            const isDelivered = ord.status === "DELIVERED";
            const isCanceled = ord.status === "CANCELED";
            const isRejected = ord.status === "REJECTED";

            return (
              <div
                key={ord.id}
                className="bg-[#111111] border border-[#292929] hover:border-[#3f3f46] rounded-2xl overflow-hidden transition-all duration-200 flex flex-col justify-between shadow-lg"
              >
                <div>
                  {/* Thumbnail & Order Number Banner */}
                  <div className="relative aspect-[4/3] bg-[#181818] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={firstImg}
                      alt={ord.orderNumber}
                      className="w-full h-full object-cover object-top"
                    />

                    {/* Status badge overlay */}
                    <span
                      className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold shadow-md ${
                        isDelivered
                          ? "bg-emerald-950/90 text-emerald-300 border border-emerald-700"
                          : isCanceled || isRejected
                          ? "bg-red-950/90 text-red-300 border border-red-700"
                          : "bg-amber-950/90 text-amber-300 border border-amber-700"
                      }`}
                    >
                      {ord.customerFacingStatus}
                    </span>
                  </div>

                  {/* Order Details Body */}
                  <div className="p-3 sm:p-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-white tracking-tight truncate max-w-[110px]">
                        {ord.orderNumber}
                      </span>
                      <span className="text-[#71717A] text-[10px]">
                        {formatDhakaDateOnly(ord.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-white truncate">
                      {ord.customerName}
                    </p>

                    <p className="text-[11px] text-[#A1A1AA] font-mono truncate">
                      +{ord.phone}
                    </p>

                    <div className="pt-1 flex items-center justify-between text-[11px] text-[#71717A] border-t border-[#181818]">
                      <span>আইটেম: <strong className="text-white">{itemCount}</strong> টি</span>
                      <span className="font-bold text-white text-xs sm:text-sm">
                        {formatBDT(ord.totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* View Order Button (Section 7) */}
                <div className="p-3 sm:p-4 pt-0">
                  <Link
                    href={`/admin/orders/${ord.id}`}
                    className="w-full py-2 bg-[#181818] hover:bg-white hover:text-black text-white border border-[#292929] text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Order</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <Package className="w-12 h-12 text-[#3f3f46] mx-auto" />
          <h2 className="text-lg font-bold text-white">কোনো অর্ডার পাওয়া যায়নি</h2>
          <p className="text-xs text-[#71717A]">
            ফিল্টারের সাথে মেলে এমন কোনো অর্ডার এই মুহূর্তে নেই।
          </p>
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-white">লোড হচ্ছে...</div>}>
      <OrdersListContent />
    </Suspense>
  );
}
