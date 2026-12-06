"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { formatBDT, formatDhakaDate, buildWhatsAppUrl } from "@/lib/format";
import { ArrowLeft, Clock, MapPin, Phone, MessageSquare, AlertTriangle, CheckCircle2, XCircle, Printer } from "lucide-react";
import OrderInvoiceModal from "@/components/customer/OrderInvoiceModal";

interface OrderDetail {
  id: string;
  orderNumber: string;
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
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productImage?: string | null;
    variantInfo?: string | null;
    size?: string | null;
    color?: string | null;
    sku?: string | null;
    unitSellingPrice: number;
    appliedOfferPrice?: number | null;
    quantity: number;
    subtotal: number;
  }>;
  statusHistory: Array<{
    id: string;
    status: string;
    customerFacingStatus?: string | null;
    note?: string | null;
    createdAt: string;
  }>;
}

export default function SingleOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [supportPhone, setSupportPhone] = useState("8801700000000");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cancel dialog
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  useEffect(() => {
    // Load Help Centre phone for WhatsApp link
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.helpSettings?.whatsappNumber) {
          setSupportPhone(data.helpSettings.whatsappNumber);
        }
      })
      .catch(() => {});

    // Fetch order
    fetch(`/api/orders/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Order not found or unauthorized");
        return res.json();
      })
      .then((data) => setOrder(data.order))
      .catch((err) => setError(err.message || "Failed to load order"))
      .finally(() => setLoading(false));
  }, [id]);

  // Handle Cancel Order per Section 15.1
  const handleConfirmCancel = async () => {
    setCanceling(true);
    setCancelError(null);

    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CUSTOMER_CANCEL",
          reason: cancelReason.trim() || "Canceled by customer",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "অর্ডার বাতিল করা সম্ভব হয়নি");
      }

      setOrder(data.order);
      setShowCancelModal(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "অর্ডার বাতিল করতে সমস্যা হয়েছে";
      setCancelError(msg);
    } finally {
      setCanceling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto py-20 text-center text-[#A1A1AA] space-y-3">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">অর্ডার বিবরণ লোড হচ্ছে...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-red-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">অর্ডার খুঁজে পাওয়া যায়নি</h2>
        <p className="text-xs text-[#A1A1AA]">{error || "অর্ডারটি অস্তিত্বহীন অথবা আপনার নয়"}</p>
        <Link
          href="/account/orders"
          className="inline-block px-5 py-2 rounded-full bg-white text-black text-xs font-semibold"
        >
          আমার অর্ডারে ফিরে যান
        </Link>
      </div>
    );
  }

  // Check cancellation eligibility rule (Section 15.1):
  // "Admin Order Status-কে Your parcel is ready করার আগ পর্যন্ত Customer Order Cancel করতে পারবেন।"
  // If status is already "Your parcel is ready" or further fulfillment, CANCEL IS NOT ALLOWED.
  const isCanceled = order.status === "CANCELED";
  const isRejected = order.status === "REJECTED";
  const isDelivered = order.status === "DELIVERED";
  const isParcelReadyOrBeyond =
    order.customerFacingStatus === "Your parcel is ready" ||
    order.customerFacingStatus === "Your parcel has been ready to delivery" ||
    order.customerFacingStatus === "Your parcel delivery successful" ||
    ["READY_FOR_DISPATCH", "OUT_FOR_DELIVERY", "DELIVERED", "REJECTED", "CANCELED"].includes(order.status);

  const canCustomerCancel = !isParcelReadyOrBeyond && !isCanceled && !isRejected;

  // WhatsApp concierge message with order ID
  const waUrl = buildWhatsAppUrl(
    supportPhone,
    `আসসালামু আলাইকুম, আমি ZARQAAN এর অর্ডার নম্বর #${order.orderNumber} সম্পর্কিত সহায়তা চাই।`
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#181818] pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/account/orders"
            className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-white">
                অর্ডার #{order.orderNumber}
              </h1>
              <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                isDelivered
                  ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800"
                  : isCanceled || isRejected
                  ? "bg-red-950/60 text-red-400 border border-red-800"
                  : "bg-amber-950/60 text-amber-400 border border-amber-800"
              }`}>
                {order.customerFacingStatus}
              </span>
            </div>
            <p className="text-xs text-[#71717A] mt-1 flex items-center gap-1.5 font-sans">
              <Clock className="w-3.5 h-3.5" />
              <span>অর্ডারের সময়: {formatDhakaDate(order.createdAt)} (Asia/Dhaka)</span>
            </p>
          </div>
        </div>

        {/* Action buttons: Invoice Download & Cancel / WhatsApp Help */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsInvoiceOpen(true)}
            type="button"
            className="btn-3d px-3.5 py-2 rounded-xl bg-[#1c2436] hover:bg-[#253047] border border-[#2d3a54] text-white text-xs font-semibold transition flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-400" />
            <span>ইনভয়েস প্রিন্ট / PDF</span>
          </button>

          {canCustomerCancel ? (
            <button
              onClick={() => setShowCancelModal(true)}
              className="btn-3d px-4 py-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-800 text-red-400 font-semibold text-xs transition flex items-center gap-1.5"
            >
              <XCircle className="w-4 h-4" />
              <span>অর্ডার বাতিল করুন</span>
            </button>
          ) : (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-3d px-4 py-2 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-800 text-emerald-400 font-semibold text-xs transition flex items-center gap-1.5"
            >
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp সাপোর্ট</span>
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Order Items & Delivery Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items Table/Cards */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3">
              অর্ডারের পণ্যসমূহ ({order.items.length})
            </h2>

            <div className="space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3.5 p-3 rounded-xl bg-[#181818] border border-[#292929]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.productImage || "/placeholder.jpg"}
                    alt={item.productName}
                    className="w-16 h-20 rounded-lg object-cover object-top bg-[#111111] border border-[#292929] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1 text-xs">
                    <p className="font-bold text-white line-clamp-1">{item.productName}</p>
                    <p className="text-[11px] text-[#A1A1AA]">
                      {item.variantInfo || `${item.color || "Standard"} / ${item.size || "Free Size"}`}
                    </p>
                    {item.sku && (
                      <p className="text-[10px] text-[#71717A] font-mono">SKU: {item.sku}</p>
                    )}
                    <p className="text-[11px] text-[#71717A]">
                      পরিমাণ: <strong className="text-white">{item.quantity}</strong> × {formatBDT(item.appliedOfferPrice || item.unitSellingPrice)}
                    </p>
                  </div>

                  <div className="text-right text-xs sm:text-sm font-bold text-white">
                    {formatBDT(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery & Customer Info */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              ডেলিভারি ঠিকানা ও যোগাযোগের তথ্য
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#A1A1AA]">
              <div>
                <span className="text-[#71717A] block text-[11px]">প্রাপকের নাম:</span>
                <span className="text-white font-medium">{order.customerName}</span>
              </div>
              <div>
                <span className="text-[#71717A] block text-[11px]">মোবাইল নম্বর:</span>
                <span className="text-white font-mono">{order.phone}</span>
              </div>
              {order.whatsappNumber && (
                <div>
                  <span className="text-[#71717A] block text-[11px]">হোয়াটসঅ্যাপ নম্বর:</span>
                  <span className="text-white font-mono">{order.whatsappNumber}</span>
                </div>
              )}
              <div className="sm:col-span-2">
                <span className="text-[#71717A] block text-[11px]">সম্পূর্ণ ঠিকানা:</span>
                <span className="text-white">{order.deliveryAddress}</span>
              </div>
              {order.deliveryInstructions && (
                <div className="sm:col-span-2 bg-[#181818] p-3 rounded-lg border border-[#292929]">
                  <span className="text-emerald-400 block text-[11px] font-semibold">ডেলিভারি নির্দেশনা:</span>
                  <span className="text-white">{order.deliveryInstructions}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Timeline & Financial Total */}
        <div className="lg:col-span-1 space-y-6">
          {/* Order Status Timeline */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-400" />
              অর্ডার ট্র্যাকিং ইতিহাস
            </h2>

            <div className="space-y-4">
              {order.statusHistory.map((hist, idx) => (
                <div key={hist.id} className="relative flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-950/60 border border-emerald-500/60 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <div className="space-y-0.5 text-xs">
                    <p className="font-semibold text-white">
                      {hist.customerFacingStatus || hist.status}
                    </p>
                    {hist.note && <p className="text-[11px] text-[#A1A1AA]">{hist.note}</p>}
                    <p className="text-[10px] text-[#71717A]">{formatDhakaDate(hist.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3">
              মূল্য পরিশোধের বিবরণ
            </h2>

            <div className="space-y-2 text-xs text-[#A1A1AA]">
              <div className="flex justify-between">
                <span>পণ্যের সাবটোটাল:</span>
                <span className="font-medium text-white">{formatBDT(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>শিপিং চার্জ:</span>
                <span className="font-medium text-white">{formatBDT(order.shippingCharge)}</span>
              </div>
              <div className="border-t border-[#292929] pt-2 flex justify-between text-sm font-bold text-white">
                <span>সর্বমোট বিল:</span>
                <span className="text-emerald-400 text-base">{formatBDT(order.totalAmount)}</span>
              </div>
              <div className="pt-2 text-[11px] flex justify-between text-[#71717A]">
                <span>পেমেন্ট মেথড:</span>
                <span className="text-white">ক্যাশ অন ডেলিভারি (COD)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Modal Dialog */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-base font-bold text-white">
                আপনি কি নিশ্চিতভাবে অর্ডারটি বাতিল করতে চান?
              </h3>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              অর্ডার বাতিল করলে সংরক্ষিত স্টক তাৎক্ষণিকভাবে পুনরায় শপে ফেরত দেওয়া হবে।
            </p>

            {cancelError && (
              <div className="p-3 bg-red-950/40 border border-red-800 text-red-300 rounded-lg text-xs">
                {cancelError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#A1A1AA]">
                বাতিলের কারণ (ঐচ্ছিক)
              </label>
              <textarea
                rows={2}
                placeholder="যেমনঃ ভুল সাইজ অর্ডার করেছি, অন্য পণ্য নিব..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full bg-[#181818] border border-[#292929] rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                disabled={canceling}
                className="flex-1 py-2.5 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-xs font-medium text-white rounded-xl"
              >
                বাতিল করবেন না
              </button>
              <button
                onClick={handleConfirmCancel}
                disabled={canceling}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-xs font-bold text-white rounded-xl transition disabled:opacity-50"
              >
                {canceling ? "বাতিল হচ্ছে..." : "হ্যাঁ, বাতিল নিশ্চিত করুন"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Printable Invoice Modal */}
      {order && (
        <OrderInvoiceModal
          isOpen={isInvoiceOpen}
          onClose={() => setIsInvoiceOpen(false)}
          order={{
            id: order.id,
            orderNumber: order.orderNumber,
            createdAt: order.createdAt,
            customerName: order.customerName,
            phone: order.phone,
            whatsappNumber: order.whatsappNumber,
            deliveryAddress: order.deliveryAddress,
            deliveryInstructions: order.deliveryInstructions,
            subtotal: order.subtotal,
            shippingCharge: order.shippingCharge,
            discount: order.discount,
            totalAmount: order.totalAmount,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            items: order.items.map((i) => ({
              productName: i.productName,
              productImage: i.productImage,
              variantInfo: i.variantInfo,
              size: i.size,
              color: i.color,
              sku: i.sku,
              quantity: i.quantity,
              unitSellingPrice: i.unitSellingPrice,
              appliedOfferPrice: i.appliedOfferPrice,
              subtotal: i.subtotal,
            })),
          }}
        />
      )}
    </div>
  );
}
