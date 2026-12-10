"use client";

import Link from "next/link";
import { formatBDT, getEstimatedDeliveryInfo } from "@/lib/format";
import { copyToClipboard, getProductShareUrl } from "@/lib/clipboard";
import { ShoppingBag, Eye, Star, Share2, Check, Heart, PhoneCall, MessageCircle, Truck } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Tilt3D from "@/components/effects/Tilt3D";

export interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  description: string;
  regularPrice: number;
  offerPrice?: number | null;
  availableStock: number;
  isAvailable: boolean;
  images: Array<{ url: string; alt?: string | null }>;
  sizes?: string[];
  colors?: string[];
  avgRating?: number;
  reviewCount?: number;
  slideshowInterval?: number | null;
  group?: { name: string; slug: string } | null;
  variants?: Array<{ id: string; size: string; color: string; stockQuantity: number; isAvailable: boolean }>;
}

export default function ProductCard({
  name,
  slug,
  description,
  regularPrice,
  offerPrice,
  availableStock,
  isAvailable,
  images,
  sizes = [],
  colors = [],
  avgRating = 0,
  reviewCount = 0,
  variants = [],
}: ProductCardProps) {
  const [addingToCart, setAddingToCart] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isWished, setIsWished] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const displayImages = images && images.length > 0 ? images : [{ url: "/placeholder.jpg", alt: name }];
  // Stable primary image; switches to secondary image smoothly only on hover if available
  const mainImage = isHovered && displayImages.length > 1 ? displayImages[1]?.url : displayImages[0]?.url || "/placeholder.jpg";
  const inStock = isAvailable && availableStock > 0;
  const hasOffer = offerPrice !== null && offerPrice !== undefined && offerPrice < regularPrice;
  const displayPrice = hasOffer ? offerPrice : regularPrice;

  // Rokomari-style estimated delivery info
  const deliveryInfo = getEstimatedDeliveryInfo();

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const shareUrl = getProductShareUrl(slug);

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: name,
          text: `${name} - Zarqaan Luxury Collection`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    const success = await copyToClipboard(shareUrl);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!inStock || addingToCart) return;

    setAddingToCart(true);
    try {
      const firstAvailableVariant = variants.find((v) => v.isAvailable && v.stockQuantity > 0);

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: slug,
          variantId: firstAvailableVariant?.id || null,
          quantity: 1,
        }),
      });

      if (res.ok) {
        setAddedSuccess(true);
        window.dispatchEvent(new Event("cartUpdated"));
        setTimeout(() => setAddedSuccess(false), 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAddingToCart(false);
    }
  };

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWished(!isWished);
  };

  return (
    <Tilt3D
      maxTilt={8}
      scale={1.025}
      glare={true}
      className="group relative h-full glass-card-3d overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-xl hover:shadow-blue-500/12 transition-all duration-300"
    >
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Container with Badges & Action Buttons */}
        <div className="relative aspect-[3/4] overflow-hidden bg-slate-50 dark:bg-[#070a12] rounded-t-2xl">
          {/* Main Product Link */}
          <Link
            href={`/products/${slug}`}
            className="block w-full h-full relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={mainImage}
              alt={name}
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />

            {/* Hover overlay button on desktop */}
            <div className="hidden sm:flex absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center justify-center backdrop-blur-[2px]">
              <span className="bg-white/95 text-slate-900 text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-2xl hover:bg-white transition-transform group-hover:scale-105">
                <Eye className="w-3.5 h-3.5 text-blue-600" /> বিস্তারিত দেখুন
              </span>
            </div>
          </Link>

          {/* Discreet image indicator badge if multiple photos exist */}
          {displayImages.length > 1 && (
            <div className="absolute bottom-2.5 right-2.5 z-10 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[9px] font-semibold text-white/90 pointer-events-none">
              {displayImages.length}টি ফটো
            </div>
          )}

          {/* Floating Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10 pointer-events-none">
            {hasOffer && (
              <span className="badge-3d bg-blue-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-lg">
                অফার
              </span>
            )}
            {!inStock && (
              <span className="badge-3d bg-rose-600/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-lg">
                স্টক আউট
              </span>
            )}
          </div>

          {/* Top Right Floating Action Icons */}
          <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1.5">
            {/* Wishlist Button */}
            <button
              type="button"
              onClick={toggleWishlist}
              className={`p-2 rounded-full backdrop-blur-md transition shadow-md ${
                isWished
                  ? "bg-rose-600 text-white shadow-rose-600/40"
                  : "bg-white/80 dark:bg-black/60 hover:bg-white dark:hover:bg-black/85 text-slate-700 dark:text-zinc-300 hover:text-rose-500 border border-white/80 dark:border-white/10"
              }`}
              title={isWished ? "পছন্দ থেকে সরান" : "পছন্দ করুন"}
              aria-label="Wishlist"
            >
              <Heart className={`w-3.5 h-3.5 ${isWished ? "fill-white" : ""}`} />
            </button>

            {/* Quick Share Button */}
            <button
              type="button"
              onClick={handleShare}
              className="p-2 rounded-full bg-white/80 dark:bg-black/60 hover:bg-white dark:hover:bg-black/85 backdrop-blur-md text-slate-700 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-white border border-white/80 dark:border-white/10 transition shadow-md"
              title="পণ্যটি শেয়ার বা লিংক কপি করুন"
              aria-label="শেয়ার করুন"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Share2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Copied Feedback Badge */}
          {copied && (
            <div className="absolute top-16 right-2.5 z-30 bg-emerald-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-md shadow-xl animate-in fade-in duration-200">
              লিংক কপি হয়েছে!
            </div>
          )}
        </div>

        {/* Product Details Content */}
        <div className="p-2.5 sm:p-4 space-y-1.5 sm:space-y-2">
          {/* Product Name */}
          <Link href={`/products/${slug}`} className="block">
            <h3 className="text-slate-900 dark:text-white font-semibold text-xs sm:text-sm line-clamp-1 hover:text-blue-600 dark:hover:text-blue-400 transition">
              {name}
            </h3>
          </Link>

          {/* Price & Rating Row */}
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-baseline gap-1 sm:gap-1.5">
              <span className="text-xs sm:text-base font-extrabold text-blue-600 dark:text-blue-400 tracking-tight">
                {formatBDT(displayPrice)}
              </span>
              {hasOffer && (
                <span className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 line-through font-medium">
                  {formatBDT(regularPrice)}
                </span>
              )}
            </div>

            {/* Rating Stars with Score */}
            {reviewCount > 0 ? (
              <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-amber-500">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="font-bold text-slate-900 dark:text-white">{avgRating}</span>
                <span className="text-slate-400 dark:text-slate-500 text-[9px] sm:text-[10px]">({reviewCount})</span>
              </div>
            ) : (
              <span className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 font-medium">নতুন</span>
            )}
          </div>

          {/* Rokomari Style Estimated Delivery Box */}
          <div className="flex items-center gap-1.5 text-[9px] sm:text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/40 px-2 py-1 rounded-lg">
            <Truck className="w-3 h-3 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="line-clamp-1">
              পৌঁছাবে: <strong>{deliveryInfo.dhakaDate}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Footer Add To Cart & Call/WhatsApp Order Buttons */}
      <div className="p-2.5 sm:p-4 pt-0 space-y-1.5 sm:space-y-2">
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!inStock || addingToCart}
          className={`w-full flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 px-2.5 sm:px-3 text-[11px] sm:text-xs font-bold rounded-xl transition duration-200 shadow-md btn-3d btn-3d-shine ${
            inStock
              ? addedSuccess
                ? "bg-emerald-600 text-white shadow-emerald-600/40"
                : "bg-blue-600 hover:bg-blue-500 text-white hover:shadow-blue-600/40"
              : "bg-slate-200 dark:bg-[#242424] text-slate-400 dark:text-[#71717A] cursor-not-allowed"
          }`}
          title={inStock ? "শপিং ব্যাগে যুক্ত করুন" : "বর্তমানে স্টক আউট"}
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span>
            {addedSuccess ? (
              "ব্যাগে যুক্ত ✓"
            ) : inStock ? (
              <>
                <span className="sm:hidden">অর্ডার করুন</span>
                <span className="hidden sm:inline">অর্ডার করুন / Add to Cart</span>
              </>
            ) : (
              "স্টক আউট"
            )}
          </span>
        </button>

        {/* Direct Call & WhatsApp Action Row */}
        <div className="grid grid-cols-2 gap-1.5">
          <a
            href="tel:8801700000000"
            className="flex items-center justify-center gap-1 py-1.5 px-1.5 sm:px-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white rounded-lg text-[10px] font-bold transition"
            title="সরাসরি কল করে অর্ডার দিন"
          >
            <PhoneCall className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>কল</span>
          </a>

          <a
            href={`https://wa.me/8801700000000?text=${encodeURIComponent(
              `হ্যালো, আমি Zarqaan থেকে "${name}" অর্ডার করতে চাই। মূল্য: ${formatBDT(displayPrice)}।`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1 py-1.5 px-1.5 sm:px-2 bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/30 text-[#128C7E] dark:text-[#25D366] rounded-lg text-[10px] font-bold transition"
            title="হোয়াটসঅ্যাপে সরাসরি অর্ডার দিন"
          >
            <MessageCircle className="w-3 h-3 shrink-0" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </Tilt3D>
  );
}
