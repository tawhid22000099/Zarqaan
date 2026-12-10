"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, TrendingUp, Truck, ShieldCheck } from "lucide-react";

export interface HeroProduct3DProps {
  trendingTitle?: string;
  trendingPrice?: number;
  trendingRegularPrice?: number;
  trendingLink?: string;
  heroImageUrl?: string | null;
  bestseller?: {
    name: string;
    slug: string;
    regularPrice: number;
    offerPrice?: number | null;
  } | null;
}

export default function HeroProduct3D({
  trendingTitle,
  trendingPrice,
  trendingRegularPrice,
  trendingLink,
  heroImageUrl,
  bestseller,
}: HeroProduct3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isLight = true;

  useEffect(() => {
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !stageRef.current) return;

    // If hovering directly over the CTA link or badge, keep steady for reliable click
    const target = e.target as HTMLElement | null;
    if (target?.closest("a, button")) {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      stageRef.current.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      if (shineRef.current) shineRef.current.style.opacity = "0";
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const normalizedX = (x / rect.width) * 2 - 1; // -1 to 1
    const normalizedY = (y / rect.height) * 2 - 1; // -1 to 1

    const tiltX = -normalizedY * 10;
    const tiltY = normalizedX * 12;
    const shineX = (x / rect.width) * 100;
    const shineY = (y / rect.height) * 100;

    if (rafId.current) cancelAnimationFrame(rafId.current);

    rafId.current = requestAnimationFrame(() => {
      if (!stageRef.current) return;
      stageRef.current.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;

      if (shineRef.current) {
        shineRef.current.style.opacity = "0.45";
        shineRef.current.style.background = `radial-gradient(circle 280px at ${shineX.toFixed(1)}% ${shineY.toFixed(1)}%, rgba(0, 229, 255, 0.45), transparent 70%)`;
      }
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (stageRef.current) {
      stageRef.current.style.transition = "transform 0.15s ease-out";
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (rafId.current) cancelAnimationFrame(rafId.current);
    if (stageRef.current) {
      stageRef.current.style.transition = "transform 0.35s cubic-bezier(0.2, 0.8, 0.3, 1)";
      stageRef.current.style.transform = "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    }
    if (shineRef.current) {
      shineRef.current.style.opacity = "0";
    }
  };

  // Live product data resolution
  const displayTitle = bestseller?.name || trendingTitle || "Zarqaan Hoodie";
  const displayPrice = bestseller?.offerPrice || bestseller?.regularPrice || trendingPrice || 1899;
  const displayRegularPrice = bestseller?.regularPrice || trendingRegularPrice || 2500;
  const displayLink = bestseller ? `/products/${bestseller.slug}` : trendingLink || "/products";

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-xl mx-auto flex flex-col gap-3 sm:block select-none"
      style={{ perspective: 1200 }}
    >
      {/* 3D Transform Stage Container */}
      <div
        ref={stageRef}
        className="relative w-full aspect-[16/10] flex items-center justify-center transition-transform duration-200 ease-out"
        style={{
          transformStyle: "preserve-3d",
          transform: "perspective(1200px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        }}
      >
        {/* Layer 0: Ambient Glowing Rings & Pedestal Halo */}
        <div
          className="absolute inset-x-4 bottom-2 h-44 rounded-full pointer-events-none transition-all duration-700 blur-2xl bg-gradient-to-t from-blue-400/25 via-cyan-300/20 to-transparent"
        />

        {/* Concentric Neon Energy Glow Ring */}
        <div
          className="absolute inset-6 rounded-full pointer-events-none transition-all duration-500 border border-blue-400/30 shadow-[0_0_40px_rgba(0,132,255,0.15)]"
        />

        {/* Layer 1: High Resolution 3D Hero Composition (Matching Mockup Exactly) */}
        <div
          className="relative z-10 w-full h-full flex items-center justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={heroImageUrl || "/images/hero-3d-stage-light.png"}
            alt="Zarqaan 3D Bestseller Showcase"
            className="w-full h-full object-contain filter drop-shadow-[0_20px_25px_rgba(0,0,0,0.12)] transition-all duration-500"
            draggable={false}
          />

          {/* Interactive Specular Glint / Light Glide on Hover */}
          <div
            ref={shineRef}
            className="absolute inset-0 rounded-3xl pointer-events-none opacity-0 transition-opacity duration-300"
            style={{
              opacity: 0,
              mixBlendMode: "screen",
            }}
          />
        </div>

        {/* Floating 3D Feature Pills on Right Side (Matching Mockup Panel 1) */}
        <div className="hidden md:flex absolute -right-4 lg:-right-6 top-1/2 -translate-y-1/2 flex-col gap-2.5 z-20 animate-float-levitate">
          <div className="glass-feature-pill flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-bold text-slate-800 shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Premium Quality</span>
          </div>
          <div className="glass-feature-pill flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-bold text-slate-800 shadow-md">
            <Truck className="w-3.5 h-3.5 text-blue-600" />
            <span>Fast Shipping</span>
          </div>
          <div className="glass-feature-pill flex items-center gap-2 px-3.5 py-1.5 text-[11px] font-bold text-slate-800 shadow-md">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Secure Payment</span>
          </div>
        </div>
      </div>

      {/* Layer 2: Frosted Glassmorphism Trending Card (Full-width strip below stage on mobile, floating top-right on sm+) */}
      <div
        className="relative sm:absolute sm:top-2 sm:right-4 z-20 p-3.5 sm:p-4 rounded-2xl transition-all duration-300 w-full sm:w-auto sm:max-w-[210px] space-y-2 sm:space-y-1.5 shadow-lg sm:shadow-2xl border bg-white/95 backdrop-blur-xl border-slate-200/90 text-slate-900 shadow-blue-500/10"
      >
        {/* Mobile Row 1: Badge + Price side-by-side cleanly; Desktop: Badge on top */}
        <div className="flex items-center justify-between sm:block gap-2">
          <span
            className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 whitespace-nowrap"
          >
            <Sparkles className="w-2.5 h-2.5 shrink-0" />
            <span>Trending Now</span>
          </span>

          {/* Mobile Price (shown inline beside badge) */}
          <div className="flex sm:hidden items-baseline gap-1.5 whitespace-nowrap">
            <span className="text-sm font-black font-mono text-blue-600">
              ৳ {displayPrice.toLocaleString("en-BD")}
            </span>
            {displayRegularPrice > displayPrice && (
              <span className="text-[11px] line-through font-mono text-slate-400">
                ৳ {displayRegularPrice.toLocaleString("en-BD")}
              </span>
            )}
          </div>
        </div>

        {/* Mobile Row 2: Title + Compact Button; Desktop: Stacked Title, Price, Full Button */}
        <div className="flex sm:block items-center justify-between gap-3">
          <h4
            className="text-xs sm:text-sm font-bold line-clamp-1 leading-snug text-slate-900 flex-1 min-w-0"
            title={displayTitle}
          >
            {displayTitle}
          </h4>

          {/* Desktop Price Row */}
          <div className="hidden sm:flex items-baseline gap-2 mt-1.5">
            <span className="text-sm font-black font-mono text-blue-600 whitespace-nowrap">
              ৳ {displayPrice.toLocaleString("en-BD")}
            </span>
            {displayRegularPrice > displayPrice && (
              <span className="text-[10px] line-through font-mono text-slate-400 whitespace-nowrap">
                ৳ {displayRegularPrice.toLocaleString("en-BD")}
              </span>
            )}
          </div>

          <Link
            href={displayLink}
            className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-500 px-3.5 py-1.5 rounded-xl sm:rounded-lg transition-all shadow-md shadow-blue-600/30 hover:scale-[1.02] shrink-0 sm:w-full sm:mt-2 whitespace-nowrap"
          >
            <span>View Details</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
