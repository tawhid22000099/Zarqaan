"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatBDT } from "@/lib/format";
import { Trash2, ShoppingBag, ArrowRight, CheckSquare, Square, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

interface CartItemData {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string;
  variantId?: string | null;
  color?: string | null;
  size?: string | null;
  sku?: string | null;
  regularPrice: number;
  offerPrice?: number | null;
  price: number;
  quantity: number;
  availableStock: number;
  isAvailable: boolean;
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItemData[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Load cart items
  const loadCart = () => {
    fetch("/api/cart")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.items) {
          setItems(data.items);
          // By default, select all available in-stock items
          const validIds = new Set<string>(
            data.items
              .filter((i: CartItemData) => i.isAvailable && i.availableStock > 0)
              .map((i: CartItemData) => i.id)
          );
          setSelectedIds(validIds);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCart();
  }, []);

  // Update item quantity
  const handleUpdateQuantity = async (itemId: string, newQty: number) => {
    if (newQty < 1) {
      handleRemoveItem(itemId);
      return;
    }

    setUpdatingId(itemId);
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, quantity: newQty }),
      });

      if (res.ok) {
        setItems((prev) =>
          prev.map((item) => (item.id === itemId ? { ...item, quantity: newQty } : item))
        );
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove item
  const handleRemoveItem = async (itemId: string) => {
    try {
      const res = await fetch(`/api/cart?id=${itemId}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== itemId));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(itemId);
          return next;
        });
        window.dispatchEvent(new Event("cartUpdated"));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Selection toggles (Section 14: পৃথক Product Select বা Deselect, Select All)
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    const availableItems = items.filter((i) => i.isAvailable && i.availableStock > 0);
    if (selectedIds.size === availableItems.length) {
      // Deselect all
      setSelectedIds(new Set());
    } else {
      // Select all in stock
      setSelectedIds(new Set(availableItems.map((i) => i.id)));
    }
  };

  // Calculate totals of selected items
  const selectedItems = items.filter((i) => selectedIds.has(i.id));
  const subtotal = selectedItems.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const isFreeShipping = subtotal >= 3000;
  const shippingCharge = selectedItems.length > 0 ? (isFreeShipping ? 0 : 80) : 0;
  const totalAmount = subtotal + shippingCharge;

  // Checkout Selected Items
  const handleCheckoutSelected = () => {
    if (selectedItems.length === 0) return;

    // Format selected items for checkout
    const checkoutItems = selectedItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId || null,
      quantity: item.quantity,
      productName: item.productName,
      productImage: item.productImage,
      color: item.color || null,
      size: item.size || null,
      sku: item.sku || null,
      price: item.price,
      regularPrice: item.regularPrice,
    }));

    if (typeof window !== "undefined") {
      sessionStorage.setItem("zarqaan_cart_checkout", JSON.stringify(checkoutItems));
    }

    router.push("/checkout?mode=cart");
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-[#A1A1AA] space-y-3">
        <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm">শপিং ব্যাগ প্রস্তুত করা হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight flex items-center gap-3">
            <ShoppingBag className="w-7 h-7 text-emerald-400" />
            শপিং ব্যাগ / কার্ট ({items.length})
          </h1>
          <p className="text-xs text-[#A1A1AA] mt-1">
            পণ্য নির্বাচন করুন এবং সরাসরি চেকআউটের মাধ্যমে অর্ডার নিশ্চিত করুন।
          </p>
        </div>

        <Link
          href="/products"
          className="text-xs text-emerald-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
        >
          <span>আরও কেনাকাটা করুন</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items List (col-span-2) */}
          <div className="lg:col-span-2 space-y-4">
            {/* Select All Bar */}
            <div className="bg-[#111111] border border-[#292929] rounded-xl p-3 sm:p-4 flex items-center justify-between">
              <button
                onClick={handleSelectAll}
                className="flex items-center gap-2 text-xs font-semibold text-white hover:text-emerald-400 transition"
              >
                {selectedIds.size > 0 && selectedIds.size === items.filter((i) => i.isAvailable && i.availableStock > 0).length ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Square className="w-4 h-4 text-[#A1A1AA]" />
                )}
                <span>সবগুলো নির্বাচন করুন (Select All)</span>
              </button>

              <span className="text-xs text-[#A1A1AA]">
                নির্বাচিত: <span className="text-white font-bold">{selectedIds.size}</span> টি
              </span>
            </div>

            {/* Cart Items */}
            <div className="space-y-3">
              {items.map((item) => {
                const isSelected = selectedIds.has(item.id);
                const inStock = item.isAvailable && item.availableStock > 0;

                return (
                  <div
                    key={item.id}
                    className={`bg-[#111111] border rounded-2xl p-4 transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                      isSelected
                        ? "border-emerald-500/60 shadow-md"
                        : "border-[#292929] opacity-80"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 w-full sm:w-auto">
                      {/* Checkbox */}
                      <button
                        onClick={() => inStock && toggleSelect(item.id)}
                        disabled={!inStock}
                        className="text-[#A1A1AA] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>

                      {/* Thumbnail */}
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="relative w-16 h-20 rounded-lg overflow-hidden bg-[#181818] border border-[#292929] flex-shrink-0"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-full h-full object-cover object-top"
                        />
                      </Link>

                      {/* Product details */}
                      <div className="space-y-1">
                        <Link
                          href={`/products/${item.productSlug}`}
                          className="text-xs sm:text-sm font-semibold text-white hover:text-emerald-400 transition line-clamp-1"
                        >
                          {item.productName}
                        </Link>

                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A1AA]">
                          {item.color && (
                            <span>রং: <strong className="text-white">{item.color}</strong></span>
                          )}
                          {item.size && (
                            <span>সাইজ: <strong className="text-white">{item.size}</strong></span>
                          )}
                        </div>

                        {/* Price */}
                        <div className="flex items-baseline gap-2 pt-0.5">
                          <span className="text-xs sm:text-sm font-bold text-white">
                            {formatBDT(item.price)}
                          </span>
                          {item.offerPrice && item.offerPrice < item.regularPrice && (
                            <span className="text-[10px] text-[#71717A] line-through">
                              {formatBDT(item.regularPrice)}
                            </span>
                          )}
                        </div>

                        {!inStock && (
                          <div className="flex items-center gap-1 text-[10px] text-red-400 pt-1 font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            <span>বর্তমানে স্টক আউট</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right side: Quantity & Subtotal & Remove */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-[#181818]">
                      {/* Quantity Controls */}
                      <div className="flex items-center bg-[#181818] border border-[#292929] rounded-lg">
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          disabled={updatingId === item.id}
                          className="px-2.5 py-1 text-xs text-white hover:bg-[#222222] rounded-l-lg transition disabled:opacity-40"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-bold font-mono text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={updatingId === item.id || item.quantity >= item.availableStock}
                          className="px-2.5 py-1 text-xs text-white hover:bg-[#222222] rounded-r-lg transition disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      {/* Item Total */}
                      <div className="text-right min-w-[70px]">
                        <span className="text-xs sm:text-sm font-bold text-white">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-[#71717A] hover:text-red-400 p-1.5 transition"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Summary Sidebar (col-span-1) */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-[#111111] border border-[#292929] rounded-2xl p-5 sm:p-6 space-y-4 sticky top-24">
              <h2 className="text-base font-serif font-bold text-white border-b border-[#292929] pb-3">
                অর্ডার সারাংশ
              </h2>

              <div className="space-y-2.5 text-xs text-[#A1A1AA]">
                <div className="flex justify-between">
                  <span>নির্বাচিত পণ্যের মোট মূল্য:</span>
                  <span className="font-semibold text-white">{formatBDT(subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span>ডেলিভারি চার্জ:</span>
                  <span className="font-semibold text-white">
                    {shippingCharge === 0 ? "ফ্রি শিপিং (৳০)" : formatBDT(shippingCharge)}
                  </span>
                </div>

                {subtotal > 0 && subtotal < 3000 && (
                  <p className="text-[11px] text-emerald-400/80 bg-emerald-950/30 p-2 rounded-lg border border-emerald-900/30">
                    ৳{3000 - subtotal} টাকার পণ্য যোগ করলেই ফ্রি ডেলিভারি!
                  </p>
                )}

                <div className="border-t border-[#292929] pt-3 flex justify-between text-sm font-bold text-white">
                  <span>সর্বমোট প্রদেয়:</span>
                  <span className="text-emerald-400 text-base">{formatBDT(totalAmount)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleCheckoutSelected}
                disabled={selectedItems.length === 0}
                className="w-full py-3.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-lg disabled:bg-[#292929] disabled:text-[#71717A] disabled:cursor-not-allowed"
              >
                <span>অর্ডার করুন ({selectedItems.length} টি আইটেম)</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-[11px] text-center text-[#71717A] space-y-1 pt-1">
                <p>ক্যাশ অন ডেলিভারি (পণ্য পেয়ে মূল্য পরিশোধ)</p>
                <p>সারা বাংলাদেশে নিরাপদ ডেলিভারি</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-[#111111] border border-[#292929] rounded-2xl p-6 space-y-4">
          <ShoppingBag className="w-12 h-12 text-[#3f3f46] mx-auto" />
          <h2 className="text-lg font-bold text-white">আপনার শপিং ব্যাগটি খালি</h2>
          <p className="text-xs text-[#71717A] max-w-sm mx-auto">
            আপনার পছন্দের পাঞ্জাবি ও শার্টগুলো ব্যাগে যোগ করুন এবং আকর্ষণীয় অফারে কেনাকাটা করুন।
          </p>
          <Link
            href="/products"
            className="inline-block px-6 py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-[#E4E4E7] transition shadow-md"
          >
            কালেকশন ব্রাউজ করুন
          </Link>
        </div>
      )}
    </div>
  );
}
