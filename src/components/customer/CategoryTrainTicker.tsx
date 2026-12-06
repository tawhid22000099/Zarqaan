"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  coverImage?: string | null;
  productCount: number;
}

interface CategoryTrainTickerProps {
  categories: CategoryItem[];
}

export default function CategoryTrainTicker({ categories }: CategoryTrainTickerProps) {
  if (!categories || categories.length === 0) return null;

  // Duplicate items for infinite seamless scroll
  let repeated = [...categories];
  while (repeated.length < 12) {
    repeated = [...repeated, ...categories];
  }
  const tickerItems = [...repeated, ...repeated];

  return (
    <div className="relative overflow-hidden py-4 border-y border-slate-200/90 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.02] backdrop-blur-sm group">
      {/* Subtle Side Fade Gradients */}
      <div className="absolute left-0 inset-y-0 w-12 sm:w-20 bg-gradient-to-r from-white dark:from-[#0a0a0a] to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 inset-y-0 w-12 sm:w-20 bg-gradient-to-l from-white dark:from-[#0a0a0a] to-transparent z-10 pointer-events-none" />

      {/* Marquee Track */}
      <div className="flex w-max train-track-rtl group-hover:[animation-play-state:paused] gap-3 sm:gap-4 items-center">
        {tickerItems.map((cat, idx) => (
          <Link
            key={`${cat.id}-${idx}`}
            href={`/groups/${cat.slug}`}
            className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 hover:border-blue-500 shadow-sm hover:shadow-md transition-all duration-200 shrink-0 hover:scale-105"
          >
            <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-100 dark:bg-zinc-800 shrink-0 border border-slate-200 dark:border-zinc-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  cat.coverImage ||
                  "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=200&auto=format&fit=crop"
                }
                alt={cat.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 whitespace-nowrap">
                {cat.name}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                {cat.productCount} টি পণ্য
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
