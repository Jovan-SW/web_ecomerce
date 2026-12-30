"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product, ProductWithDetails } from "@/types/database";
import { useWishlist } from "@/context/WishlistContext";

export interface ProductCardProps {
  product: ProductWithDetails | Product;
  isWishlisted?: boolean;
  onWishlistToggle?: (productId: string, isWishlisted: boolean) => void;
  className?: string;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);
};

export default function ProductCard({
  product,
  isWishlisted: initialWishlisted = false,
  onWishlistToggle,
  className = "",
}: ProductCardProps) {
  const {
    isWishlisted: checkIsWishlisted,
    toggleWishlist,
    isLoading: isWishlistLoading,
  } = useWishlist();
  const wishlisted = isWishlistLoading
    ? initialWishlisted
    : checkIsWishlisted(product.id);
  const [isHovered, setIsHovered] = useState(false);

  const variants =
    "product_variants" in product && Array.isArray(product.product_variants)
      ? product.product_variants
      : [];

  const uniqueColors = Array.from(
    new Map(
      variants
        .filter((v) => v.color_hex && v.color_name)
        .map((v) => [v.color_hex.toLowerCase(), v])
    ).values()
  );

  const availableSizes = Array.from(
    new Set(
      variants.filter((v) => v.size && (v.stock ?? 0) > 0).map((v) => v.size)
    )
  );

  const totalStock =
    variants.length > 0
      ? variants.reduce((acc, curr) => acc + (curr.stock || 0), 0)
      : null;

  const isSoldOut = totalStock !== null && totalStock === 0;
  const isLowStock = totalStock !== null && totalStock > 0 && totalStock <= 5;

  const primaryImage =
    product.images && product.images.length > 0
      ? product.images[0]
      : "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80";

  const secondaryImage =
    product.images && product.images.length > 1 ? product.images[1] : null;

  const hasDiscount =
    Boolean(product.compare_at_price) &&
    Number(product.compare_at_price) > Number(product.price);
  const discountPercentage =
    hasDiscount && product.compare_at_price
      ? Math.round(
          ((product.compare_at_price - product.price) /
            product.compare_at_price) *
            100
        )
      : 0;

  const categoryName =
    "category" in product && product.category?.name
      ? product.category.name
      : null;

  const subtitle = product.tagline || product.description;

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const isNowWishlisted = await toggleWishlist(
      product.id,
      product as ProductWithDetails
    );
    if (onWishlistToggle) {
      onWishlistToggle(product.id, isNowWishlisted);
    }
  };

  return (
    <article
      className={`group relative h-full flex flex-col bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden transition-[border-color,box-shadow] duration-250 ease-out hover:border-[#CBD5E1] hover:shadow-[0_14px_30px_-10px_rgba(11,37,69,0.14)] ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* IMAGE FRAME (3:4 Aspect) */}
      <div className="relative aspect-[3/4] w-full bg-[#F1F5F9] overflow-hidden">
        <Link
          href={`/products/${product.slug}`}
          className="relative block w-full h-full"
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className={`object-cover object-center transition-[transform,opacity] duration-500 ease-out ${
              secondaryImage ? "" : "group-hover:scale-[1.03]"
            } ${
              secondaryImage && isHovered
                ? "opacity-0 scale-[1.03]"
                : "opacity-100 scale-100"
            }`}
          />

          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} tampilan alternatif`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              className={`object-cover object-center transition-[transform,opacity] duration-500 ease-out ${
                isHovered ? "opacity-100 scale-[1.03]" : "opacity-0 scale-100"
              }`}
            />
          )}

          {isSoldOut && (
            <div className="absolute inset-0 bg-[#0B1324]/45 backdrop-blur-[2px] flex items-center justify-center">
              <span className="bg-[#0B2545] text-white text-[10px] sm:text-[11px] font-semibold tracking-widest uppercase px-3 py-1.5 rounded-lg border border-white/15">
                Habis Terjual
              </span>
            </div>
          )}
        </Link>

        {/* Top Left Badges */}
        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-col gap-1.5 z-10 pointer-events-none">
          {product.is_new_release && (
            <span className="bg-[#0B2545]/92 backdrop-blur-xs text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-md">
              Baru
            </span>
          )}
          {hasDiscount && (
            <span className="bg-[#1474ED] text-white text-[10px] font-bold tracking-wide tabular-nums px-2 py-0.5 rounded-md w-fit">
              -{discountPercentage}%
            </span>
          )}
        </div>

        {/* Top Right Wishlist Toggle */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Hapus ${product.name} dari wishlist`
              : `Tambahkan ${product.name} ke wishlist`
          }
          className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-20 w-9 h-9 rounded-xl flex items-center justify-center transition-[background-color,border-color,color,transform] duration-200 active:scale-95 cursor-pointer ${
            wishlisted
              ? "bg-[#E11D48] text-white border border-[#E11D48] shadow-[0_4px_12px_-2px_rgba(225,29,72,0.45)]"
              : "bg-white/92 backdrop-blur-xs text-[#0B1324] border border-[#E2E8F0] hover:bg-white hover:text-[#E11D48] hover:border-[#FECDD3]"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={wishlisted ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>

        {/* Bottom Left Fit Tag */}
        {product.fit_type && (
          <div className="absolute bottom-2.5 left-2.5 sm:bottom-3 sm:left-3 z-10 pointer-events-none">
            <span className="bg-white/92 backdrop-blur-xs text-[#334155] text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-md border border-[#E2E8F0]/90">
              {product.fit_type}
            </span>
          </div>
        )}
      </div>

      {/* CARD CONTENT */}
      <div className="flex flex-col flex-1 p-3 sm:p-4 bg-white justify-between">
        <div>
          {/* Meta Row: Rating & Stock */}
          <div className="flex items-center justify-between gap-1.5 mb-1.5">
            <div className="flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-3.5 h-3.5 text-[#1474ED] shrink-0"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="text-xs font-semibold tabular-nums text-[#0B1324]">
                {product.rating ? Number(product.rating).toFixed(1) : "5.0"}
              </span>
              {(product.reviews_count ?? 0) > 0 && (
                <span className="text-[11px] tabular-nums text-[#64748B]">
                  ({product.reviews_count})
                </span>
              )}
            </div>

            <div className="shrink-0">
              {isSoldOut ? (
                <span className="text-[10px] sm:text-[11px] font-semibold text-rose-600 uppercase tracking-wide">
                  Habis
                </span>
              ) : isLowStock ? (
                <span className="text-[10px] sm:text-[11px] font-semibold text-amber-700 tabular-nums">
                  Sisa {totalStock}
                </span>
              ) : totalStock !== null ? (
                <span className="text-[10px] sm:text-[11px] text-[#64748B] font-medium tabular-nums">
                  Stok {totalStock}
                </span>
              ) : (
                <span className="text-[10px] sm:text-[11px] text-emerald-700 font-medium">
                  Tersedia
                </span>
              )}
            </div>
          </div>

          {categoryName && (
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#64748B] font-semibold mb-0.5 truncate">
              {categoryName}
            </p>
          )}

          <h3 className="font-semibold text-[13px] sm:text-[15px] leading-snug text-[#0B1324] group-hover:text-[#1474ED] transition-colors duration-200 line-clamp-1 mb-1">
            <Link href={`/products/${product.slug}`}>{product.name}</Link>
          </h3>

          {subtitle && (
            <p
              className="text-[11px] sm:text-xs text-[#475569] line-clamp-1 mb-2"
              title={subtitle}
            >
              {subtitle}
            </p>
          )}

          {/* Color Swatches & Available Sizes */}
          {uniqueColors.length > 0 && (
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <div className="flex items-center gap-1">
                {uniqueColors.slice(0, 5).map((col) => (
                  <span
                    key={col.id}
                    title={`${col.color_name} (Stok: ${col.stock})`}
                    className="inline-block w-3.5 h-3.5 rounded-full border border-black/15 ring-1 ring-white"
                    style={{ backgroundColor: col.color_hex }}
                  />
                ))}
              </div>
              {availableSizes.length > 0 && (
                <span className="hidden xs:inline text-[10px] text-[#64748B] font-medium truncate">
                  {availableSizes.slice(0, 4).join(" · ")}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Price & Action Arrow */}
        <div className="pt-2.5 border-t border-[#F1F5F9] mt-2 flex items-center justify-between gap-2">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2 min-w-0">
            <span className="text-sm sm:text-[15px] font-bold tabular-nums text-[#0B1324] tracking-tight truncate">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] tabular-nums text-[#64748B] line-through truncate">
                {formatPrice(product.compare_at_price!)}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product.slug}`}
            aria-label={`Lihat detail ${product.name}`}
            className="w-7 h-7 rounded-lg bg-[#F8FAFC] group-hover:bg-[#EFF6FF] text-[#475569] group-hover:text-[#1474ED] flex items-center justify-center shrink-0 transition-colors duration-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <path
                fillRule="evenodd"
                d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                clipRule="evenodd"
              />
            </svg>
          </Link>
        </div>
      </div>
    </article>
  );
}
