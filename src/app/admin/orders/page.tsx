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

  const [allOrders, setAllOrders] = useState<AdminOrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "ALL");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders");
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setAllOrders(data.orders || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Accurate counts
  const allCount = allOrders.length;
  const pendingCount = allOrders.filter((o) => o.status === "PENDING").length;
  const readyCount = allOrders.filter((o) => o.status === "READY_FOR_DISPATCH").length;
  const deliveryCount = allOrders.filter((o) => o.status === "OUT_FOR_DELIVERY").length;
  const deliveredCount = allOrders.filter((o) => o.status === "DELIVERED").length;
  const rejectedCount = allOrders.filter((o) => o.status === "REJECTED").length;
  const canceledCount = allOrders.filter((o) => o.status === "CANCELED").length;

  // Filter orders according to active tab and search query
  const filteredOrders = allOrders.filter((ord) => {
    if (statusFilter !== "ALL") {
      if (statusFilter === "PENDING" && ord.status !== "PENDING") return false;
      if (statusFilter === "READY_FOR_DISPATCH" && ord.status !== "READY_FOR_DISPATCH") return false;
      if (statusFilter === "OUT_FOR_DELIVERY" && ord.status !== "OUT_FOR_DELIVERY") return false;
      if (statusFilter === "DELIVERED" && ord.status !== "DELIVERED") return false;
      if (statusFilter === "REJECTED" && ord.status !== "REJECTED") return false;
      if (statusFilter === "CANCELED" && ord.status !== "CANCELED") return false;
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const matchOrderNum = ord.orderNumber?.toLowerCase().includes(q);
      const matchCustomer = ord.customerName?.toLowerCase().includes(q);
      const matchPhone = ord.phone?.toLowerCase().includes(q);
      const matchProduct = ord.items.some((i) => i.productName?.toLowerCase().includes(q));
      if (!matchOrderNum && !matchCustomer && !matchPhone && !matchProduct) {
        return false;
      }
    }

    return true;
  });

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
          className="btn-3d p-2.5 bg-[#111111] hover:bg-[#181818] border border-[#292929] text-[#A1A1AA] hover:text-white rounded-xl transition self-start sm:self-auto flex items-center gap-2 text-xs"
        >
          <RefreshCw className="w-4 h-4" />
          <span>রিফ্রেশ করুন</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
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
            className={`btn-3d px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "ALL"
                ? "bg-white text-black font-bold shadow-md"
                : "bg-[#181818] text-[#A1A1AA] hover:text-white border border-[#292929]"
            }`}
          >
            All ({allCount})
          </button>

          <button
            onClick={() => setStatusFilter("PENDING")}
            className={`btn-3d px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "PENDING"
                ? "bg-amber-400 text-black font-bold shadow-md shadow-amber-400/20"
                : "bg-[#181818] text-amber-300 hover:text-amber-200 border border-[#292929]"
            }`}
          >
            Pending ({pendingCount})
          </button>

          <button
            onClick={() => setStatusFilter("READY_FOR_DISPATCH")}
            className={`btn-3d px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "READY_FOR_DISPATCH"
                ? "bg-blue-500 text-white font-bold shadow-md shadow-blue-500/20"
                : "bg-[#181818] text-blue-400 hover:text-blue-300 border border-[#292929]"
            }`}
          >
            Ready ({readyCount})
          </button>

          <button
            onClick={() => setStatusFilter("OUT_FOR_DELIVERY")}
            className={`btn-3d px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "OUT_FOR_DELIVERY"
                ? "bg-purple-500 text-white font-bold shadow-md shadow-purple-500/20"
                : "bg-[#181818] text-purple-400 hover:text-purple-300 border border-[#292929]"
            }`}
          >
            On The Way ({deliveryCount})
          </button>

          <button
            onClick={() => setStatusFilter("DELIVERED")}
            className={`btn-3d px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "DELIVERED"
                ? "bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20"
                : "bg-[#181818] text-emerald-400 hover:text-emerald-300 border border-[#292929]"
            }`}
          >
            Delivered ({deliveredCount})
          </button>

          <button
            onClick={() => setStatusFilter("REJECTED")}
            className={`btn-3d px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "REJECTED"
                ? "bg-red-500 text-white font-bold shadow-md shadow-red-500/20"
                : "bg-[#181818] text-red-400 hover:text-red-300 border border-[#292929]"
            }`}
          >
            Rejected ({rejectedCount})
          </button>

          <button
            onClick={() => setStatusFilter("CANCELED")}
            className={`btn-3d px-3 py-1 rounded-full text-[11px] transition ${
              statusFilter === "CANCELED"
                ? "bg-zinc-400 text-black font-bold shadow-md"
                : "bg-[#181818] text-zinc-400 hover:text-zinc-300 border border-[#292929]"
            }`}
          >
            Canceled ({canceledCount})
          </button>
        </div>
      </div>

      {/* Orders Grid */}
      {loading ? (
        <div className="py-20 text-center text-[#A1A1AA]">লোড হচ্ছে...</div>
      ) : filteredOrders.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredOrders.map((ord) => {
            const firstImg = ord.items[0]?.productImage || "/placeholder.jpg";
            const itemCount = ord.items.reduce((acc, i) => acc + i.quantity, 0);
            const isDelivered = ord.status === "DELIVERED";
            const isCanceled = ord.status === "CANCELED";
            const isRejected = ord.status === "REJECTED";

            return (
              <div
                key={ord.id}
                className="card-3d-lift bg-[#111111] border border-[#292929] hover:border-[#3f3f46] rounded-2xl overflow-hidden transition-all duration-200 flex flex-col justify-between shadow-lg"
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
                      className={`badge-3d absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold shadow-md ${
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
                    className="btn-3d w-full py-2 bg-[#181818] hover:bg-white hover:text-black text-white border border-[#292929] text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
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
