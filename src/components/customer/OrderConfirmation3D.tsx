"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Share2,
  ShoppingBag,
  Truck,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Clock,
  MapPin,
  Phone,
  Package,
  Sparkles,
  Printer,
  ChevronRight,
} from "lucide-react";
import { formatBDT, formatDhakaDate } from "@/lib/format";
import { copyToClipboard } from "@/lib/clipboard";
import OrderInvoiceModal, { InvoiceItem, InvoiceOrderData } from "./OrderInvoiceModal";

export type AnimationStage = "confirming" | "assembling" | "success" | "details";

export interface ConfirmedOrderItem {
  id?: string;
  productId?: string;
  productName: string;
  productImage?: string | null;
  variantInfo?: string | null;
  size?: string | null;
  color?: string | null;
  sku?: string | null;
  quantity: number;
  unitSellingPrice: number;
  appliedOfferPrice?: number | null;
  subtotal: number;
}

export interface ConfirmedOrderData {
  id: string;
  orderNumber: string;
  createdAt?: string | Date;
  customerName?: string;
  phone?: string;
  whatsappNumber?: string | null;
  deliveryAddress?: string;
  deliveryInstructions?: string | null;
  status: string;
  customerFacingStatus?: string;
  subtotal: number;
  shippingCharge: number;
  discount?: number;
  totalAmount: number;
  paymentMethod?: string;
  paymentStatus?: string;
  items?: ConfirmedOrderItem[];
}

interface OrderConfirmation3DProps {
  isOpen: boolean;
  stage: AnimationStage;
  orderData: ConfirmedOrderData | null;
  purchasedItems?: ConfirmedOrderItem[];
  onViewOrder?: () => void;
  onContinueShopping?: () => void;
}

export default function OrderConfirmation3D({
  isOpen,
  stage: initialStage = "confirming",
  orderData,
  purchasedItems = [],
  onViewOrder,
  onContinueShopping,
}: OrderConfirmation3DProps) {
  const router = useRouter();
  const [currentStage, setCurrentStage] = useState<AnimationStage>(initialStage);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const isLight = true;

  useEffect(() => {
    // Check prefers-reduced-motion
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setIsReducedMotion(mediaQuery.matches);
    }
  }, []);

  // Update internal stage when initialStage changes or auto-progress
  useEffect(() => {
    setCurrentStage(initialStage);
  }, [initialStage]);

  // When orderData arrives and stage is 'assembling', manage progression
  useEffect(() => {
    if (!isOpen) return;

    if (isReducedMotion && orderData) {
      // Reduced motion bypasses directly to details
      setCurrentStage("details");
      return;
    }

    if (currentStage === "assembling") {
      // Box assembling & item flight duration: ~1800ms
      const t1 = setTimeout(() => {
        setCurrentStage("success");
      }, 1900);
      return () => clearTimeout(t1);
    }

    if (currentStage === "success") {
      // Success checkmark celebration duration: ~1600ms
      const t2 = setTimeout(() => {
        setCurrentStage("details");
      }, 1700);
      return () => clearTimeout(t2);
    }
  }, [isOpen, currentStage, orderData, isReducedMotion]);

  if (!isOpen) return null;

  // Actual items either from orderData or passed purchasedItems
  const displayItems = orderData?.items && orderData.items.length > 0 ? orderData.items : purchasedItems;

  // Handle Copy Order Number
  const handleCopyOrderNumber = async () => {
    if (!orderData?.orderNumber) return;
    const ok = await copyToClipboard(orderData.orderNumber);
    if (ok) {
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    }
  };

  // Handle Share Order Summary (Safe: no tokens, no private addresses in public share)
  const handleShareOrder = async () => {
    if (!orderData) return;
    const shareText = `ZARQAAN Order Confirmed! 🎉\nOrder No: #${orderData.orderNumber}\nTotal Amount: ${formatBDT(
      orderData.totalAmount
    )}\nItems: ${displayItems.length} piece(s)\nStatus: ${orderData.customerFacingStatus || "Order Placed"}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `ZARQAAN Order #${orderData.orderNumber}`,
          text: shareText,
          url: typeof window !== "undefined" ? window.location.origin : "",
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    const ok = await copyToClipboard(shareText);
    if (ok) {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  // Convert to InvoiceOrderData
  const invoiceData: InvoiceOrderData = {
    id: orderData?.id || "N/A",
    orderNumber: orderData?.orderNumber || "ZQ-ORD",
    createdAt: orderData?.createdAt || new Date(),
    customerName: orderData?.customerName || "Valued Customer",
    phone: orderData?.phone || "",
    whatsappNumber: orderData?.whatsappNumber || null,
    deliveryAddress: orderData?.deliveryAddress || "",
    deliveryInstructions: orderData?.deliveryInstructions || null,
    subtotal: orderData?.subtotal || 0,
    shippingCharge: orderData?.shippingCharge || 0,
    discount: orderData?.discount || 0,
    totalAmount: orderData?.totalAmount || 0,
    paymentMethod: orderData?.paymentMethod || "CASH_ON_DELIVERY",
    paymentStatus: orderData?.paymentStatus || "UNPAID",
    items: displayItems.map((item) => ({
      productName: item.productName,
      productImage: item.productImage,
      variantInfo: item.variantInfo,
      size: item.size,
      color: item.color,
      sku: item.sku,
      quantity: item.quantity,
      unitSellingPrice: item.unitSellingPrice,
      appliedOfferPrice: item.appliedOfferPrice,
      subtotal: item.subtotal,
    })),
  };

  const isDark = false;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto backdrop-blur-xl transition-all duration-500 animate-in fade-in"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.92)",
        }}
      >
        {/* Subtle Ambient Radial Glow */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full blur-[140px] pointer-events-none"
            style={{
              background:
                currentStage === "success" || currentStage === "details"
                  ? "radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.05) 50%, transparent 70%)"
                  : "radial-gradient(circle, rgba(37, 99, 235, 0.12) 0%, rgba(16, 185, 129, 0.06) 50%, transparent 70%)",
            }}
          />
        </div>

        {/* ============================================================== */}
        {/* STAGE A, B & C: 3D ANIMATION HERO STAGE                        */}
        {/* ============================================================== */}
        {currentStage !== "details" ? (
          <div className="relative z-10 w-full max-w-md mx-auto text-center p-8 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-2xl backdrop-blur-2xl">
            {/* Perspective Viewport Stage */}
            <div
              className="relative w-48 h-48 mx-auto flex items-center justify-center"
              style={{ perspective: "1000px" }}
            >
              {/* Floor Spotlight Ring */}
              <div
                className="absolute bottom-4 left-1/2 -translate-x-1/2 w-36 h-12 rounded-full border border-emerald-500/30 blur-[2px]"
                style={{
                  background: "radial-gradient(ellipse at center, rgba(16, 185, 129, 0.35) 0%, transparent 75%)",
                  transform: "rotateX(75deg)",
                  animation: "zqPulseGlow 3s ease-in-out infinite",
                }}
              />

              {/* ---------------- STAGE A & B: 3D PARCEL BOX ---------------- */}
              {currentStage === "confirming" || currentStage === "assembling" ? (
                <div
                  className="relative w-28 h-24"
                  style={{
                    transformStyle: "preserve-3d",
                    animation:
                      currentStage === "confirming"
                        ? "zqParcelFloat 3.5s ease-in-out infinite"
                        : "zqParcelSpinIn 1.8s cubic-bezier(0.2, 0.8, 0.3, 1) forwards",
                  }}
                >
                  {/* Front Face */}
                  <div
                    className="absolute inset-0 rounded-lg flex items-center justify-center border border-amber-600/40 shadow-lg"
                    style={{
                      transform: "translateZ(38px)",
                      background: "linear-gradient(135deg, #2b1f14 0%, #1c140c 100%)",
                    }}
                  >
                    {/* Gold Ribbon Vertical Band */}
                    <div className="absolute top-0 bottom-0 w-4 bg-gradient-to-b from-amber-400 via-amber-300 to-amber-500 shadow-sm" />
                    {/* Monogram Seal */}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-amber-300 to-yellow-200 border border-amber-200 flex items-center justify-center font-serif font-black text-black text-xs shadow-md z-10">
                      Z
                    </div>
                  </div>

                  {/* Back Face */}
                  <div
                    className="absolute inset-0 rounded-lg border border-amber-700/30"
                    style={{
                      transform: "rotateY(180deg) translateZ(38px)",
                      background: "linear-gradient(135deg, #1f150d 0%, #150e08 100%)",
                    }}
                  >
                    <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-4 bg-amber-500/80" />
                  </div>

                  {/* Left Face */}
                  <div
                    className="absolute inset-y-0 w-[76px] rounded-lg border border-amber-800/30"
                    style={{
                      left: "-38px",
                      transform: "rotateY(-90deg) translateZ(0px)",
                      background: "linear-gradient(135deg, #1b120a 0%, #120c06 100%)",
                    }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 inset-x-0 h-4 bg-amber-500/70" />
                  </div>

                  {/* Right Face */}
                  <div
                    className="absolute inset-y-0 w-[76px] rounded-lg border border-amber-800/30"
                    style={{
                      right: "-38px",
                      transform: "rotateY(90deg) translateZ(0px)",
                      background: "linear-gradient(135deg, #24190e 0%, #170f07 100%)",
                    }}
                  >
                    <div className="absolute top-1/2 -translate-y-1/2 inset-x-0 h-4 bg-amber-500/70" />
                  </div>

                  {/* Top Lid / Flaps */}
                  <div
                    className="absolute inset-x-0 h-[76px] rounded-lg border border-amber-500/40 origin-top shadow-md"
                    style={{
                      top: "-38px",
                      transform: "rotateX(90deg)",
                      background: "linear-gradient(135deg, #382719 0%, #291c11 100%)",
                    }}
                  >
                    {/* Horizontal ribbon on top */}
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-4 bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500 shadow-inner" />
                    {/* Vertical ribbon on top */}
                    <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-4 bg-gradient-to-b from-amber-500 via-amber-300 to-amber-500 shadow-inner" />
                  </div>

                  {/* Bottom Face */}
                  <div
                    className="absolute inset-x-0 h-[76px] rounded-lg"
                    style={{
                      bottom: "-38px",
                      transform: "rotateX(-90deg)",
                      background: "#0c0804",
                    }}
                  />
                </div>
              ) : null}

              {/* Product thumbnails flying into the box during 'assembling' */}
              {currentStage === "assembling" && displayItems.length > 0 ? (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  {displayItems.slice(0, 3).map((item, idx) => {
                    const flyAnimation =
                      idx === 0
                        ? "zqItemFlyIn1 1.4s cubic-bezier(0.2, 0.8, 0.4, 1) forwards"
                        : idx === 1
                        ? "zqItemFlyIn2 1.5s cubic-bezier(0.2, 0.8, 0.4, 1) 0.15s forwards"
                        : "zqItemFlyIn3 1.6s cubic-bezier(0.2, 0.8, 0.4, 1) 0.3s forwards";

                    return (
                      <div
                        key={idx}
                        className="absolute w-12 h-16 rounded-lg overflow-hidden border border-amber-400/80 shadow-2xl bg-black"
                        style={{ animation: flyAnimation }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.productImage || "/placeholder.jpg"}
                          alt={item.productName}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {/* ---------------- STAGE C: SUCCESS CHECKMARK BADGE ---------------- */}
              {currentStage === "success" ? (
                <div
                  className="relative flex items-center justify-center"
                  style={{ animation: "zqSuccessPop 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards" }}
                >
                  {/* Expanding Ripple Shockwaves */}
                  <div
                    className="absolute w-28 h-28 rounded-full border-2 border-emerald-500/60 pointer-events-none"
                    style={{ animation: "zqRippleWave 1.4s ease-out infinite" }}
                  />
                  <div
                    className="absolute w-28 h-28 rounded-full border border-emerald-400/40 pointer-events-none"
                    style={{ animation: "zqRippleWave 1.4s ease-out 0.4s infinite" }}
                  />

                  {/* Main Success Circular Emblem */}
                  <div className="relative w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.55)] border-2 border-emerald-200">
                    <svg className="w-14 h-14 text-white" viewBox="0 0 52 52">
                      <circle
                        cx="26"
                        cy="26"
                        r="23"
                        fill="none"
                        stroke="rgba(255, 255, 255, 0.3)"
                        strokeWidth="3"
                      />
                      <circle
                        cx="26"
                        cy="26"
                        r="23"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray="283"
                        strokeDashoffset="283"
                        style={{ animation: "zqDrawCircle 0.8s ease-out forwards" }}
                      />
                      <path
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14.1 27.2l7.1 7.2 16.7-16.8"
                        strokeDasharray="60"
                        strokeDashoffset="60"
                        style={{ animation: "zqDrawCheck 0.6s ease-out 0.4s forwards" }}
                      />
                    </svg>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Stage Text & Feedback Messages */}
            <div className="mt-6 space-y-2">
              {currentStage === "confirming" && (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
                    <span>অর্ডার যাচাই হচ্ছে...</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                    Confirming Your Order...
                  </h2>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                    Connecting with ZARQAAN secure vault &amp; allocating inventory.
                  </p>
                </>
              )}

              {currentStage === "assembling" && (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                    <Package className="w-3.5 h-3.5 animate-bounce" />
                    <span>পণ্য প্যাক করা হচ্ছে...</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                    Securing Your Luxury Apparel
                  </h2>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                    Selected items are assembled into your custom ZARQAAN packaging.
                  </p>
                </>
              )}

              {currentStage === "success" && (
                <>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>অর্ডার সম্পন্ন হয়েছে!</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                    Order Placed Successfully!
                  </h2>
                  <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed">
                    Thank you for shopping with ZARQAAN. Your order has been securely received.
                  </p>
                </>
              )}
            </div>
          </div>
        ) : (
          /* ============================================================== */
          /* STAGE D: COMPLETE ORDER DETAILS CONFIRMATION CARD             */
          /* ============================================================== */
          <div
            className="relative z-10 w-full max-w-3xl mx-auto my-auto rounded-3xl bg-white border border-slate-200 shadow-2xl backdrop-blur-2xl overflow-hidden"
            style={{ animation: "zqCardSlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}
          >
            {/* Top Success Banner */}
            <div className="px-6 sm:px-8 pt-7 pb-5 bg-gradient-to-r from-emerald-50 via-slate-50 to-emerald-50 border-b border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest">
                        অর্ডার সফলভাবে সম্পন্ন হয়েছে
                      </span>
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                      Order Placed Successfully!
                    </h1>
                  </div>
                </div>

                {/* Actual Order Number Pill with Copy Feature */}
                <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-3.5 py-2 rounded-xl">
                  <div className="text-left">
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 block">
                      অর্ডার নম্বর (Order No):
                    </span>
                    <span className="font-mono text-xs sm:text-sm font-extrabold text-slate-900">
                      {orderData?.orderNumber || "ZQ-ORD"}
                    </span>
                  </div>
                  <button
                    onClick={handleCopyOrderNumber}
                    type="button"
                    title="অর্ডার নম্বর কপি করুন"
                    className="ml-2 p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-slate-200 rounded-lg transition"
                  >
                    {copiedNumber ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Visual Order Progress Component */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-emerald-600" />
                    <span>অর্ডারের চলমান অবস্থা (Order Progress)</span>
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                    {orderData?.customerFacingStatus || "Order Placed"}
                  </span>
                </div>

                {/* Progress Steps (Order Placed → Preparing Parcel → Ready for Delivery → Delivered) */}
                <div className="grid grid-cols-4 gap-2 pt-2 text-center text-[10px] sm:text-xs">
                  {/* Step 1: Order Placed */}
                  <div className="space-y-1.5">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500 text-white font-bold mx-auto flex items-center justify-center shadow-md">
                      ✓
                    </div>
                    <span className="font-bold text-emerald-700 block truncate">Order Placed</span>
                    <span className="text-[9px] text-slate-500 block">গৃহীত হয়েছে</span>
                  </div>

                  {/* Step 2: Preparing Parcel */}
                  <div className="space-y-1.5 opacity-60">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200 text-slate-600 mx-auto flex items-center justify-center font-bold">
                      ২
                    </div>
                    <span className="font-medium text-slate-600 block truncate">
                      Preparing Parcel
                    </span>
                    <span className="text-[9px] text-slate-500 block">প্যাকিং হচ্ছে</span>
                  </div>

                  {/* Step 3: Ready for Delivery */}
                  <div className="space-y-1.5 opacity-50">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200 text-slate-600 mx-auto flex items-center justify-center font-bold">
                      ৩
                    </div>
                    <span className="font-medium text-slate-600 block truncate">
                      Out for Delivery
                    </span>
                    <span className="text-[9px] text-slate-500 block">ডেলিভারির পথে</span>
                  </div>

                  {/* Step 4: Delivered */}
                  <div className="space-y-1.5 opacity-40">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-slate-200 text-slate-600 mx-auto flex items-center justify-center font-bold">
                      ৪
                    </div>
                    <span className="font-medium text-slate-600 block truncate">Delivered</span>
                    <span className="text-[9px] text-slate-500 block">ডেলিভারি সম্পন্ন</span>
                  </div>
                </div>
              </div>

              {/* Order Meta & Delivery Address Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {/* Delivery Information */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-slate-800 font-bold border-b border-slate-200 pb-2">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>ডেলিভারি ঠিকানা ও গ্রাহক:</span>
                  </div>
                  <p className="font-bold text-slate-900 text-sm">
                    {orderData?.customerName || "Customer"}
                  </p>
                  <p className="font-mono text-slate-600 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>{orderData?.phone || "N/A"}</span>
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    {orderData?.deliveryAddress || "N/A"}
                  </p>
                  {orderData?.deliveryInstructions ? (
                    <p className="text-[11px] text-amber-700 italic pt-1">
                      নোট: {orderData.deliveryInstructions}
                    </p>
                  ) : null}
                </div>

                {/* Financial Summary */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-slate-800 font-bold border-b border-slate-200 pb-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>পেমেন্ট ও হিসাব বিবরণ:</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>পণ্যের উপ-মোট (Subtotal):</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {formatBDT(orderData?.subtotal || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>ডেলিভারি চার্জ (Shipping):</span>
                    <span className="font-semibold text-slate-900 font-mono">
                      {orderData?.shippingCharge === 0 ? "ফ্রি (৳০)" : formatBDT(orderData?.shippingCharge || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>পেমেন্ট পদ্ধতি:</span>
                    <span className="font-semibold text-emerald-700 font-mono">
                      {orderData?.paymentMethod === "CASH_ON_DELIVERY" ? "ক্যাশ অন ডেলিভারি (COD)" : (orderData?.paymentMethod || "COD")}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-slate-900 text-sm">
                    <span>সর্বমোট প্রদেয় (Net Total):</span>
                    <span className="text-base text-emerald-600 font-mono font-black">
                      {formatBDT(orderData?.totalAmount || 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Purchased Products Thumbnails List */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-800 block">
                  অর্ডারের পণ্যসমূহ ({displayItems.length} টি):
                </span>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {displayItems.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.productImage || "/placeholder.jpg"}
                        alt={item.productName}
                        className="w-12 h-14 object-cover object-top rounded-lg bg-slate-200 flex-shrink-0 border border-slate-300"
                      />
                      <div className="flex-1 min-w-0 text-xs space-y-0.5">
                        <p className="font-bold text-slate-900 truncate">
                          {item.productName}
                        </p>
                        <p className="text-[11px] text-slate-600">
                          {item.variantInfo || `${item.color || "Standard"} / ${item.size || "Free Size"}`}
                          {item.sku ? ` • SKU: ${item.sku}` : ""}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          পরিমাণ: <strong className="text-slate-800">{item.quantity}</strong> ×{" "}
                          {formatBDT(item.appliedOfferPrice || item.unitSellingPrice)}
                        </p>
                      </div>
                      <div className="text-right text-xs font-bold font-mono text-emerald-700">
                        {formatBDT(item.subtotal)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ---------------- 4 FUNCTIONAL ACTION BUTTONS ---------------- */}
              <div className="pt-2 border-t border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Button 1: View My Order */}
                  <button
                    onClick={() => {
                      if (onViewOrder) {
                        onViewOrder();
                      } else if (orderData?.id) {
                        router.push(`/account/orders/${orderData.id}`);
                      } else {
                        router.push("/account/orders");
                      }
                    }}
                    type="button"
                    className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                  >
                    <Package className="w-4 h-4 fill-white" />
                    <span>অর্ডার ট্র্যাক ও বিস্তারিত (View My Order)</span>
                  </button>

                  {/* Button 2: Continue Shopping */}
                  <button
                    onClick={() => {
                      if (onContinueShopping) {
                        onContinueShopping();
                      } else {
                        router.push("/products");
                      }
                    }}
                    type="button"
                    className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>কেনাকাটা চালিয়ে যান (Continue Shopping)</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Button 3: Download / Print Invoice */}
                  <button
                    onClick={() => setIsInvoiceOpen(true)}
                    type="button"
                    className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl border border-slate-300 transition flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4 text-emerald-600" />
                    <span>ইনভয়েস ডাউনলোড / প্রিন্ট (Invoice)</span>
                  </button>

                  {/* Button 4: Share Order Summary */}
                  <button
                    onClick={handleShareOrder}
                    type="button"
                    className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl border border-slate-300 transition flex items-center justify-center gap-2"
                  >
                    {copiedShare ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-600">কপি হয়েছে! (Copied)</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-blue-600" />
                        <span>অর্ডার সামারি শেয়ার করুন (Share)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Printable Invoice Modal Triggered by Action Button */}
      {orderData && (
        <OrderInvoiceModal
          isOpen={isInvoiceOpen}
          onClose={() => setIsInvoiceOpen(false)}
          order={invoiceData}
        />
      )}
    </>
  );
}
