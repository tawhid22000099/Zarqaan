"use client";

import React, { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";

function TransitionEngine() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isActive, setIsActive] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [targetLabel, setTargetLabel] = useState<string>("");
  const safetyTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const exitTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentPathRef = useRef(pathname);

  // Keep track of current pathname
  useEffect(() => {
    currentPathRef.current = pathname;
  }, [pathname]);

  // Dismiss transition when route finishes changing
  useEffect(() => {
    if (isActive && !isExiting) {
      // Snappy unveil exit animation
      setIsExiting(true);
      if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current);
      exitTimeoutRef.current = setTimeout(() => {
        setIsActive(false);
        setIsExiting(false);
        setTargetLabel("");
      }, 350);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);
      if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current);
    };
  }, []);

  const triggerTransition = useCallback((label?: string) => {
    // Check reduced motion preference
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (label) setTargetLabel(label);
    setIsExiting(false);
    setIsActive(true);

    // Fail-safe timeout: auto-dismiss after 1200ms in case navigation takes long or is cancelled
    if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);
    safetyTimeoutRef.current = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => {
        setIsActive(false);
        setIsExiting(false);
        setTargetLabel("");
      }, 300);
    }, 1200);
  }, []);

  // Intercept all internal navigation link clicks
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      // Ignore right clicks or modifier keys (cmd/ctrl for new tab)
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // If user clicked a button or form control that does NOT explicitly request nav transition, NEVER intercept as link!
      const button = target.closest("button, input, select, textarea");
      if (button && !button.hasAttribute("data-nav-transition")) {
        return;
      }

      // Find nearest <a> or element with data-nav-transition
      const anchor = target.closest("a") as HTMLAnchorElement | null;
      if (!anchor) {
        const customNavBtn = target.closest("[data-nav-transition]") as HTMLElement | null;
        if (customNavBtn) {
          const label = customNavBtn.getAttribute("data-nav-label") || "লোড হচ্ছে...";
          triggerTransition(label);
        }
        return;
      }

      const href = anchor.getAttribute("href");
      const targetAttr = anchor.getAttribute("target");

      // Validate that it's an internal route navigation
      if (!href) return;
      if (targetAttr && targetAttr !== "_self") return;
      if (href.startsWith("http://") || href.startsWith("https://")) {
        try {
          const url = new URL(href);
          if (url.origin !== window.location.origin) return; // External site
        } catch {
          return;
        }
      }
      if (
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:") ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      // Check if clicking exact same URL
      const currentFull = window.location.pathname + window.location.search;
      if (href === currentFull || href === window.location.pathname) {
        return;
      }

      // Extract link label or title
      const labelText =
        anchor.getAttribute("title") ||
        anchor.getAttribute("aria-label") ||
        anchor.innerText?.trim().slice(0, 24) ||
        "পেজ লোড হচ্ছে...";

      triggerTransition(labelText);
    };

    // Custom event listener for programmatic transitions
    const handleCustomNav = (e: Event) => {
      const customEvent = e as CustomEvent<{ label?: string }>;
      triggerTransition(customEvent.detail?.label || "পেজ লোড হচ্ছে...");
    };

    // Standard bubble phase listener (NOT capture) so Next.js Link handles navigation smoothly
    document.addEventListener("click", handleDocumentClick);
    window.addEventListener("zarqaan-navigate", handleCustomNav);

    return () => {
      document.removeEventListener("click", handleDocumentClick);
      window.removeEventListener("zarqaan-navigate", handleCustomNav);
    };
  }, [triggerTransition]);

  if (!isActive) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center overflow-hidden transition-all duration-300"
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        opacity: isExiting ? 0 : 1,
        transform: isExiting ? "scale(1.05)" : "scale(1)",
        pointerEvents: "none",
        transitionProperty: "opacity, transform",
        transitionDuration: isExiting ? "300ms" : "180ms",
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Ambient Pulsing Radial Glow Halo */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[100px] pointer-events-none"
          style={{
            background:
              "radial-gradient(circle, rgba(0, 112, 243, 0.12) 0%, rgba(37, 99, 235, 0.06) 45%, transparent 70%)",
            animation: "zqPulseGlow 2.5s ease-in-out infinite",
          }}
        />
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="relative z-10 flex flex-col items-center justify-center max-w-sm mx-auto px-6 text-center select-none pointer-events-none"
        style={{
          perspective: "1000px",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Floor 3D Spotlight Ring */}
        <div
          className="w-40 h-14 rounded-full border border-blue-400/40 blur-[1px] mb-[-20px]"
          style={{
            background: "radial-gradient(ellipse at center, rgba(0, 112, 243, 0.25) 0%, transparent 75%)",
            transform: "rotateX(75deg)",
            animation: "zqPulseGlow 2s ease-in-out infinite",
          }}
        />

        {/* 3D Center Container */}
        <div
          className="relative w-32 h-32 flex items-center justify-center my-4"
          style={{
            transformStyle: "preserve-3d",
            perspective: "1000px",
          }}
        >
          {/* Orbital Holographic Ring 1 */}
          <div
            className="absolute inset-0 rounded-full border-2 border-blue-500/40 border-dashed"
            style={{
              animation: "zqNavRingSpin1 6s linear infinite",
              transformStyle: "preserve-3d",
            }}
          />

          {/* Orbital Holographic Ring 2 */}
          <div
            className="absolute inset-[-8px] rounded-full border border-blue-400/30 border-dotted"
            style={{
              animation: "zqNavRingSpin2 8s linear reverse infinite",
              transformStyle: "preserve-3d",
            }}
          />

          {/* 3D ZARQAAN Monogram Cube */}
          <div
            className="relative w-20 h-20"
            style={{
              transformStyle: "preserve-3d",
              animation: "zqNavCubeSpin 4.5s ease-in-out infinite",
            }}
          >
            {/* Front Face */}
            <div
              className="absolute inset-0 rounded-2xl flex items-center justify-center border border-blue-500/40 shadow-xl"
              style={{
                transform: "translateZ(40px)",
                background: "linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)",
                boxShadow: "0 10px 25px rgba(0, 112, 243, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
              }}
            >
              {/* Vertical Blue Ribbon */}
              <div className="absolute top-0 bottom-0 w-3 bg-gradient-to-b from-blue-600 via-blue-500 to-blue-700 shadow-sm opacity-80" />
              {/* Crest Medallion */}
              <div className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 via-blue-500 to-blue-700 border border-blue-300 flex items-center justify-center font-serif font-black text-white text-sm shadow-md z-10">
                Z
              </div>
            </div>

            {/* Back Face */}
            <div
              className="absolute inset-0 rounded-2xl flex items-center justify-center border border-blue-400/30"
              style={{
                transform: "rotateY(180deg) translateZ(40px)",
                background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
              }}
            >
              <div className="w-9 h-9 rounded-full bg-blue-100 border border-blue-300 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-blue-600" />
              </div>
            </div>

            {/* Right Face */}
            <div
              className="absolute inset-y-0 w-20 rounded-2xl border border-blue-400/30"
              style={{
                right: "-40px",
                transform: "rotateY(90deg) translateZ(0px)",
                background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)",
              }}
            />

            {/* Left Face */}
            <div
              className="absolute inset-y-0 w-20 rounded-2xl border border-blue-400/30"
              style={{
                left: "-40px",
                transform: "rotateY(-90deg) translateZ(0px)",
                background: "linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)",
              }}
            />

            {/* Top Face */}
            <div
              className="absolute inset-x-0 h-20 rounded-2xl border border-blue-400/30"
              style={{
                top: "-40px",
                transform: "rotateX(90deg) translateZ(0px)",
                background: "linear-gradient(180deg, #ffffff 0%, #f1f5f9 100%)",
              }}
            />

            {/* Bottom Face */}
            <div
              className="absolute inset-x-0 h-20 rounded-2xl border border-slate-300"
              style={{
                bottom: "-40px",
                transform: "rotateX(-90deg) translateZ(0px)",
                background: "#e2e8f0",
              }}
            />
          </div>
        </div>

        {/* Brand Name with Deep Rich Color */}
        <div className="mt-4 flex items-center gap-2">
          <span className="font-serif text-lg tracking-[0.25em] font-extrabold uppercase bg-gradient-to-r from-slate-900 via-blue-900 to-blue-600 bg-clip-text text-transparent">
            ZARQAAN
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
        </div>

        {/* Transition Hint / Destination Indicator */}
        <p className="mt-1.5 text-xs text-slate-700 font-bold tracking-wide flex items-center justify-center gap-1.5">
          <span>{targetLabel || "পরবর্তী পেজে নিয়ে যাওয়া হচ্ছে"}</span>
          <span className="inline-flex gap-1 items-center">
            <span className="w-1 h-1 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="w-1 h-1 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="w-1 h-1 rounded-full bg-blue-600 animate-bounce" style={{ animationDelay: "300ms" }} />
          </span>
        </p>
      </div>
    </div>
  );
}

export default function Cinematic3DPageTransition() {
  return (
    <Suspense fallback={null}>
      <TransitionEngine />
    </Suspense>
  );
}
