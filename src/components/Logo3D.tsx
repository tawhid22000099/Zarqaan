"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";

interface Logo3DProps {
  logoUrl?: string | null;
  storeName?: string;
  tagline?: string;
  size?: "sm" | "md" | "lg" | "xl";
  enable3D?: boolean;
  interactiveTilt?: boolean;
  href?: string;
  className?: string;
}

export default function Logo3D({
  logoUrl,
  storeName = "Zarqaan",
  tagline = "Smart Shopping, Better Life",
  size = "md",
  enable3D = true,
  interactiveTilt = true,
  href = "/",
  className = "",
}: Logo3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveTilt || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const maxTilt = 15;
    setRotateX((-y / (rect.height / 2)) * maxTilt);
    setRotateY((x / (rect.width / 2)) * maxTilt);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  // Dimensions based on size prop
  const iconSizes = {
    sm: "w-7 h-7 sm:w-8 sm:h-8",
    md: "w-8 h-8 sm:w-10 sm:h-10",
    lg: "w-12 h-12 sm:w-14 sm:h-14",
    xl: "w-16 h-16 sm:w-20 sm:h-20",
  };

  const textSizes = {
    sm: "text-sm sm:text-base tracking-tight",
    md: "text-base sm:text-xl tracking-tight font-extrabold",
    lg: "text-xl sm:text-3xl tracking-tight font-black",
    xl: "text-2xl sm:text-4xl tracking-tight font-black",
  };

  const content = (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-flex items-center gap-2.5 sm:gap-3 select-none cursor-pointer group ${className}`}
      style={{ perspective: "800px" }}
    >
      {/* 3D Icon Container */}
      <div
        className={`relative ${iconSizes[size]} flex items-center justify-center transition-transform duration-200 ease-out`}
        style={{
          transform: enable3D
            ? `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${isHovered ? 1.08 : 1})`
            : undefined,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Ambient 3D Cyber Glow */}
        {enable3D && (
          <div
            className="absolute inset-0 rounded-xl bg-blue-600/30 blur-md pointer-events-none transition-opacity duration-300"
            style={{
              opacity: isHovered ? 0.9 : 0.45,
              transform: "translateZ(-8px)",
            }}
          />
        )}

        {/* Custom Uploaded Logo with 3D Depth Filter OR 3D 'Z' Badge */}
        {logoUrl && logoUrl !== "/placeholder.jpg" ? (
          <div
            className="relative w-full h-full rounded-xl overflow-hidden flex items-center justify-center bg-black/40 border border-blue-500/30 shadow-lg"
            style={{
              transform: enable3D ? "translateZ(8px)" : undefined,
              filter: enable3D
                ? "drop-shadow(0 4px 8px rgba(0, 102, 255, 0.4)) drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6))"
                : undefined,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt={storeName}
              className="w-full h-full object-contain p-1"
            />
          </div>
        ) : (
          /* Signature Zarqaan 3D Blue Monogram Badge (Matching Mockup) */
          <div
            className="relative w-full h-full rounded-xl bg-gradient-to-br from-[#0066FF] via-[#0052cc] to-[#002966] p-[2px] shadow-lg shadow-blue-600/25 border border-blue-400/30 flex items-center justify-center"
            style={{
              transform: enable3D ? "translateZ(10px)" : undefined,
              boxShadow: enable3D
                ? "0 4px 14px rgba(0, 102, 255, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.5), 0 8px 20px rgba(0, 0, 0, 0.4)"
                : undefined,
            }}
          >
            {/* Top specular highlight gloss */}
            <div className="absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/35 to-transparent pointer-events-none" />

            {/* Stylized 3D 'Z' */}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-3/5 h-3/5 text-white filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
              style={{ transform: "translateZ(14px)" }}
            >
              <path
                d="M4 5.5H19.5L7.5 18.5H20"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Brand Name Typography */}
      <div className="flex flex-col">
        <span
          className={`font-serif font-black text-slate-900 tracking-tight leading-none ${textSizes[size]}`}
          style={{
            textShadow: enable3D
              ? "0 1px 2px rgba(0, 102, 255, 0.2)"
              : undefined,
          }}
        >
          {storeName}
        </span>
        {tagline && size !== "sm" && (
          <span className="text-[9px] sm:text-[10px] text-blue-400 font-medium tracking-wider uppercase mt-0.5">
            {tagline}
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
