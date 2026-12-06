"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatBDT, formatDhakaDate } from "@/lib/format";
import { Package, ArrowLeft, ChevronRight } from "lucide-react";

interface OrderSummary {
  id: string;
  orderNumber: string;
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
  }>;
}

export default function CustomerOrdersListPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.orders) {
          setOrders(data.orders);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/account"
          className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-2">
            <Package className="w-6 h-6 text-emerald-400" />
            আমার সকল অর্ডার ({orders.length})
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            আপনার সকল সম্পন্ন ও চলমান অর্ডারের তালিকা ও বিবরণ
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-[#A1A1AA] space-y-3">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm">অর্ডার তালিকা লোড হচ্ছে...</p>
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((ord) => {
            const firstItem = ord.items[0];
            return (
              <div
                key={ord.id}
                className="card-3d-lift bg-[#111111] border border-[#292929] rounded-2xl p-5 hover:border-[#3f3f46] transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md"
              >
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={firstItem?.productImage || "/placeholder.jpg"}
                    alt={firstItem?.productName || "Product"}
                    className="w-16 h-20 rounded-xl object-cover object-top bg-[#181818] border border-[#292929] flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-sm text-white">
                        {ord.orderNumber}
                      </span>
                      <span className="text-[10px] text-[#A1A1AA] bg-[#181818] border border-[#292929] px-2 py-0.5 rounded">
                        {formatDhakaDate(ord.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-white font-medium line-clamp-1">
                      {ord.items.map((i) => i.productName).join(", ")}
                    </p>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#71717A]">
                        মোট {ord.items.reduce((acc, i) => acc + i.quantity, 0)} টি পোশাক
                      </span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">
                        {ord.customerFacingStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto pt-3 md:pt-0 border-t md:border-0 border-[#181818]">
                  <div className="text-right">
                    <span className="text-xs text-[#71717A] block">সর্বমোট প্রদেয়</span>
                    <span className="text-sm sm:text-base font-bold text-white">
                      {formatBDT(ord.totalAmount)}
                    </span>
                  </div>

                  <Link
                    href={`/account/orders/${ord.id}`}
                    className="btn-3d btn-3d-shine px-4 py-2 bg-white text-black hover:bg-[#E4E4E7] font-semibold text-xs rounded-xl transition flex items-center gap-1 shadow-md"
                  >
                    <span>বিস্তারিত দেখুন</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <Package className="w-12 h-12 text-[#3f3f46] mx-auto" />
          <h2 className="text-lg font-bold text-white">আপনার কোনো অর্ডার পাওয়া যায়নি</h2>
          <p className="text-xs text-[#71717A]">
            পছন্দের পোশাক নির্বাচন করে এখনই অর্ডার সম্পন্ন করুন।
          </p>
          <Link
            href="/products"
            className="inline-block px-6 py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-[#E4E4E7] transition"
          >
            পোশাক ব্রাউজ করুন
          </Link>
        </div>
      )}
    </div>
  );
}
