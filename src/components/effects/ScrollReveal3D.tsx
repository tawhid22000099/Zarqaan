"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollReveal3DProps {
  children: React.ReactNode;
  className?: string;
  direction?: "up" | "down" | "left" | "right" | "forward" | "none";
  delay?: number; // milliseconds
  distance?: number; // pixels
  duration?: number; // milliseconds
  threshold?: number;
  once?: boolean;
}

export default function ScrollReveal3D({
  children,
  className = "",
  direction = "up",
  delay = 0,
  distance = 28,
  duration = 500,
  threshold = 0.12,
  once = true,
}: ScrollReveal3DProps) {
  const domRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Check reduced motion preference
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setReducedMotion(true);
      setIsVisible(true);
      return;
    }

    const currentElem = domRef.current;
    if (!currentElem) return;

    // Fast fallback if IntersectionObserver is unsupported
    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once && currentElem) {
              observer.unobserve(currentElem);
            }
          } else if (!once) {
            setIsVisible(false);
          }
        });
      },
      {
        threshold,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(currentElem);

    return () => {
      if (currentElem) observer.unobserve(currentElem);
    };
  }, [once, threshold]);

  // Compute 3D initial transform before reveal
  const getInitialTransform = () => {
    if (reducedMotion) return "none";
    switch (direction) {
      case "up":
        return `translate3d(0, ${distance}px, -12px) rotateX(4deg)`;
      case "down":
        return `translate3d(0, -${distance}px, -12px) rotateX(-4deg)`;
      case "left":
        return `translate3d(${distance}px, 0, -12px) rotateY(-4deg)`;
      case "right":
        return `translate3d(-${distance}px, 0, -12px) rotateY(4deg)`;
      case "forward":
        return `translate3d(0, 0, -40px) scale3d(0.95, 0.95, 0.95)`;
      case "none":
      default:
        return "none";
    }
  };

  return (
    <div
      ref={domRef}
      className={`will-change-transform ${className}`}
      style={{
        transformStyle: "preserve-3d",
        perspective: "1000px",
        transitionProperty: "opacity, transform",
        transitionDuration: `${duration}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        transitionDelay: `${delay}ms`,
        opacity: isVisible || reducedMotion ? 1 : 0,
        transform: isVisible || reducedMotion ? "translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)" : getInitialTransform(),
      }}
    >
      {children}
    </div>
  );
}
