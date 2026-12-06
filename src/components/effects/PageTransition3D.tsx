"use client";

import React, { useEffect, useState } from "react";

interface PageTransition3DProps {
  children: React.ReactNode;
}

export default function PageTransition3D({ children }: PageTransition3DProps) {
  const [mounted, setMounted] = useState(false);
  const [transitionDone, setTransitionDone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setReducedMotion(true);
      return;
    }

    const id = requestAnimationFrame(() => {
      setMounted(true);
    });

    const finishTimeout = setTimeout(() => {
      setTransitionDone(true);
    }, 400);

    return () => {
      cancelAnimationFrame(id);
      clearTimeout(finishTimeout);
    };
  }, []);

  if (reducedMotion || transitionDone) {
    return <div className="page-transition-3d-wrapper w-full">{children}</div>;
  }

  return (
    <div
      className="page-transition-3d-wrapper w-full transition-opacity duration-200"
      style={{
        opacity: mounted ? 1 : 0.01,
      }}
    >
      {children}
    </div>
  );
}
