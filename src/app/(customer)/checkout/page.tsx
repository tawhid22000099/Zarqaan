"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatBDT } from "@/lib/format";
import { ShieldCheck, Truck, CheckCircle2, AlertCircle, ShoppingBag, ArrowLeft } from "lucide-react";
import Link from "next/link";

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
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    orderNumber: string;
    totalAmount: number;
    phone: string;
    deliveryAddress: string;
  } | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");

  useEffect(() => {
    // 1. Check customer session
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

    // 2. Load items from sessionStorage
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
  const shippingCharge = subtotal >= 3000 ? 0 : 80;
  const totalAmount = subtotal + shippingCharge;

  // Handle Order Submit
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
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
    try {
      const payload = {
        fullName: fullName.trim(),
        phone: phone.trim(),
        whatsappNumber: whatsappNumber.trim() || null,
        deliveryAddress: deliveryAddress.trim(),
        deliveryInstructions: deliveryInstructions.trim() || null,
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
      if (!res.ok) {
        throw new Error(data.error || "অর্ডার প্রক্রিয়াকরণে সমস্যা হয়েছে।");
      }

      // Success: clean checkout session
      sessionStorage.removeItem("zarqaan_direct_checkout");
      sessionStorage.removeItem("zarqaan_cart_checkout");
      window.dispatchEvent(new Event("cartUpdated"));

      setConfirmedOrder({
        id: data.order.id,
        orderNumber: data.order.orderNumber,
        totalAmount: data.order.totalAmount,
        phone: data.order.phone,
        deliveryAddress: data.order.deliveryAddress,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "অর্ডার সম্পন্ন করা সম্ভব হয়নি।";
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto py-20 text-center text-[#A1A1AA] space-y-3">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">চেকআউট প্রস্তুত করা হচ্ছে...</p>
      </div>
    );
  }

  // ---------------- ORDER SUCCESS VIEW ----------------
  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 sm:py-20">
        <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 sm:p-10 text-center space-y-6 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              অর্ডার সফল হয়েছে!
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">
              ZARQAAN এ আপনার কেনাকাটা সম্পন্ন হয়েছে
            </h1>
            <p className="text-xs sm:text-sm text-[#A1A1AA]">
              আপনার অর্ডার নম্বর:{" "}
              <strong className="text-white font-mono text-base px-2 py-0.5 bg-[#181818] rounded border border-[#292929]">
                {confirmedOrder.orderNumber}
              </strong>
            </p>
          </div>

          <div className="bg-[#181818] border border-[#292929] p-4 rounded-xl text-left space-y-2 text-xs text-[#A1A1AA]">
            <div className="flex justify-between">
              <span>মোট প্রদেয় মূল্য (ক্যাশ অন ডেলিভারি):</span>
              <span className="font-bold text-white text-sm">
                {formatBDT(confirmedOrder.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>যোগাযোগের নম্বর:</span>
              <span className="font-mono text-white">{confirmedOrder.phone}</span>
            </div>
            <div className="pt-2 border-t border-[#292929]">
              <span className="block text-[#71717A] text-[11px]">ডেলিভারি ঠিকানা:</span>
              <span className="text-white">{confirmedOrder.deliveryAddress}</span>
            </div>
          </div>

          <p className="text-xs text-[#71717A] leading-relaxed">
            খুব দ্রুত আমাদের ডেলিভারি টিম আপনার পার্সেল প্রস্তুত করবে। অর্ডার স্ট্যাটাস দেখতে আপনার অ্যাকাউন্টের &quot;আমার অর্ডার&quot; পাতায় প্রবেশ করুন।
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href={`/account/orders/${confirmedOrder.id}`}
              className="flex-1 py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm rounded-xl transition text-center shadow-md"
            >
              অর্ডারের বিস্তারিত ও ট্র্যাকিং দেখুন
            </Link>
            <Link
              href="/"
              className="py-3 px-6 bg-[#181818] hover:bg-[#222222] text-white border border-[#292929] text-xs sm:text-sm font-medium rounded-xl transition text-center"
            >
              হোম পেজে ফিরে যান
            </Link>
          </div>
        </div>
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
          className="p-2 rounded-xl bg-[#111111] border border-[#292929] text-[#A1A1AA] hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            অর্ডার নিশ্চিতকরণ ও চেকআউট
          </h1>
          <p className="text-xs text-[#A1A1AA]">
            আপনার সঠিক ডেলিভারি ঠিকানা প্রদান করুন। পেমেন্ট পদ্ধতি: ক্যাশ অন ডেলিভারি (COD)।
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="bg-red-950/40 border border-red-800 text-red-300 p-4 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form: Delivery Information (col-span-2) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-5">
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-400" />
              ডেলিভারি তথ্য
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  আপনার পূর্ণ নাম <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="যেমনঃ তানভীর আহমেদ"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none"
                  required
                />
              </div>

              {/* Phone */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  মোবাইল নম্বর <span className="text-red-400">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="যেমনঃ 01712345678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none font-mono"
                  required
                />
              </div>

              {/* WhatsApp Number (optional) */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  হোয়াটসঅ্যাপ নম্বর (ঐচ্ছিক)
                </label>
                <input
                  type="tel"
                  placeholder="যেমনঃ 01712345678"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none font-mono"
                />
              </div>

              {/* Full Address */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  সম্পূর্ণ ডেলিভারি ঠিকানা <span className="text-red-400">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="বাড়ি/ফ্ল্যাট নম্বর, রোড, এলাকা, থানা ও জেলা উল্লেখ করুন..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none"
                  required
                />
              </div>

              {/* Delivery Instructions */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium text-[#A1A1AA]">
                  ডেলিভারি নোট বা বিশেষ নির্দেশনা (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  placeholder="যেমনঃ ফোন দিয়ে আসবেন, সিকিউরিটি গার্ডের কাছে রাখবেন..."
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  className="w-full bg-[#181818] border border-[#292929] focus:border-emerald-500 rounded-xl p-3 text-xs sm:text-sm text-white placeholder-[#71717A] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Block */}
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              পেমেন্ট পদ্ধতি
            </h2>
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/40 flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  ক্যাশ অন ডেলিভারি (Cash on Delivery)
                </span>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  ডেলিভারির সময় পার্সেল বুঝে পেয়ে মূল্য পরিশোধ করুন।
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800">
                সক্রিয়
              </span>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Selected Items Snapshot & Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 sm:p-6 space-y-5 sticky top-24">
            <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              নির্বাচিত পোশাক ({items.length})
            </h2>

            {/* Items list snapshot */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-2 rounded-xl bg-[#181818] border border-[#292929]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-12 h-16 object-cover object-top rounded-lg bg-[#111111] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 text-xs space-y-0.5">
                    <p className="font-semibold text-white truncate">{item.productName}</p>
                    <p className="text-[11px] text-[#A1A1AA]">
                      {item.color && <span>{item.color}</span>}
                      {item.size && <span> / {item.size}</span>}
                    </p>
                    <p className="text-[11px] text-[#71717A]">
                      পরিমাণ: <strong className="text-white">{item.quantity}</strong>
                    </p>
                  </div>
                  <div className="text-right text-xs font-bold text-white">
                    {formatBDT(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="border-t border-[#292929] pt-4 space-y-2 text-xs text-[#A1A1AA]">
              <div className="flex justify-between">
                <span>পণ্যের মূল্য:</span>
                <span className="font-semibold text-white">{formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>ডেলিভারি চার্জ:</span>
                <span className="font-semibold text-white">
                  {shippingCharge === 0 ? "ফ্রি (৳০)" : formatBDT(shippingCharge)}
                </span>
              </div>
              <div className="border-t border-[#292929] pt-3 flex justify-between text-sm font-bold text-white">
                <span>সর্বমোট প্রদেয়:</span>
                <span className="text-emerald-400 text-base">{formatBDT(totalAmount)}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="w-full py-4 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-xl disabled:bg-[#292929] disabled:text-[#71717A] disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{submitting ? "অর্ডার গ্রহণ করা হচ্ছে..." : "অর্ডার নিশ্চিত করুন (Confirm Order)"}</span>
            </button>

            <p className="text-[11px] text-center text-[#71717A]">
              অর্ডার সাবমিট করার মাধ্যমে আপনি ZARQAAN এর শিপিং ও রিটার্ন নীতিমালার সঙ্গে সম্মত হচ্ছেন।
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-16 text-center text-white">চেকআউট প্রস্তুত হচ্ছে...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
