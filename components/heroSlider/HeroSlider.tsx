"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components";
import { getActiveBanners } from "@/services";
import type { Banner } from "@/types/database";

export interface HeroSliderProps {
  initialBanners?: Banner[];
  autoPlayInterval?: number;
  className?: string;
  ctaText?: string;
  ctaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
}

const FALLBACK_BANNERS: Banner[] = [
  {
    id: "fallback-1",
    title: "Koleksi Eksklusif Jovique — Elegansi Tanpa Batas",
    subtitle:
      "Hadirkan pesona gaya modern dengan siluet anggun, material premium, dan kenyamanan sempurna yang dirancang khusus untuk Anda.",
    image_url:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop",
    sort_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fallback-2",
    title: "Kemewahan Berbusana Bersama Jovique Official",
    subtitle:
      "Didesain dengan standar craftsmanship tinggi. Nikmati koleksi busana istimewa langsung dari rumah mode Jovique.",
    image_url:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070&auto=format&fit=crop",
    sort_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fallback-3",
    title: "Koleksi Musim Ini — Ekspresikan Keunikan Gayamu",
    subtitle:
      "Eksplorasi perpaduan estetika kontemporer dan kenyamanan harian. Temukan signature look terbaik Anda di Jovique.",
    image_url:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2071&auto=format&fit=crop",
    sort_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export default function HeroSlider({
  initialBanners,
  autoPlayInterval = 5500,
  className = "",
  ctaText = "Jelajahi Koleksi",
  ctaHref = "/products",
  secondaryCtaText = "Lihat Koleksi Baru",
  secondaryCtaHref = "/products?sort=newest",
}: HeroSliderProps) {
  const [fetchedBanners, setFetchedBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const banners =
    initialBanners && initialBanners.length > 0
      ? initialBanners
      : fetchedBanners.length > 0
      ? fetchedBanners
      : FALLBACK_BANNERS;

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    if (initialBanners && initialBanners.length > 0) return;

    let isMounted = true;
    async function fetchBanners() {
      try {
        const data = await getActiveBanners();
        if (isMounted && data && data.length > 0) {
          setFetchedBanners(data);
        }
      } catch (err) {
        console.warn("Gagal memuat banner dari Supabase:", err);
      }
    }

    fetchBanners();
    return () => {
      isMounted = false;
    };
  }, [initialBanners]);

  const handleNext = useCallback(() => {
    if (banners.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const handlePrev = useCallback(() => {
    if (banners.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  // Auto-play kontinu; reset hitung waktu secara halus setelah user menggeser manual
  useEffect(() => {
    if (banners.length <= 1) return;

    const timer = setTimeout(() => {
      handleNext();
    }, autoPlayInterval);

    return () => clearTimeout(timer);
  }, [currentIndex, banners.length, autoPlayInterval, handleNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) handleNext();
    else if (distance < -50) handlePrev();
    touchStartX.current = null;
    touchEndX.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") handlePrev();
    if (e.key === "ArrowRight") handleNext();
  };

  const activeBanner = banners[currentIndex] || FALLBACK_BANNERS[0];

  return (
    <section
      className={`relative w-full h-[540px] sm:h-[620px] lg:h-[680px] xl:h-[720px] bg-[#061224] text-white overflow-hidden select-none ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Hero Banner Koleksi Jovique Official"
    >
      {/* =========================================================================
          FULL-BLEED SLIDE IMAGERY & ARCHITECTURAL SCRIM
          ========================================================================= */}
      {banners.map((banner, index) => {
        const isActive = index === currentIndex;

        return (
          <div
            key={banner.id || index}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive
                ? "opacity-100 z-10 pointer-events-auto"
                : "opacity-0 z-0 pointer-events-none"
            }`}
            aria-hidden={!isActive}
          >
            <div
              className={`relative w-full h-full transition-transform duration-[6000ms] ease-out motion-reduce:transition-none ${
                isActive ? "scale-[1.04]" : "scale-100"
              }`}
            >
              <Image
                src={banner.image_url}
                alt={banner.title || `Hero banner ${index + 1}`}
                fill
                priority={index === 0}
                className="object-cover object-[center_22%]"
                sizes="100vw"
              />
            </div>

            {/* Dual-axis high-contrast architectural scrim */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#061224]/92 via-[#061224]/45 to-[#061224]/15 pointer-events-none"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#061224]/82 via-[#061224]/35 to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>
        );
      })}

      {/* =========================================================================
          CONTENT & CLEAN PREV/NEXT NAVIGATION
          ========================================================================= */}
      <div className="relative z-20 h-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-end pb-8 sm:pb-12 lg:pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          {/* Left: Headline, Subtitle & CTAs */}
          <div
            key={`hero-copy-${currentIndex}`}
            className="max-w-2xl space-y-4 sm:space-y-5 animate-hero-enter"
          >
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold text-white tracking-[-0.025em] leading-[1.1] drop-shadow-[0_2px_12px_rgba(6,18,36,0.35)]">
              {activeBanner.title || "Koleksi Busana Eksklusif & Elegan Jovique"}
            </h1>

            {activeBanner.subtitle && (
              <p className="text-sm sm:text-base text-[#E2E8F0] max-w-xl leading-relaxed font-normal">
                {activeBanner.subtitle}
              </p>
            )}

            <div className="pt-1 sm:pt-2 flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <Link href={ctaHref} className="sm:w-auto">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  rightIcon={
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                      />
                    </svg>
                  }
                  className="px-7 shadow-[0_12px_28px_-6px_rgba(20,116,237,0.5)]"
                >
                  {ctaText}
                </Button>
              </Link>

              {secondaryCtaText && (
                <Link href={secondaryCtaHref} className="sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                    className="px-7 bg-white/95 text-[#0B2545] border-white/95 hover:bg-white hover:text-[#1474ED] hover:border-white shadow-[0_8px_20px_-6px_rgba(6,18,36,0.35)]"
                  >
                    {secondaryCtaText}
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {/* Right: Minimal Architectural Prev & Next Controls */}
          {banners.length > 1 && (
            <div className="flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Slide sebelumnya"
                className="group w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/12 hover:bg-[#1474ED] active:scale-95 backdrop-blur-md border border-white/22 hover:border-[#1474ED] text-white flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(6,18,36,0.4)] transition-[background-color,border-color,transform] duration-200 cursor-pointer"
              >
                <svg
                  className="w-5 h-5 transition-transform duration-200 group-hover:-translate-x-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 19.5 8.25 12l7.5-7.5"
                  />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Slide berikutnya"
                className="group w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white/12 hover:bg-[#1474ED] active:scale-95 backdrop-blur-md border border-white/22 hover:border-[#1474ED] text-white flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(6,18,36,0.4)] transition-[background-color,border-color,transform] duration-200 cursor-pointer"
              >
                <svg
                  className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m8.25 4.5 7.5 7.5-7.5 7.5"
                  />
                </svg>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
