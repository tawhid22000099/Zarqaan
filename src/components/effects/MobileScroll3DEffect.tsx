"use client";

import React, { useState, useEffect } from "react";
import { ArrowUp, Sparkles } from "lucide-react";

export default function MobileScroll3DEffect() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  useEffect(() => {
    let scrollTimeout: NodeJS.Timeout | null = null;

    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const currentProgress = (window.scrollY / totalScroll) * 100;
        setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
      }

      setShowScrollTop(window.scrollY > 320);
      setIsScrolling(true);

      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        setIsScrolling(false);
      }, 150);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* 3D Holographic Top Scroll Progress Beam */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 shadow-[0_0_12px_rgba(16,185,129,0.85)] transition-all duration-75 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Ambient Mobile Scroll Inertia Rim Glow (Activates while moving) */}
      <div
        className={`fixed top-0 left-0 right-0 h-8 pointer-events-none z-[49] transition-opacity duration-300 ${
          isScrolling ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: "linear-gradient(to bottom, rgba(16, 185, 129, 0.08) 0%, transparent 100%)",
        }}
      />

      {/* Floating 3D Scroll-to-Top Tactile Orb (Positioned cleanly above mobile BottomNav) */}
      <div
        className={`fixed bottom-[94px] md:bottom-8 right-3 md:right-7 z-40 transition-all duration-400 ${
          showScrollTop
            ? "opacity-100 translate-y-0 scale-100 pointer-events-auto"
            : "opacity-0 translate-y-6 scale-75 pointer-events-none"
        }`}
      >
        <button
          onClick={scrollToTop}
          type="button"
          aria-label="Scroll to top"
          className="relative group p-2.5 sm:p-3 rounded-xl sm:rounded-2xl glass-panel border border-slate-200/90 text-slate-800 hover:text-blue-600 shadow-lg backdrop-blur-xl transition-all duration-200 active:scale-90 active:translate-y-1"
          style={{
            transformStyle: "preserve-3d",
          }}
        >
          {/* Subtle Ambient Orb Pulse */}
          <span className="absolute inset-0 rounded-2xl bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />

          {/* Icon with 3D Pop */}
          <div className="relative flex items-center justify-center">
            <ArrowUp className="w-4 h-4 text-blue-600 transition-transform group-hover:-translate-y-0.5" />
          </div>

          {/* Circular progress badge around button */}
          <span className="absolute -top-1.5 -right-1.5 text-[9px] font-mono font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded-full shadow-sm">
            {Math.round(scrollProgress)}%
          </span>
        </button>
      </div>
    </>
  );
}
