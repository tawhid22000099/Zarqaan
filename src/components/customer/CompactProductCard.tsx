"use client";

import Link from "next/link";
import { formatBDT } from "@/lib/format";
import { Star, Eye, ShoppingBag } from "lucide-react";
import { useState } from "react";
import Tilt3D from "@/components/effects/Tilt3D";

export interface CompactProductCardProps {
  id: string;
  name: string;
  slug: string;
  regularPrice: number;
  offerPrice?: number | null;
  images: Array<{ url: string; alt?: string | null }>;
  isAvailable?: boolean;
  availableStock?: number;
  avgRating?: number;
  reviewCount?: number;
  groupName?: string;
  rank?: number;
  salesCount?: number;
  badgeText?: string;
}

export default function CompactProductCard({
  name,
  slug,
  regularPrice,
  offerPrice,
  images,
  isAvailable = true,
  availableStock = 10,
  avgRating = 0,
  reviewCount = 0,
  rank,
  salesCount,
  badgeText,
}: CompactProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const displayImages = images && images.length > 0 ? images : [{ url: "/placeholder.jpg", alt: name }];
  const mainImage = isHovered && displayImages.length > 1 ? displayImages[1]?.url : displayImages[0]?.url || "/placeholder.jpg";
  const inStock = isAvailable && availableStock > 0;
  const hasOffer = offerPrice !== null && offerPrice !== undefined && offerPrice < regularPrice;
  const displayPrice = hasOffer ? offerPrice : regularPrice;

  // Rank badge styling
  const getRankBadge = (r: number) => {
    if (r === 1) return { bg: "bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-amber-500/30", text: "#১" };
    if (r === 2) return { bg: "bg-gradient-to-r from-slate-300 to-slate-400 text-slate-900 shadow-slate-400/30", text: "#২" };
    if (r === 3) return { bg: "bg-gradient-to-r from-amber-700 to-amber-600 text-white shadow-amber-700/30", text: "#৩" };
    if (r === 4) return { bg: "bg-blue-600 text-white shadow-blue-600/30", text: "#৪" };
    return { bg: "bg-slate-800 text-white shadow-slate-800/30", text: `#${r}` };
  };

  const rankBadge = rank ? getRankBadge(rank) : null;

  return (
    <Tilt3D maxTilt={6} scale={1.02} glare={true} className="h-full">
      <Link
        href={`/products/${slug}`}
        className="group relative flex flex-col justify-between h-full bg-white dark:bg-[#0c101b] border border-slate-200/90 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:shadow-blue-500/10 hover:border-blue-500/40 transition-all duration-300 select-none"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Compact Product Image */}
        <div className="relative aspect-square w-full overflow-hidden bg-slate-50 dark:bg-black/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mainImage}
            alt={name}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          {/* Rank Badge (Top Left) */}
          {rankBadge && (
            <div className="absolute top-2 left-2 z-10">
              <span className={`inline-flex items-center justify-center font-black text-[10px] px-2 py-0.5 rounded-full shadow-md font-mono ${rankBadge.bg}`}>
                {rankBadge.text}
              </span>
            </div>
          )}

          {/* Custom Badge or Offer Badge */}
          {badgeText ? (
            <div className="absolute top-2 right-2 z-10">
              <span className="inline-block bg-blue-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-md">
                {badgeText}
              </span>
            </div>
          ) : hasOffer ? (
            <div className="absolute top-2 right-2 z-10">
              <span className="inline-block bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-md">
                অফার
              </span>
            </div>
          ) : !inStock ? (
            <div className="absolute top-2 right-2 z-10">
              <span className="inline-block bg-zinc-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-md">
                স্টক আউট
              </span>
            </div>
          ) : null}

          {/* Hover Overlay Button */}
          <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center backdrop-blur-[1px]">
            <span className="px-3 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] font-bold flex items-center gap-1 shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform duration-200">
              <Eye className="w-3 h-3 text-blue-600" />
              <span>বিস্তারিত দেখুন</span>
            </span>
          </div>

          {/* Sales Count Pill if present */}
          {salesCount !== undefined && salesCount > 0 && (
            <div className="absolute bottom-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[8px] font-bold text-white/95">
              {salesCount}টি বিক্রি
            </div>
          )}
        </div>

        {/* Compact Content */}
        <div className="p-2 sm:p-2.5 flex flex-col justify-between flex-1 gap-1.5">
          {/* Title */}
          <div>
            <h3 className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition" title={name}>
              {name}
            </h3>
          </div>

          {/* Price & Rating */}
          <div className="space-y-1">
            <div className="flex items-baseline justify-between gap-1">
              <span className="text-xs sm:text-[13px] font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                {formatBDT(displayPrice)}
              </span>
              {hasOffer && (
                <span className="text-[10px] text-slate-400 line-through font-mono">
                  {formatBDT(regularPrice)}
                </span>
              )}
            </div>

            {/* Rating Stars */}
            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100 dark:border-white/5">
              {reviewCount > 0 && avgRating > 0 ? (
                <div className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{avgRating}</span>
                  <span className="text-slate-400 text-[9px]">({reviewCount})</span>
                </div>
              ) : (
                <span className="text-[9px] text-slate-400">নতুন পণ্য</span>
              )}

              <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold group-hover:underline flex items-center gap-0.5">
                <ShoppingBag className="w-2.5 h-2.5" /> অর্ডার
              </span>
            </div>
          </div>
        </div>
      </Link>
    </Tilt3D>
  );
}
