"use client";

import Link from "next/link";
import { formatBDT } from "@/lib/format";
import { ShoppingBag, Eye, Star } from "lucide-react";
import { useState } from "react";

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

  const mainImage = images && images.length > 0 ? images[0].url : "/placeholder.jpg";
  const inStock = isAvailable && availableStock > 0;
  const hasOffer = offerPrice !== null && offerPrice !== undefined && offerPrice < regularPrice;
  const displayPrice = hasOffer ? offerPrice : regularPrice;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!inStock || addingToCart) return;

    setAddingToCart(true);
    try {
      // Pick first available variant if exists
      const firstAvailableVariant = variants.find((v) => v.isAvailable && v.stockQuantity > 0);

      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: slug, // or product id passed in API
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

  return (
    <div className="group relative bg-[#111111] border border-[#292929] hover:border-[#3f3f46] rounded-xl overflow-hidden transition-all duration-300 flex flex-col justify-between shadow-lg">
      <div>
        {/* Image Container with Badges */}
        <Link href={`/products/${slug}`} className="block relative aspect-[3/4] overflow-hidden bg-[#181818]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mainImage}
            alt={name}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            {hasOffer && (
              <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                অফার
              </span>
            )}
            {!inStock && (
              <span className="bg-red-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                স্টক আউট
              </span>
            )}
          </div>

          {/* Hover overlay button on desktop */}
          <div className="hidden sm:flex absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 items-center justify-center gap-2">
            <span className="bg-white text-black text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
              <Eye className="w-3.5 h-3.5" /> বিস্তারিত দেখুন
            </span>
          </div>
        </Link>

        {/* Content */}
        <div className="p-3 sm:p-4 space-y-2">
          {/* Rating if present */}
          {reviewCount > 0 && (
            <div className="flex items-center gap-1 text-[11px] text-amber-400">
              <Star className="w-3 h-3 fill-amber-400" />
              <span>{avgRating}</span>
              <span className="text-[#71717A]">({reviewCount})</span>
            </div>
          )}

          {/* Product Name */}
          <Link href={`/products/${slug}`} className="block">
            <h3 className="text-white font-medium text-xs sm:text-sm line-clamp-1 hover:text-emerald-400 transition">
              {name}
            </h3>
          </Link>

          {/* Short Description */}
          <p className="text-[11px] text-[#A1A1AA] line-clamp-1 leading-snug">
            {description}
          </p>

          {/* Colors & Sizes indicators */}
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            {sizes.slice(0, 3).map((s) => (
              <span
                key={s}
                className="text-[9px] bg-[#181818] border border-[#292929] px-1.5 py-0.5 rounded text-[#A1A1AA]"
              >
                {s}
              </span>
            ))}
            {sizes.length > 3 && (
              <span className="text-[9px] text-[#71717A]">+{sizes.length - 3}</span>
            )}

            {colors.length > 0 && (
              <span className="text-[9px] text-[#71717A] ml-auto">
                {colors.length} {colors.length === 1 ? "কালার" : "কালারস"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Price & Buttons */}
      <div className="p-3 sm:p-4 pt-0 border-t border-[#181818]/60 mt-2">
        <div className="flex items-baseline gap-1.5 mb-2.5">
          <span className="text-sm sm:text-base font-bold text-white tracking-tight">
            {formatBDT(displayPrice)}
          </span>
          {hasOffer && (
            <span className="text-xs text-[#71717A] line-through">
              {formatBDT(regularPrice)}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-1.5">
          <Link
            href={`/products/${slug}`}
            className="flex items-center justify-center gap-1 py-1.5 px-2 bg-[#181818] hover:bg-[#222222] border border-[#292929] text-white text-xs font-medium rounded-lg transition"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>দেখুন</span>
          </Link>

          <button
            onClick={handleQuickAdd}
            disabled={!inStock || addingToCart}
            className={`flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-medium rounded-lg transition ${
              inStock
                ? addedSuccess
                  ? "bg-emerald-600 text-white"
                  : "bg-white text-black hover:bg-[#E4E4E7]"
                : "bg-[#292929] text-[#71717A] cursor-not-allowed"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{addedSuccess ? "যুক্ত হয়েছে" : inStock ? "ব্যাগ" : "স্টক আউট"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
