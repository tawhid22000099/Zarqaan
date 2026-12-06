"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { formatBDT, formatDhakaDate } from "@/lib/format";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Layers,
  MessageSquare,
  Truck,
} from "lucide-react";

interface AdminOrderDetail {
  id: string;
  orderNumber: string;
  customerId?: string | null;
  customerName: string;
  phone: string;
  whatsappNumber?: string | null;
  deliveryAddress: string;
  deliveryInstructions?: string | null;
  status: string;
  customerFacingStatus: string;
  subtotal: number;
  shippingCharge: number;
  discount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  rejectionReason?: string | null;
  cancellationReason?: string | null;
  canceledBy?: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productImage?: string | null;
    variantInfo?: string | null;
    size?: string | null;
    color?: string | null;
    fabric?: string | null;
    sku?: string | null;
    unitSellingPrice: number;
    appliedOfferPrice?: number | null;
    unitPurchaseCost: number;
    quantity: number;
    subtotal: number;
    totalPurchaseCost: number;
    groupName?: string | null;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    customerFacingStatus?: string | null;
    note?: string | null;
    changedBy: string;
    createdAt: string;
  }>;
  customer?: {
    id: string;
    phone: string;
    fullName?: string | null;
    address?: string | null;
  } | null;
}

export default function AdminSingleOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Reject modal state
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejecting, setRejecting] = useState(false);

  const loadOrder = () => {
    fetch(`/api/orders/${id}`)
      .then((res) => {
        if (res.status === 401) {
          window.location.href = "/admin/login";
          return null;
        }
        if (!res.ok) throw new Error("Order not found");
        return res.json();
      })
      .then((data) => {
        if (data?.order) setOrder(data.order);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Handle Customer-facing Status Dropdown Change (Section 7)
  // Options:
  // 1. "Your parcel is ready"
  // 2. "Your parcel has been ready to delivery"
  // 3. "Your parcel delivery successful"
  const handleStatusChange = async (newCustomerStatus: string) => {
    if (!order || updatingStatus) return;
    setUpdatingStatus(true);
    setStatusMessage(null);

    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerFacingStatus: newCustomerStatus,
        }),
      });

      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update order status");
      }

      setOrder((prev) => {
        if (!prev) return data.order;
        return {
          ...prev,
          ...data.order,
          items: data.order?.items && data.order.items.length > 0 ? data.order.items : prev.items,
          statusHistory: data.order?.statusHistory && data.order.statusHistory.length > 0 ? data.order.statusHistory : prev.statusHistory,
        };
      });
      setStatusMessage("Order status updated successfully!");
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error updating status";
      alert(msg);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handle Admin Order Rejection (Section 7: Order Reject with reason and atomic stock restoration)
  const handleRejectOrder = async () => {
    setRejecting(true);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADMIN_REJECT",
          reason: rejectReason.trim() || "Rejected by administrator",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to reject order");
      }

      setOrder((prev) => {
        if (!prev) return data.order;
        return {
          ...prev,
          ...data.order,
          items: data.order?.items && data.order.items.length > 0 ? data.order.items : prev.items,
          statusHistory: data.order?.statusHistory && data.order.statusHistory.length > 0 ? data.order.statusHistory : prev.statusHistory,
        };
      });
      setShowRejectModal(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error rejecting order";
      alert(msg);
    } finally {
      setRejecting(false);
    }
  };

  if (loading || !order) {
    return (
      <div className="py-20 text-center text-[#A1A1AA]">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs">অর্ডারের সম্পূর্ণ তথ্য লোড হচ্ছে...</p>
      </div>
    );
  }

  const isDelivered = order.status === "DELIVERED";
  const isCanceled = order.status === "CANCELED";
  const isRejected = order.status === "REJECTED";

  // Calculate total gross profit of this order for Admin
  const orderItems = order.items || [];
  const totalCostBasis = orderItems.reduce((acc, i) => acc + (i.totalPurchaseCost || 0), 0);
  const orderGrossProfit = (order.subtotal || 0) - totalCostBasis;

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-serif font-bold text-white">
                Order #{order.orderNumber}
              </h1>
              <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                isDelivered
                  ? "bg-emerald-950/80 text-emerald-300 border border-emerald-700"
                  : isCanceled || isRejected
                  ? "bg-red-950/80 text-red-300 border border-red-700"
                  : "bg-amber-950/80 text-amber-300 border border-amber-700"
              }`}>
                {order.customerFacingStatus}
              </span>
            </div>
            <p className="text-xs text-[#71717A] mt-1 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatDhakaDate(order.createdAt)} (Asia/Dhaka)</span>
            </p>
          </div>
        </div>

        {/* Customer-facing Status Dropdown & Reject Action (Section 7) */}
        {!isCanceled && !isRejected && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="space-y-1">
              <label className="text-[10px] text-[#A1A1AA] block font-semibold">
                Customer-Facing Status পরিবর্তন করুন:
              </label>
              <select
                value={order.customerFacingStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updatingStatus}
                className="bg-[#181818] border border-emerald-500/50 text-xs text-white rounded-xl py-2 px-3 focus:outline-none focus:border-emerald-400 font-semibold"
              >
                <option value="Order Placed">Order Placed (নতুন অর্ডার)</option>
                <option value="Your parcel is ready">১. Your parcel is ready</option>
                <option value="Your parcel has been ready to delivery">২. Your parcel has been ready to delivery</option>
                <option value="Your parcel delivery successful">৩. Your parcel delivery successful</option>
              </select>
            </div>

            <button
              onClick={() => setShowRejectModal(true)}
              className="mt-4 px-3.5 py-2 bg-red-950/40 hover:bg-red-900/60 border border-red-800 text-red-400 font-bold text-xs rounded-xl transition"
            >
              Reject Order
            </button>
          </div>
        )}
      </div>

      {statusMessage && (
        <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Cancellation / Rejection Banner if applicable */}
      {(isCanceled || isRejected) && (
        <div className="p-4 bg-red-950/30 border border-red-800/60 rounded-2xl text-xs text-red-300 space-y-1">
          <p className="font-bold flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-400" />
            <span>
              {isCanceled ? "গ্রাহক কর্তৃক অর্ডার বাতিল করা হয়েছে" : "প্রশাসক কর্তৃক অর্ডার প্রত্যাখ্যাত (Rejected)"}
            </span>
          </p>
          <p className="text-[#A1A1AA]">
            কারণ: {order.cancellationReason || order.rejectionReason || "কোনো কারণ উল্লেখ করা হয়নি"}
          </p>
          <p className="text-[11px] text-emerald-400 font-medium">
            ইনভেন্টরি স্টক স্বয়ংক্রিয়ভাবে শপে পুনরুদ্ধার করা হয়েছে।
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Order Items, Customer Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items with Purchase Cost & Snapshot Info */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-4 shadow-lg">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3 flex items-center justify-between">
              <span>অর্ডারের পণ্যসমূহ ({order.items.length})</span>
              <span className="text-[11px] text-emerald-400 font-mono font-bold">
                Gross Profit Snapshot: {formatBDT(orderGrossProfit)}
              </span>
            </h2>

            <div className="space-y-3">
              {orderItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#181818] border border-[#292929] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.productImage || "/placeholder.jpg"}
                      alt={item.productName}
                      className="w-16 h-20 rounded-lg object-cover object-top bg-[#111111] border border-[#292929] flex-shrink-0"
                    />
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-white">{item.productName}</p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        ভ্যারিয়েন্ট: <strong className="text-white">{item.variantInfo || `${item.color} / ${item.size}`}</strong>
                      </p>
                      {item.sku && (
                        <p className="text-[10px] text-[#71717A] font-mono">SKU: {item.sku}</p>
                      )}
                      {item.groupName && (
                        <p className="text-[10px] text-[#71717A]">গ্রুপ: {item.groupName}</p>
                      )}
                      <p className="text-[11px] text-[#71717A]">
                        পরিমাণ: <strong className="text-white font-mono">{item.quantity}</strong> × {formatBDT(item.appliedOfferPrice || item.unitSellingPrice)}
                      </p>
                    </div>
                  </div>

                  {/* Financial Snapshot (Admin only) */}
                  <div className="text-right text-xs space-y-1 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-[#292929]">
                    <div>
                      <span className="text-[#71717A] text-[11px]">বিক্রয় মূল্য: </span>
                      <strong className="text-white font-bold">{formatBDT(item.subtotal)}</strong>
                    </div>
                    <div>
                      <span className="text-[#71717A] text-[11px]">ক্রয়মূল্য (Cost): </span>
                      <strong className="text-emerald-400 font-mono">{formatBDT(item.totalPurchaseCost)}</strong>
                    </div>
                    <div>
                      <span className="text-[#71717A] text-[11px]">লাভ (Profit): </span>
                      <strong className="text-emerald-400 font-bold">{formatBDT(item.subtotal - item.totalPurchaseCost)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Customer Identity (Customer Password is NEVER SHOWN) */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-4 shadow-lg">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <User className="w-4 h-4 text-emerald-400" />
              কাস্টমার ও ডেলিভারি বিবরণ (Customer Details)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#A1A1AA]">
              <div>
                <span className="text-[#71717A] block text-[11px]">Customer Name:</span>
                <span className="text-white font-bold text-sm">{order.customerName}</span>
              </div>

              <div>
                <span className="text-[#71717A] block text-[11px]">Contact Phone Number:</span>
                <span className="text-white font-mono font-bold text-sm">+{order.phone}</span>
              </div>

              {order.whatsappNumber && (
                <div>
                  <span className="text-[#71717A] block text-[11px]">WhatsApp Number:</span>
                  <a
                    href={`https://wa.me/${order.whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-400 font-mono hover:underline inline-flex items-center gap-1"
                  >
                    <MessageSquare className="w-3 h-3" />
                    +{order.whatsappNumber}
                  </a>
                </div>
              )}

              <div>
                <span className="text-[#71717A] block text-[11px]">Customer Account ID:</span>
                <span className="text-white font-mono text-[11px]">{order.customerId || "Guest Checkout"}</span>
              </div>

              <div className="sm:col-span-2">
                <span className="text-[#71717A] block text-[11px]">Full Delivery Address:</span>
                <span className="text-white font-medium">{order.deliveryAddress}</span>
              </div>

              {order.deliveryInstructions && (
                <div className="sm:col-span-2 bg-[#181818] p-3 rounded-lg border border-[#292929]">
                  <span className="text-emerald-400 block text-[11px] font-semibold">Delivery Instructions:</span>
                  <span className="text-white">{order.deliveryInstructions}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Timeline & Financial Accounting */}
        <div className="lg:col-span-1 space-y-6">
          {/* Order Financial Breakdown */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-3 shadow-lg">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3">
              হিসাব ও পেমেন্ট (Financial Accounting)
            </h2>

            <div className="space-y-2 text-xs text-[#A1A1AA]">
              <div className="flex justify-between">
                <span>Product Subtotal:</span>
                <span className="font-semibold text-white">{formatBDT(order.subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Shipping Charge:</span>
                <span className="font-semibold text-white">{formatBDT(order.shippingCharge)}</span>
              </div>

              <div className="border-t border-[#292929] pt-2 flex justify-between text-sm font-bold text-white">
                <span>Order Total:</span>
                <span className="text-white text-base">{formatBDT(order.totalAmount)}</span>
              </div>

              {/* Admin Cost Basis & Gross Profit (Section 5.9 & 16) */}
              <div className="pt-2 border-t border-[#181818] space-y-1.5 bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-900/30">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#A1A1AA]">Recorded Purchase Cost:</span>
                  <span className="text-emerald-400 font-mono">{formatBDT(totalCostBasis)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-emerald-400">Order Gross Profit:</span>
                  <span className="text-emerald-300 font-mono text-sm">{formatBDT(orderGrossProfit)}</span>
                </div>
              </div>

              <div className="pt-2 text-[11px] flex justify-between text-[#71717A]">
                <span>Payment Method:</span>
                <span className="text-white">{order.paymentMethod}</span>
              </div>

              <div className="text-[11px] flex justify-between text-[#71717A]">
                <span>Payment Status:</span>
                <span className={`font-bold ${order.paymentStatus === "PAID" ? "text-emerald-400" : "text-amber-400"}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Status Timeline History (Section 7) */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-4 shadow-lg">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              Order Status History
            </h2>

            <div className="space-y-3.5">
              {order.statusHistory.map((hist) => (
                <div key={hist.id} className="flex items-start gap-3 text-xs">
                  <div className="w-5 h-5 rounded-full bg-emerald-950 border border-emerald-500/60 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle className="w-3 h-3 text-emerald-400" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">{hist.customerFacingStatus || hist.status}</p>
                    {hist.note && <p className="text-[11px] text-[#A1A1AA]">{hist.note}</p>}
                    <p className="text-[10px] text-[#71717A]">
                      {formatDhakaDate(hist.createdAt)} • By {hist.changedBy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* REJECT ORDER MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-white">
                অর্ডার #{order.orderNumber} Reject করতে চান?
              </h3>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              অর্ডার Reject করলে সংশ্লিষ্ট পণ্যসমূহের স্টক তাৎক্ষণিকভাবে ডাটাবেজে পুনরুদ্ধার হবে এবং কোনো বিক্রয় বা লাভ গণনা করা হবে না।
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                প্রত্যাখ্যানের কারণ (Rejection Reason) *
              </label>
              <textarea
                rows={2}
                placeholder="যেমনঃ কাস্টমার ফোন রিসিভ করেননি, ডেলিভারি এরিয়া অনুপলব্ধ..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
                required
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                disabled={rejecting}
                className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl"
              >
                বাতিল
              </button>
              <button
                onClick={handleRejectOrder}
                disabled={rejecting}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-xs font-bold text-white rounded-xl transition disabled:opacity-50"
              >
                {rejecting ? "প্রক্রিয়াকরণ হচ্ছে..." : "হ্যাঁ, Reject করুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
