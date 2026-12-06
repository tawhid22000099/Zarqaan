"use client";

import { useState, useRef } from "react";
import CompactProductCard from "@/components/customer/CompactProductCard";
import { ProductCardProps } from "@/components/customer/ProductCard";
import { ChevronLeft, ChevronRight, Pause, Play, TrainTrack, ArrowRightLeft } from "lucide-react";

interface GroupTrainMarqueeProps {
  products: ProductCardProps[];
  direction?: "rtl" | "ltr";
  groupName?: string;
  speed?: "normal" | "slow" | "fast";
}

export default function GroupTrainMarquee({
  products,
  groupName = "কালেকশন",
  speed = "normal",
}: GroupTrainMarqueeProps) {
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const topContainerRef = useRef<HTMLDivElement>(null);
  const bottomContainerRef = useRef<HTMLDivElement>(null);

  if (!products || products.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-slate-500 bg-slate-50 dark:bg-white/5 rounded-2xl border border-dashed border-slate-200 dark:border-white/10">
        এই গ্রুপে বর্তমানে কোনো পণ্য নেই।
      </div>
    );
  }

  // Base list preparation (ensure enough items for continuous seamless loop)
  let baseTop: ProductCardProps[] = [...products];
  while (baseTop.length < 8) {
    baseTop = [...baseTop, ...products];
  }

  // Shift bottom list by offset so top and bottom rows show different products
  let baseBottom: ProductCardProps[] = [];
  if (baseTop.length > 1) {
    baseBottom = [...baseTop.slice(1), baseTop[0]];
  } else {
    baseBottom = [...baseTop];
  }

  // Duplicate for 100% seamless infinite marquee
  const topLineItems = [...baseTop, ...baseTop];
  const bottomLineItems = [...baseBottom, ...baseBottom];

  const speedClass =
    speed === "fast"
      ? "train-track-fast"
      : speed === "slow"
      ? "train-track-slow"
      : "";

  // Manual scroll handler for both lines
  const handleScrollManual = (offset: number) => {
    setIsManuallyPaused(true);
    if (topContainerRef.current) {
      topContainerRef.current.scrollBy({ left: offset, behavior: "smooth" });
    }
    if (bottomContainerRef.current) {
      bottomContainerRef.current.scrollBy({ left: -offset, behavior: "smooth" });
    }
  };

  return (
    <div className="train-wrapper relative space-y-3 select-none">
      {/* Top Train Status & Control Bar */}
      <div className="flex items-center justify-between px-1 text-xs">
        {/* Train Indicator Pill */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-500/30 text-blue-700 dark:text-blue-400 font-bold text-[11px] shadow-sm">
            <TrainTrack className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-pulse" />
            <span>উপরে (➔ বামে) • নিচে (ডানে ➔)</span>
          </span>

          <span className="hidden sm:inline-block text-[10px] text-slate-500 dark:text-slate-400 font-medium">
            (এক সারিতে ২টি করে কার্ড • বিপরীতমুখী স্লাইডার • মাউস রাখলে থামবে)
          </span>
        </div>

        {/* Train Manual Navigation Controls */}
        <div className="flex items-center gap-1.5">
          {/* Pause / Play Button */}
          <button
            type="button"
            onClick={() => setIsManuallyPaused(!isManuallyPaused)}
            className={`p-1.5 rounded-full border transition flex items-center gap-1 text-[11px] font-semibold px-2.5 ${
              isManuallyPaused
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-slate-50"
            }`}
            title={isManuallyPaused ? "ট্রেন আবার চালু করুন" : "ট্রেন থামান"}
          >
            {isManuallyPaused ? (
              <>
                <Play className="w-3 h-3 fill-white" />
                <span className="hidden sm:inline">চালু করুন</span>
              </>
            ) : (
              <>
                <Pause className="w-3 h-3 fill-slate-700 dark:fill-slate-300" />
                <span className="hidden sm:inline">থামান</span>
              </>
            )}
          </button>

          {/* Previous Arrow */}
          <button
            type="button"
            onClick={() => handleScrollManual(-240)}
            className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 hover:border-blue-500 text-slate-700 dark:text-white flex items-center justify-center transition hover:scale-105 active:scale-95 shadow-sm"
            aria-label="Previous"
            title="স্ক্রোল করুন"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Next Arrow */}
          <button
            type="button"
            onClick={() => handleScrollManual(240)}
            className="w-7 h-7 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 hover:border-blue-500 text-slate-700 dark:text-white flex items-center justify-center transition hover:scale-105 active:scale-95 shadow-sm"
            aria-label="Next"
            title="স্ক্রোল করুন"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Two Parallel Tracks moving in Opposite Directions */}
      <div className="space-y-3">
        {/* LINE 1: Top Track -> Moves Right to Left (RTL: ডান দিক থেকে বাম দিকে) */}
        <div
          ref={topContainerRef}
          className="relative overflow-x-auto no-scrollbar py-1 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8"
        >
          <div
            className={`train-track-rtl ${speedClass} ${
              isManuallyPaused ? "train-paused" : ""
            } gap-2.5 sm:gap-4 items-stretch`}
          >
            {topLineItems.map((prod, index) => (
              <div
                key={`top-${prod.id}-${index}`}
                className="w-[calc(50vw-22px)] max-w-[170px] min-w-[140px] sm:w-[170px] shrink-0 h-[220px] sm:h-[235px] transition-transform duration-300 hover:z-20"
              >
                <CompactProductCard
                  id={prod.id}
                  name={prod.name}
                  slug={prod.slug}
                  regularPrice={prod.regularPrice}
                  offerPrice={prod.offerPrice}
                  images={prod.images}
                  isAvailable={prod.isAvailable}
                  availableStock={prod.availableStock}
                  avgRating={prod.avgRating}
                  reviewCount={prod.reviewCount}
                  groupName={prod.group?.name}
                />
              </div>
            ))}
          </div>
        </div>

        {/* LINE 2: Bottom Track -> Moves Left to Right (LTR: বাম দিক থেকে ডান দিকে) */}
        <div
          ref={bottomContainerRef}
          className="relative overflow-x-auto no-scrollbar py-1 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8"
        >
          <div
            className={`train-track-ltr ${speedClass} ${
              isManuallyPaused ? "train-paused" : ""
            } gap-2.5 sm:gap-4 items-stretch`}
          >
            {bottomLineItems.map((prod, index) => (
              <div
                key={`bottom-${prod.id}-${index}`}
                className="w-[calc(50vw-22px)] max-w-[170px] min-w-[140px] sm:w-[170px] shrink-0 h-[220px] sm:h-[235px] transition-transform duration-300 hover:z-20"
              >
                <CompactProductCard
                  id={prod.id}
                  name={prod.name}
                  slug={prod.slug}
                  regularPrice={prod.regularPrice}
                  offerPrice={prod.offerPrice}
                  images={prod.images}
                  isAvailable={prod.isAvailable}
                  availableStock={prod.availableStock}
                  avgRating={prod.avgRating}
                  reviewCount={prod.reviewCount}
                  groupName={prod.group?.name}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
