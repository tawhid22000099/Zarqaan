"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

interface ImageGalleryProps {
  images: Array<{ url: string; alt?: string | null }>;
  productName: string;
  slideshowInterval?: number | null;
}

export default function ImageGallery({
  images,
  productName,
  slideshowInterval = 3000,
}: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const displayImages = images && images.length > 0 ? images : [{ url: "/placeholder.jpg", alt: productName }];

  // Auto slideshow interval logic
  useEffect(() => {
    if (!slideshowInterval || slideshowInterval <= 0 || displayImages.length <= 1 || isPaused) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setSelectedIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1));
    }, slideshowInterval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [slideshowInterval, displayImages.length, isPaused]);

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4">
      {/* Main Image View */}
      <div
        className="relative aspect-[3/4] bg-[#111111] border border-[#292929] rounded-2xl overflow-hidden group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={selectedIndex}
          src={displayImages[selectedIndex]?.url}
          alt={displayImages[selectedIndex]?.alt || productName}
          className="w-full h-full object-cover object-top transition-all duration-700 animate-in fade-in zoom-in-95"
        />

        {/* Carousel controls if more than 1 image */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              type="button"
              aria-label="Previous Image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm transition opacity-80 sm:opacity-0 group-hover:opacity-100 z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              type="button"
              aria-label="Next Image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm transition opacity-80 sm:opacity-0 group-hover:opacity-100 z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* Auto change indicator badge if interval enabled */}
            {slideshowInterval && slideshowInterval > 0 && (
              <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] text-white/80 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>{slideshowInterval / 1000}s অটো চেঞ্জ</span>
              </div>
            )}

            {/* Indicator dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/60 px-2.5 py-1 rounded-full backdrop-blur-md z-10">
              {displayImages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedIndex(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === selectedIndex ? "bg-cyan-400 w-4 shadow-sm" : "bg-white/40 w-1.5 hover:bg-white/80"
                  }`}
                  aria-label={`Go to image ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails row */}
      {displayImages.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {displayImages.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`relative flex-shrink-0 w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border-2 transition ${
                idx === selectedIndex
                  ? "border-blue-500 shadow-md scale-105"
                  : "border-[#292929] hover:border-[#3f3f46] opacity-70 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt || `${productName} thumbnail ${idx + 1}`}
                className="w-full h-full object-cover object-top"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
