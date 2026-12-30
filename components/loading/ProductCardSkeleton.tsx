"use client";

import React from "react";

export interface ProductCardSkeletonProps {
  className?: string;
}

/**
 * ProductCardSkeleton: Skeleton loading presisi dengan geometri 1:1
 * mengikuti kartu produk Jovique (rounded-2xl, rasio 3:4, slate shimmer).
 */
export default function ProductCardSkeleton({
  className = "",
}: ProductCardSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Memuat produk"
      className={`flex flex-col bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden select-none ${className}`}
    >
      {/* Image Skeleton (3:4) */}
      <div className="relative aspect-[3/4] w-full bg-[#F1F5F9] animate-shimmer overflow-hidden">
        <div className="absolute top-3 left-3 h-5 w-16 rounded-md bg-[#E2E8F0]" />
        <div className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/80 border border-[#E2E8F0]" />
        <div className="absolute bottom-3 left-3 h-5 w-20 rounded-md bg-white/80 border border-[#E2E8F0]" />
      </div>

      {/* Content Skeleton */}
      <div className="flex flex-col flex-1 p-3 sm:p-4 bg-white justify-between gap-3 animate-shimmer">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="h-3.5 w-16 rounded bg-[#E2E8F0]" />
            <div className="h-3 w-12 rounded bg-[#F1F5F9]" />
          </div>
          <div className="h-2.5 w-20 rounded bg-[#F1F5F9]" />
          <div className="h-4 w-4/5 rounded bg-[#E2E8F0]" />
          <div className="h-3 w-3/5 rounded bg-[#F1F5F9]" />
        </div>

        <div className="pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="h-4.5 w-24 rounded bg-[#E2E8F0]" />
            <div className="h-3 w-14 rounded bg-[#F1F5F9]" />
          </div>
          <div className="w-4 h-4 rounded bg-[#E2E8F0]" />
        </div>
      </div>
    </div>
  );
}
