"use client";

import React from "react";
import ProductCardSkeleton from "./ProductCardSkeleton";

export interface ProductGridSkeletonProps {
  count?: number;
  showHeader?: boolean;
  className?: string;
}

export default function ProductGridSkeleton({
  count = 10,
  showHeader = false,
  className = "",
}: ProductGridSkeletonProps) {
  return (
    <div className={`w-full ${className}`}>
      {showHeader && (
        <div className="mb-8 sm:mb-10 border-b border-[#E2E8F0] pb-6 animate-shimmer">
          <div className="h-3 w-32 rounded bg-[#E2E8F0] mb-3" />

          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="h-8 sm:h-10 w-64 rounded-lg bg-[#E2E8F0]" />
            <div className="h-4 w-36 rounded bg-[#F1F5F9] self-start sm:self-end" />
          </div>

          <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 scrollbar-none">
            <div className="h-9 w-20 rounded-xl bg-[#E2E8F0] shrink-0" />
            <div className="h-9 w-28 rounded-xl bg-[#F1F5F9] shrink-0" />
            <div className="h-9 w-32 rounded-xl bg-[#F1F5F9] shrink-0" />
            <div className="h-9 w-24 rounded-xl bg-[#F1F5F9] shrink-0" />
            <div className="h-9 w-28 rounded-xl bg-[#F1F5F9] shrink-0" />
          </div>
        </div>
      )}

      <div
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-5 lg:gap-6"
        aria-label="Memuat daftar produk"
      >
        {Array.from({ length: count }).map((_, index) => (
          <ProductCardSkeleton key={`product-grid-skeleton-${index}`} />
        ))}
      </div>
    </div>
  );
}
