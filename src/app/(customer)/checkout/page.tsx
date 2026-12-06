"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatBDT } from "@/lib/format";
import { ShieldCheck, Truck, CheckCircle2, AlertCircle, ShoppingBag, ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import OrderConfirmation3D, {
  AnimationStage,
  ConfirmedOrderData,
} from "@/components/customer/OrderConfirmation3D";

interface CheckoutItem {
  productId: string;
  variantId?: string | null;
  quantity: number;
  productName: string;
  productImage: string;
  color?: string | null;
  size?: string | null;
  sku?: string | null;
  price: number;
  regularPrice: number;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") || "direct"; // 'direct' or 'cart'

  const [items, setItems] = useState<CheckoutItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrderData | null>(null);
  const [show3DConfirmation, setShow3DConfirmation] = useState(false);
  const [animationStage, setAnimationStage] = useState<AnimationStage>("confirming");

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<"inside" | "outside">("inside");
  const [shippingSettings, setShippingSettings] = useState({
    insideDhakaFee: 80,
    outsideDhakaFee: 120,
    freeShippingThreshold: 3000,
    estimatedDelivery: "ঢাকা সিটির ভেতরে ১-২ দিন, ঢাকার বাইরে ২-৩ কার্যদিবস",
    codEnabled: true,
  });

  useEffect(() => {
    // 1. Load store settings
    fetch("/api/admin/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.storeSettings) {
          const s = data.storeSettings;
          let inside = s.defaultShippingCharge ?? 80;
          let outside = 120;
          let freeThreshold = s.freeShippingThreshold ?? 3000;
          let estTimeline = "ঢাকা সিটির ভেতরে ১-২ দিন, ঢাকার বাইরে ২-৩ কার্যদিবস";
          let cod = true;

          if (s.deliveryConfig) {
            try {
              const cfg = JSON.parse(s.deliveryConfig);
              if (cfg.insideDhakaFee !== undefined) inside = Number(cfg.insideDhakaFee);
              if (cfg.outsideDhakaFee !== undefined) outside = Number(cfg.outsideDhakaFee);
              if (cfg.freeShippingThreshold !== undefined) freeThreshold = Number(cfg.freeShippingThreshold);
              if (cfg.estimatedDelivery) estTimeline = cfg.estimatedDelivery;
              if (cfg.codEnabled !== undefined) cod = cfg.codEnabled;
            } catch {
              // ignore
            }
          }

          setShippingSettings({
            insideDhakaFee: inside,
            outsideDhakaFee: outside,
            freeShippingThreshold: freeThreshold,
            estimatedDelivery: estTimeline,
            codEnabled: cod,
          });
        }
      })
      .catch(() => {});

    // 2. Check customer session
    fetch("/api/auth/customer/me")
      .then((res) => {
        if (!res.ok) {
          // Not logged in -> redirect to login with redirect param per Section 13
          router.replace(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data?.customer) {
          setFullName(data.customer.fullName || "");
          setPhone(data.customer.phone || "");
          setDeliveryAddress(data.customer.address || "");
        }
      })
      .catch(() => {});

    // 3. Load items from sessionStorage
    const storageKey = mode === "cart" ? "zarqaan_cart_checkout" : "zarqaan_direct_checkout";
    const saved = sessionStorage.getItem(storageKey);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setItems(parsed);
        } else {
          router.replace("/cart");
        }
      } catch {
        router.replace("/cart");
      }
    } else {
      router.replace("/cart");
    }

    setLoading(false);
  }, [mode, router]);

  // Calculations
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const isFreeShipping = subtotal >= shippingSettings.freeShippingThreshold;
  const baseShippingFee =
    deliveryZone === "outside"
      ? shippingSettings.outsideDhakaFee
      : shippingSettings.insideDhakaFee;
  const shippingCharge = isFreeShipping ? 0 : baseShippingFee;
  const totalAmount = subtotal + shippingCharge;

  // Handle Order Submit
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return; // Prevent duplicate clicks / idempotent
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage("আপনার পূর্ণ নাম প্রদান করুন");
      return;
    }
    if (!phone.trim()) {
      setErrorMessage("যোগাযোগের ফোন নম্বর প্রদান করুন");
      return;
    }
    if (!deliveryAddress.trim()) {
      setErrorMessage("সম্পূর্ণ ডেলিভারি ঠিকানা প্রদান করুন");
      return;
    }
    if (items.length === 0) {
      setErrorMessage("অর্ডারে কোনো পণ্য নির্বাচন করা নেই");
      return;
    }

    setSubmitting(true);
    setShow3DConfirmation(true);
    setAnimationStage("confirming");

    try {
      const payload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        whatsappNumber: whatsappNumber.trim() || null,
        deliveryAddress: deliveryAddress.trim(),
        deliveryInstructions: deliveryInstructions.trim() || null,
        deliveryZone,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || null,
          quantity: i.quantity,
        })),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "অর্ডার প্রক্রিয়াকরণে সমস্যা হয়েছে।");
      }

      // Success: clean checkout session only upon verified order confirmation
      sessionStorage.removeItem("zarqaan_direct_checkout");
      sessionStorage.removeItem("zarqaan_cart_checkout");
      window.dispatchEvent(new Event("cartUpdated"));

      setConfirmedOrder(data.order);
      setAnimationStage("assembling");
    } catch (err: unknown) {
      setShow3DConfirmation(false);
      setSubmitting(false);
      const msg = err instanceof Error ? err.message : "অর্ডার সম্পন্ন করা সম্ভব হয়নি।";
      setErrorMessage(msg);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto py-20 text-center text-slate-500 dark:text-slate-400 space-y-3">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-medium">চেকআউট প্রস্তুত করা হচ্ছে...</p>
      </div>
    );
  }

  // ---------------- ORDER SUCCESS & 3D ANIMATION VIEW ----------------
  if (confirmedOrder) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4">
        <OrderConfirmation3D
          isOpen={true}
          stage={animationStage === "confirming" ? "details" : animationStage}
          orderData={confirmedOrder}
          purchasedItems={items.map((i) => ({
            productId: i.productId,
            productName: i.productName,
            productImage: i.productImage,
            color: i.color,
            size: i.size,
            sku: i.sku,
            quantity: i.quantity,
            unitSellingPrice: i.price,
            appliedOfferPrice: i.price,
            subtotal: i.price * i.quantity,
          }))}
          onViewOrder={() => {
            router.push(`/account/orders/${confirmedOrder.id}`);
          }}
          onContinueShopping={() => {
            router.push("/products");
          }}
        />
      </div>
    );
  }

  // ---------------- CHECKOUT FORM VIEW ----------------
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2.5 rounded-2xl glass-panel border border-slate-200/90 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:text-blue-600 transition shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-white tracking-tight text-3d-title">
            অর্ডার নিশ্চিতকরণ ও চেকআউট
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            আপনার সঠিক ডেলিভারি ঠিকানা প্রদান করুন। পেমেন্ট পদ্ধতি: ক্যাশ অন ডেলিভারি (COD)।
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 p-4 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600 dark:text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form: Delivery Information (col-span-2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel border border-slate-200/90 dark:border-white/10 rounded-3xl p-6 sm:p-7 space-y-5 shadow-sm">
            <h2 className="text-base font-serif font-bold text-slate-900 dark:text-white border-b border-slate-200/80 dark:border-white/10 pb-3 flex items-center gap-2">
              <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              ডেলিভারি তথ্য
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  আপনার পূর্ণ নাম <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="যেমনঃ তানভীর আহমেদ"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full glass-panel border border-slate-200/90 dark:border-white/10 focus:border-blue-500 rounded-xl p-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none shadow-inner"
                  required
                />
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  মোবাইল নম্বর <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="যেমনঃ 01712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full glass-panel border border-slate-200/90 dark:border-white/10 focus:border-blue-500 rounded-xl p-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none font-mono shadow-inner"
                  required
                />
              </div>

              {/* WhatsApp Number (optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  হোয়াটসঅ্যাপ নম্বর (ঐচ্ছিক)
                </label>
                <input
                  type="tel"
                  placeholder="যেমনঃ 01712345678"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full glass-panel border border-slate-200/90 dark:border-white/10 focus:border-blue-500 rounded-xl p-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none font-mono shadow-inner"
                />
              </div>

              {/* Full Address */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  সম্পূর্ণ ডেলিভারি ঠিকানা <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="বাড়ি/ফ্ল্যাট নম্বর, রোড, এলাকা, থানা ও জেলা উল্লেখ করুন..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full glass-panel border border-slate-200/90 dark:border-white/10 focus:border-blue-500 rounded-xl p-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none shadow-inner"
                  required
                />
              </div>

              {/* Delivery Zone Selector */}
              <div className="space-y-2 sm:col-span-2 pt-2 border-t border-slate-200/80 dark:border-white/10">
                <label className="text-xs font-bold text-slate-900 dark:text-white block">
                  ডেলিভারি এলাকা নির্বাচন করুন <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryZone("inside")}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                      deliveryZone === "inside"
                        ? "bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-white shadow-md shadow-blue-500/10 ring-1 ring-blue-500/30"
                        : "glass-panel border-slate-200/90 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-blue-500/40"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold block text-slate-900 dark:text-white">ঢাকা সিটির ভেতরে</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">হোম ডেলিভারি (১-২ দিন)</span>
                    </div>
                    <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400">
                      {isFreeShipping ? "ফ্রি (৳০)" : `৳${shippingSettings.insideDhakaFee}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryZone("outside")}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                      deliveryZone === "outside"
                        ? "bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-900 dark:text-white shadow-md shadow-blue-500/10 ring-1 ring-blue-500/30"
                        : "glass-panel border-slate-200/90 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-blue-500/40"
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold block text-slate-900 dark:text-white">ঢাকার বাইরে (সারাদেশে)</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">কুরিয়ার হোম ডেলিভারি (২-৩ দিন)</span>
                    </div>
                    <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400">
                      {isFreeShipping ? "ফ্রি (৳০)" : `৳${shippingSettings.outsideDhakaFee}`}
                    </span>
                  </button>
                </div>
              </div>

              {/* Delivery Instructions */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  ডেলিভারি নোট বা বিশেষ নির্দেশনা (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  placeholder="যেমনঃ ফোন দিয়ে আসবেন, সিকিউরিটি গার্ডের কাছে রাখবেন..."
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  className="w-full glass-panel border border-slate-200/90 dark:border-white/10 focus:border-blue-500 rounded-xl p-3 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none shadow-inner"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Block */}
          <div className="glass-panel border border-slate-200/90 dark:border-white/10 rounded-3xl p-6 space-y-3 shadow-sm">
            <h2 className="text-base font-serif font-bold text-slate-900 dark:text-white border-b border-slate-200/80 dark:border-white/10 pb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              পেমেন্ট পদ্ধতি
            </h2>
            <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-500/30 flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                  ক্যাশ অন ডেলিভারি (Cash on Delivery)
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  ডেলিভারির সময় পার্সেল বুঝে পেয়ে মূল্য পরিশোধ করুন।
                </p>
              </div>
              <span className="text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950/60 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800">
                সক্রিয়
              </span>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Selected Items Snapshot & Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-panel border border-slate-200/90 dark:border-white/10 rounded-3xl p-5 sm:p-6 space-y-5 sticky top-24 shadow-lg">
            <h2 className="text-base font-serif font-bold text-slate-900 dark:text-white border-b border-slate-200/80 dark:border-white/10 pb-3 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              নির্বাচিত পোশাক ({items.length})
            </h2>

            {/* Items list snapshot */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-2.5 rounded-2xl glass-card-3d border border-slate-200/90 dark:border-white/10"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-12 h-16 object-cover object-top rounded-xl bg-slate-100 dark:bg-white/5 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 text-xs space-y-0.5">
                    <p className="font-bold text-slate-900 dark:text-white truncate">{item.productName}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.color && <span>{item.color}</span>}
                      {item.size && <span> / {item.size}</span>}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      পরিমাণ: <strong className="text-slate-900 dark:text-white">{item.quantity}</strong>
                    </p>
                  </div>
                  <div className="text-right text-xs font-extrabold text-blue-600 dark:text-blue-400">
                    {formatBDT(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="border-t border-slate-200/80 dark:border-white/10 pt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>পণ্যের মূল্য:</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি চার্জ:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {shippingCharge === 0 ? "ফ্রি (৳০)" : formatBDT(shippingCharge)}
                </span>
              </div>
              <div className="border-t border-slate-200/80 dark:border-white/10 pt-3 flex justify-between text-sm font-bold text-slate-900 dark:text-white">
                <span>সর্বমোট প্রদেয়:</span>
                <span className="text-blue-600 dark:text-blue-400 text-base font-black">{formatBDT(totalAmount)}</span>
              </div>
            </div>

            {/* Submit Button with 3D tactile press and metallic shine */}
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="btn-glass-primary btn-3d-shine w-full py-4 px-4 text-white font-extrabold text-sm rounded-full transition flex items-center justify-center gap-2 shadow-xl shadow-blue-600/35 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>অর্ডার প্রসেস হচ্ছে...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>অর্ডার নিশ্চিত করুন (Confirm Order)</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
              অর্ডার সাবমিট করার মাধ্যমে আপনি ZARQAAN এর শিপিং ও রিটার্ন নীতিমালার সঙ্গে সম্মত হচ্ছেন।
            </p>
          </div>
        </div>
      </form>

      {/* 3D Order Confirmation Overlay (Active while submitting, packing & success celebration) */}
      {show3DConfirmation && (
        <OrderConfirmation3D
          isOpen={show3DConfirmation}
          stage={animationStage}
          orderData={null}
          purchasedItems={items.map((i) => ({
            productId: i.productId,
            productName: i.productName,
            productImage: i.productImage,
            color: i.color,
            size: i.size,
            sku: i.sku,
            quantity: i.quantity,
            unitSellingPrice: i.price,
            appliedOfferPrice: i.price,
            subtotal: i.price * i.quantity,
          }))}
          onViewOrder={() => {
            router.push("/account/orders");
          }}
          onContinueShopping={() => {
            router.push("/products");
          }}
        />
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-slate-600 dark:text-slate-300">চেকআউট প্রস্তুত হচ্ছে...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
