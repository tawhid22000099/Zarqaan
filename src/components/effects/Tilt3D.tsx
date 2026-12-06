"use client";

import React, { useRef, useEffect } from "react";

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  scale?: number;
  glare?: boolean;
  onClick?: () => void;
}

export default function Tilt3D({
  children,
  className = "",
  maxTilt = 8,
  scale = 1.02,
  glare = true,
  onClick,
}: Tilt3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);
  const isTouchRef = useRef(false);

  useEffect(() => {
    isTouchRef.current = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchRef.current || !cardRef.current) return;

    // When hovering directly over an interactive element (button, link, input), keep card steady for 100% reliable clicks
    const target = e.target as HTMLElement | null;
    const isInteractive = target?.closest("button, a, input, select, textarea, [role='button']");
    if (isInteractive) {
      if (rafId.current) cancelAnimationFrame(rafId.current);
      cardRef.current.style.transition = "transform 0.15s ease-out";
      cardRef.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      if (glare && glareRef.current) {
        glareRef.current.style.opacity = "0";
      }
      return;
    }

    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = -((y - centerY) / centerY) * maxTilt;
    const tiltY = ((x - centerX) / centerX) * maxTilt;

    if (rafId.current) cancelAnimationFrame(rafId.current);

    rafId.current = requestAnimationFrame(() => {
      if (!cardRef.current) return;
      cardRef.current.style.transition = "transform 0.08s ease-out";
      cardRef.current.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`;

      if (glare && glareRef.current) {
        const glareX = (x / rect.width) * 100;
        const glareY = (y / rect.height) * 100;
        glareRef.current.style.opacity = "0.18";
        glareRef.current.style.background = `radial-gradient(circle at ${glareX.toFixed(1)}% ${glareY.toFixed(1)}%, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.08) 45%, transparent 70%)`;
      }
    });
  };

  const handleMouseEnter = () => {
    if (isTouchRef.current || !cardRef.current) return;
    cardRef.current.style.transition = "transform 0.15s ease-out";
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    if (rafId.current) cancelAnimationFrame(rafId.current);

    cardRef.current.style.transition = "transform 0.35s cubic-bezier(0.2, 0.8, 0.3, 1)";
    cardRef.current.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";

    if (glare && glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative will-change-transform ${className}`}
      style={{
        transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
      }}
    >
      {children}

      {/* Dynamic Specular Light Glare following cursor (Direct DOM, 0 React re-renders) */}
      {glare && (
        <div
          ref={glareRef}
          className="absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-300 z-20"
          style={{ opacity: 0 }}
        />
      )}
    </div>
  );
}
