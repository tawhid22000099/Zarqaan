"use client";

import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Truck, RefreshCw } from "lucide-react";
import Tilt3D from "@/components/effects/Tilt3D";

interface GroupShowcaseBannerProps {
  name: string;
  slug: string;
  description?: string | null;
  coverImage?: string | null;
  productCount: number;
  index: number;
}

export default function GroupShowcaseBanner({
  name,
  slug,
  description,
  coverImage,
  productCount,
  index,
}: GroupShowcaseBannerProps) {
  // Curated color themes per group index to give each category its own signature look
  const themePresets = [
    {
      bgGradient: "from-blue-900/90 via-slate-900 to-black",
      accentText: "text-blue-400",
      badgeBg: "bg-blue-500/20 text-blue-300 border-blue-400/30",
      btnClass: "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30",
      glowColor: "rgba(59, 130, 246, 0.2)",
    },
    {
      bgGradient: "from-amber-950/90 via-stone-900 to-black",
      accentText: "text-amber-400",
      badgeBg: "bg-amber-500/20 text-amber-300 border-amber-400/30",
      btnClass: "bg-amber-600 hover:bg-amber-500 text-black font-bold shadow-amber-600/30",
      glowColor: "rgba(245, 158, 11, 0.2)",
    },
    {
      bgGradient: "from-emerald-950/90 via-slate-900 to-black",
      accentText: "text-emerald-400",
      badgeBg: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
      btnClass: "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30",
      glowColor: "rgba(16, 185, 129, 0.2)",
    },
    {
      bgGradient: "from-indigo-950/90 via-slate-900 to-black",
      accentText: "text-indigo-400",
      badgeBg: "bg-indigo-500/20 text-indigo-300 border-indigo-400/30",
      btnClass: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30",
      glowColor: "rgba(99, 102, 241, 0.2)",
    },
    {
      bgGradient: "from-rose-950/90 via-stone-900 to-black",
      accentText: "text-rose-400",
      badgeBg: "bg-rose-500/20 text-rose-300 border-rose-400/30",
      btnClass: "bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/30",
      glowColor: "rgba(244, 63, 94, 0.2)",
    },
    {
      bgGradient: "from-cyan-950/90 via-slate-900 to-black",
      accentText: "text-cyan-400",
      badgeBg: "bg-cyan-500/20 text-cyan-300 border-cyan-400/30",
      btnClass: "bg-cyan-600 hover:bg-cyan-500 text-black font-bold shadow-cyan-600/30",
      glowColor: "rgba(6, 182, 212, 0.2)",
    },
  ];

  const currentTheme = themePresets[index % themePresets.length];
  const displayImage =
    coverImage ||
    "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=1000&auto=format&fit=crop";

  return (
    <Tilt3D maxTilt={4} scale={1.01} glare={true} className="w-full">
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${currentTheme.bgGradient} border border-white/10 p-6 sm:p-8 lg:p-10 shadow-xl group transition-all duration-500`}
        style={{
          boxShadow: `0 15px 35px -10px ${currentTheme.glowColor}`,
        }}
      >
        {/* Subtle Ambient Glow */}
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-60"
          style={{ backgroundColor: currentTheme.glowColor }}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Group Details & Badges */}
          <div className="lg:col-span-8 space-y-4">
            {/* Top Badge Row */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md ${currentTheme.badgeBg}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>কালেকশন ক্যাটাগরি #{index + 1}</span>
              </span>

              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/90 border border-white/15 backdrop-blur-md">
                {productCount} টি আইটেম অন্তর্ভুক্ত
              </span>
            </div>

            {/* Group Title */}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight leading-tight">
              {name}
            </h2>

            {/* Description */}
            <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed font-sans">
              {description ||
                "প্রিমিয়াম ফ্যাব্রিক ও আধুনিক ডিজাইনের সমন্বয়ে প্রস্তুতকৃত সেরা কালেকশন। প্রতিটি পোশাকে পাবেন পরিশীলিত আভিজাত্যের ছোঁয়া।"}
            </p>

            {/* 3 Quick Features */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-zinc-300 font-medium max-w-lg">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>১০০% অথেনটিক</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                <span>দ্রুত হোম ডেলিভারি</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>সহজ এক্সচেঞ্জ</span>
              </div>
            </div>

            {/* CTA Link Button */}
            <div className="pt-3">
              <Link
                href={`/groups/${slug}`}
                className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 shadow-lg hover:scale-105 active:scale-95 ${currentTheme.btnClass}`}
              >
                <span>সবগুলো পণ্য এক্সপ্লোর করুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Visual Category Image */}
          <div className="lg:col-span-4 flex items-center justify-center lg:justify-end">
            <div className="relative w-full max-w-[280px] aspect-video sm:aspect-square lg:aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayImage}
                alt={name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-2.5 right-2.5 text-center">
                <span className="text-[11px] font-bold text-white/95 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20">
                  {name}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Tilt3D>
  );
}
