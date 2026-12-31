"use client";

import React, { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, ProductGrid, ScrollReveal } from "@/components";
import type { ProductWithDetails } from "@/types/database";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

interface ProductDetailClientProps {
  product: ProductWithDetails;
  relatedProducts: ProductWithDetails[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { isWishlisted: checkIsWishlisted, toggleWishlist } = useWishlist();
  const { addToCart, user } = useCart();
  const isWishlisted = checkIsWishlisted(product.id);

  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"deskripsi" | "material" | "fitur">("deskripsi");

  const variants = useMemo(
    () => product.product_variants || [],
    [product.product_variants]
  );

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80",
        ];

  const uniqueColors = useMemo(() => {
    const colorMap = new Map<string, { color_name: string; color_hex: string }>();
    variants.forEach((v) => {
      if (v.color_hex && v.color_name) {
        const key = v.color_hex.toLowerCase();
        if (!colorMap.has(key)) {
          colorMap.set(key, { color_name: v.color_name, color_hex: v.color_hex });
        }
      }
    });
    return Array.from(colorMap.values());
  }, [variants]);

  const [selectedColor, setSelectedColor] = useState<string | null>(() => {
    const pvs = product.product_variants || [];
    const first = pvs.find((v) => v.color_hex && v.color_name);
    return first ? first.color_hex.toLowerCase() : null;
  });

  const availableSizes = useMemo(() => {
    if (!selectedColor) return [];
    const sizes = variants
      .filter((v) => v.color_hex?.toLowerCase() === selectedColor)
      .map((v) => ({
        size: v.size,
        stock: v.stock,
        sku: v.sku,
        id: v.id,
      }));
    const sizeMap = new Map<string, (typeof sizes)[0]>();
    sizes.forEach((s) => {
      if (!sizeMap.has(s.size)) sizeMap.set(s.size, s);
    });
    return Array.from(sizeMap.values());
  }, [variants, selectedColor]);

  const selectedVariant = useMemo(() => {
    if (!selectedColor || !selectedSize) return null;
    return (
      variants.find(
        (v) =>
          v.color_hex?.toLowerCase() === selectedColor &&
          v.size === selectedSize
      ) || null
    );
  }, [variants, selectedColor, selectedSize]);

  const totalStock = useMemo(() => {
    return variants.reduce((acc, v) => acc + (v.stock || 0), 0);
  }, [variants]);

  const hasDiscount =
    Boolean(product.compare_at_price) &&
    Number(product.compare_at_price) > Number(product.price);
  const discountPercentage =
    hasDiscount && product.compare_at_price
      ? Math.round(
          ((product.compare_at_price - product.price) / product.compare_at_price) *
            100
        )
      : 0;

  const currentStock = selectedVariant?.stock ?? null;
  const isOutOfStock = currentStock !== null && currentStock === 0;
  const isLowStock = currentStock !== null && currentStock > 0 && currentStock <= 5;
  const canAddToCart = Boolean(
    selectedColor && selectedSize && !isOutOfStock && quantity > 0
  );

  const handleColorSelect = useCallback((hex: string) => {
    setSelectedColor(hex.toLowerCase());
    setSelectedSize(null);
    setQuantity(1);
  }, []);

  const handleSizeSelect = useCallback((size: string) => {
    setSelectedSize(size);
    setQuantity(1);
  }, []);

  const handleQuantityChange = useCallback(
    (delta: number) => {
      setQuantity((prev) => {
        const next = prev + delta;
        if (next < 1) return 1;
        if (currentStock !== null && next > currentStock) return currentStock;
        return next;
      });
    },
    [currentStock]
  );

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  }, []);

  const selectedColorName = useMemo(() => {
    if (!selectedColor) return null;
    return (
      uniqueColors.find((c) => c.color_hex.toLowerCase() === selectedColor)
        ?.color_name || null
    );
  }, [selectedColor, uniqueColors]);

  const handleAddToCart = async () => {
    if (!selectedSize || !selectedColor) return;
    try {
      setIsAddingToCart(true);
      await addToCart(
        product,
        selectedSize,
        selectedColorName || selectedColor,
        quantity
      );
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!selectedSize || !selectedColor) return;
    const checkoutUrl = `/checkout?buyNow=true&productId=${
      product.id
    }&size=${encodeURIComponent(selectedSize)}&color=${encodeURIComponent(
      selectedColorName || selectedColor
    )}&qty=${quantity}`;

    if (!user) {
      router.push(`/auth/login?redirect=${encodeURIComponent(checkoutUrl)}`);
      return;
    }

    try {
      setIsBuyingNow(true);
      router.push(checkoutUrl);
    } finally {
      setIsBuyingNow(false);
    }
  };

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 sm:pb-24">
      {/* ================================================================
          1. BREADCRUMB
          ================================================================ */}
      <section className="pt-6 sm:pt-8 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-xs text-[#64748B] flex-wrap">
            <li>
              <Link href="/" className="hover:text-[#0B2545] transition-colors">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/products" className="hover:text-[#0B2545] transition-colors">
                Koleksi
              </Link>
            </li>
            {product.category && (
              <>
                <li aria-hidden="true">/</li>
                <li>
                  <Link
                    href={`/products?category=${product.category.slug}`}
                    className="hover:text-[#0B2545] transition-colors"
                  >
                    {product.category.name}
                  </Link>
                </li>
              </>
            )}
            <li aria-hidden="true">/</li>
            <li
              className="text-[#0B1324] font-semibold truncate max-w-[200px] sm:max-w-xs"
              aria-current="page"
            >
              {product.name}
            </li>
          </ol>
        </nav>
      </section>

      {/* ================================================================
          2. MAIN PRODUCT SHOWCASE (Gallery Left + Purchase Column Right)
          ================================================================ */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 mt-6 sm:mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-start">
          {/* LEFT: PHOTO GALLERY (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4">
              {/* Thumbnail Strip */}
              {images.length > 1 && (
                <div className="flex sm:flex-col gap-2.5 sm:w-20 overflow-x-auto sm:overflow-y-auto sm:max-h-[680px] scrollbar-none pb-1 sm:pb-0">
                  {images.map((img, idx) => (
                    <button
                      key={`thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`Lihat foto ${idx + 1} dari ${images.length}`}
                      className={`shrink-0 w-16 h-20 sm:w-full sm:h-24 relative rounded-xl overflow-hidden border-2 transition-[border-color,opacity,box-shadow] duration-200 cursor-pointer bg-[#F1F5F9] ${
                        activeImageIndex === idx
                          ? "border-[#0B2545] ring-2 ring-[#0B2545]/15 opacity-100"
                          : "border-transparent hover:border-[#CBD5E1] opacity-65 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.name} foto ${idx + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover object-center"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Main Stage */}
              <div
                className="flex-1 relative aspect-[3/4] bg-[#F1F5F9] border border-[#E2E8F0] rounded-2xl overflow-hidden cursor-zoom-in group"
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMove}
              >
                <Image
                  src={images[activeImageIndex]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  priority
                  className={`object-cover object-center transition-transform duration-300 ease-out ${
                    isZoomed ? "lg:scale-150" : "scale-100"
                  }`}
                  style={
                    isZoomed
                      ? { transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%` }
                      : undefined
                  }
                />

                {/* Top Left Badges */}
                <div className="absolute top-3.5 left-3.5 flex flex-col gap-1.5 z-10 pointer-events-none">
                  {product.is_new_release && (
                    <span className="px-2.5 py-1 bg-[#0B2545]/92 backdrop-blur-xs text-white text-[10px] font-bold uppercase tracking-wider rounded-md">
                      New Arrival
                    </span>
                  )}
                  {hasDiscount && discountPercentage > 0 && (
                    <span className="px-2.5 py-1 bg-[#1474ED] text-white text-[10px] font-bold tabular-nums uppercase tracking-wider rounded-md w-fit">
                      -{discountPercentage}%
                    </span>
                  )}
                </div>

                {/* Gallery Prev/Next Controls when > 1 image */}
                {images.length > 1 && (
                  <div className="absolute bottom-3.5 left-3.5 z-20 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Foto sebelumnya"
                      className="w-9 h-9 rounded-xl bg-white/92 backdrop-blur-xs border border-[#E2E8F0] text-[#0B1324] hover:bg-white hover:text-[#1474ED] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Foto berikutnya"
                      className="w-9 h-9 rounded-xl bg-white/92 backdrop-blur-xs border border-[#E2E8F0] text-[#0B1324] hover:bg-white hover:text-[#1474ED] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                      </svg>
                    </button>
                  </div>
                )}

                {/* Image Counter */}
                <div className="absolute bottom-3.5 right-3.5 z-10 px-3 py-1.5 rounded-lg bg-[#0B1324]/70 backdrop-blur-xs text-white text-[11px] font-mono tabular-nums pointer-events-none">
                  {activeImageIndex + 1} / {images.length}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: PRODUCT BUYING PANEL (5 Cols Sticky) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-7 shadow-[0_4px_20px_-8px_rgba(11,37,69,0.06)] space-y-6">
              {/* Meta Tags */}
              <div className="flex items-center gap-2 flex-wrap">
                {product.category && (
                  <Link
                    href={`/products?category=${product.category.slug}`}
                    className="text-[11px] uppercase tracking-[0.12em] text-[#64748B] hover:text-[#1474ED] transition-colors font-semibold"
                  >
                    {product.category.name}
                  </Link>
                )}
                {product.category && product.fit_type && (
                  <span className="text-[#CBD5E1]" aria-hidden="true">/</span>
                )}
                {product.fit_type && (
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#1474ED] font-semibold">
                    {product.fit_type}
                  </span>
                )}
              </div>

              {/* Title & Tagline */}
              <div className="space-y-2 -mt-3">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-[-0.02em] leading-tight">
                  {product.name}
                </h1>
                {product.tagline && (
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {product.tagline}
                  </p>
                )}
              </div>

              {/* Rating */}
              {(product.rating ?? 0) > 0 && (
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-0.5" aria-label={`Rating ${(product.rating ?? 0).toFixed(1)} dari 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <svg
                        key={`star-${i}`}
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill={
                          i < Math.round(product.rating ?? 0)
                            ? "#1474ED"
                            : "#E2E8F0"
                        }
                        className="w-4 h-4"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm font-bold tabular-nums text-[#0B1324]">
                    {(product.rating ?? 0).toFixed(1)}
                  </span>
                  <span className="text-xs text-[#64748B] tabular-nums">
                    ({product.reviews_count} ulasan)
                  </span>
                </div>
              )}

              {/* Price Block */}
              <div className="flex items-baseline flex-wrap gap-2.5 pt-1">
                <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#0B1324] tracking-tight">
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-base tabular-nums text-[#64748B] line-through">
                      {formatPrice(product.compare_at_price!)}
                    </span>
                    <span className="text-xs font-semibold tabular-nums text-[#1474ED] bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-0.5 rounded-md">
                      Hemat {formatPrice(product.compare_at_price! - product.price)}
                    </span>
                  </>
                )}
              </div>

              <div className="border-t border-[#F1F5F9]" />

              {/* Color Selector */}
              {uniqueColors.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-[#0B1324]">
                      Warna
                    </span>
                    {selectedColorName && (
                      <span className="text-[#475569] font-medium capitalize">
                        {selectedColorName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center flex-wrap gap-3">
                    {uniqueColors.map((color) => {
                      const isActive = selectedColor === color.color_hex.toLowerCase();
                      return (
                        <button
                          key={color.color_hex}
                          type="button"
                          onClick={() => handleColorSelect(color.color_hex)}
                          aria-label={`Pilih warna ${color.color_name}`}
                          aria-pressed={isActive}
                          title={color.color_name}
                          className={`w-10 h-10 rounded-full border-2 transition-[border-color,transform] duration-200 cursor-pointer flex items-center justify-center ${
                            isActive
                              ? "border-[#0B2545] ring-2 ring-[#0B2545]/20 scale-105"
                              : "border-[#E2E8F0] hover:border-[#94A3B8]"
                          }`}
                        >
                          <span
                            className="w-7 h-7 rounded-full border border-black/10"
                            style={{ backgroundColor: color.color_hex }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {availableSizes.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-[#0B1324]">
                      Ukuran
                    </span>
                    {selectedSize && selectedVariant && (
                      <span
                        className={`text-[11px] font-semibold tabular-nums px-2.5 py-0.5 rounded-md ${
                          selectedVariant.stock === 0
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : selectedVariant.stock <= 5
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        Stok: {selectedVariant.stock}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map((sizeItem) => {
                      const isActive = selectedSize === sizeItem.size;
                      const outOfStock = sizeItem.stock === 0;
                      return (
                        <button
                          key={sizeItem.id}
                          type="button"
                          onClick={() => !outOfStock && handleSizeSelect(sizeItem.size)}
                          disabled={outOfStock}
                          aria-pressed={isActive}
                          className={`min-w-[52px] h-11 px-4 text-xs font-semibold uppercase tracking-wider rounded-xl border transition-colors duration-150 ${
                            outOfStock
                              ? "border-[#E2E8F0] text-[#94A3B8] bg-[#F8FAFC] cursor-not-allowed line-through"
                              : isActive
                              ? "border-[#0B2545] bg-[#0B2545] text-white cursor-pointer"
                              : "border-[#CBD5E1] text-[#0B1324] bg-white hover:border-[#0B2545] hover:bg-[#F8FAFC] cursor-pointer"
                          }`}
                        >
                          {sizeItem.size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* SKU */}
              {selectedVariant && (
                <p className="text-[11px] font-mono text-[#64748B]">
                  SKU: {selectedVariant.sku}
                </p>
              )}

              {/* Quantity Stepper */}
              {selectedVariant && !isOutOfStock && (
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0B1324] block">
                    Jumlah
                  </span>
                  <div className="inline-flex items-center bg-white border border-[#CBD5E1] rounded-xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      aria-label="Kurangi jumlah"
                      className="w-11 h-11 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer text-base font-bold"
                    >
                      −
                    </button>
                    <span className="w-12 h-11 flex items-center justify-center text-sm font-bold tabular-nums text-[#0B1324] border-x border-[#E2E8F0]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(1)}
                      disabled={currentStock !== null && quantity >= currentStock}
                      aria-label="Tambah jumlah"
                      className="w-11 h-11 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer text-base font-bold"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Stock Alerts */}
              {isOutOfStock && selectedSize && (
                <div className="flex items-center gap-2.5 px-4 py-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0 text-rose-600">
                    <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                  </svg>
                  <span>
                    Ukuran {selectedSize} untuk warna {selectedColorName} sedang habis.
                  </span>
                </div>
              )}

              {isLowStock && selectedSize && (
                <div className="flex items-center gap-2.5 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 shrink-0 text-amber-600">
                    <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                  </svg>
                  <span>Sisa {currentStock} unit — segera pesan sebelum habis.</span>
                </div>
              )}

              {/* STRUCTURED ACTION BUTTONS (Zero Cramped Wrapping) */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-2.5">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    isLoading={isAddingToCart}
                    disabled={!canAddToCart}
                    onClick={handleAddToCart}
                    leftIcon={
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
                        <path d="M1 1.75A.75.75 0 0 1 1.75 1h1.628a1.75 1.75 0 0 1 1.734 1.51L5.18 3h13.07a.75.75 0 0 1 .733.917l-1.72 8.031a1.75 1.75 0 0 1-1.712 1.385H6.563a1.75 1.75 0 0 1-1.714-1.404l-1.91-10.236A.25.25 0 0 0 2.693 1.5H1.75A.75.75 0 0 1 1 .75ZM6 17.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM15.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                      </svg>
                    }
                  >
                    {isAddingToCart ? "Menambahkan..." : "Tambah ke Keranjang"}
                  </Button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product)}
                    aria-pressed={isWishlisted}
                    aria-label={
                      isWishlisted ? "Hapus dari wishlist" : "Simpan ke wishlist"
                    }
                    title={isWishlisted ? "Tersimpan di Wishlist" : "Simpan ke Wishlist"}
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors duration-200 cursor-pointer shrink-0 active:scale-95 ${
                      isWishlisted
                        ? "bg-[#E11D48] text-white border-[#E11D48] shadow-[0_6px_16px_-4px_rgba(225,29,72,0.45)]"
                        : "bg-white text-[#0B1324] border-[#CBD5E1] hover:border-[#E11D48] hover:text-[#E11D48] hover:bg-[#FFF1F2]"
                    }`}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill={isWishlisted ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-5 h-5"
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </button>
                </div>

                <Button
                  variant="outline"
                  size="lg"
                  fullWidth
                  isLoading={isBuyingNow}
                  disabled={!canAddToCart}
                  onClick={handleBuyNow}
                  className="border-[#0B2545] text-[#0B2545] hover:bg-[#0B2545]! hover:text-white!"
                >
                  {isBuyingNow ? "Memproses..." : "Beli Langsung"}
                </Button>

                {(!selectedColor || !selectedSize) && (
                  <p className="text-xs text-center text-[#64748B] pt-0.5">
                    {!selectedColor
                      ? "Pilih varian warna terlebih dahulu"
                      : "Pilih ukuran terlebih dahulu untuk melanjutkan"}
                  </p>
                )}
              </div>

              {/* Assurance List */}
              <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] space-y-2.5 text-xs text-[#334155]">
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                  <span className="font-medium text-[#0B1324]">
                    Jaminan 100% produk asli langsung dari Jovique
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-[#1474ED] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25V3.75m0 3.75-4.5 4.5m4.5-4.5h4.5" />
                  </svg>
                  <span>Bebas ongkir &amp; pengiriman aman ke seluruh Indonesia</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <svg className="w-4 h-4 text-[#0B2545] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>
                  <span>Garansi 7 hari penukaran ukuran &amp; pengembalian</span>
                </div>
              </div>

              {/* Inventory Overview (Crisp SVG Icon, Zero Dots) */}
              <div className="flex items-center justify-between text-xs text-[#64748B] pt-1 border-t border-[#F1F5F9]">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <svg
                    className={`w-4 h-4 ${
                      totalStock > 10
                        ? "text-emerald-600"
                        : totalStock > 0
                        ? "text-amber-600"
                        : "text-rose-600"
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                    />
                  </svg>
                  Total stok:{" "}
                  <strong className="text-[#0B1324] font-semibold">
                    {totalStock}
                  </strong>{" "}
                  unit
                </span>
                <span className="font-medium text-[#475569]">
                  {product.gender === "unisex"
                    ? "Unisex"
                    : product.gender === "men"
                    ? "Pria"
                    : "Wanita"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          3. DETAIL TABS
          ================================================================ */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 mt-12 sm:mt-16">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
          <div
            role="tablist"
            aria-label="Detail informasi produk"
            className="flex border-b border-[#E2E8F0] overflow-x-auto scrollbar-none"
          >
            {(
              [
                { key: "deskripsi" as const, label: "Deskripsi" },
                { key: "material" as const, label: "Bahan & Perawatan" },
                { key: "fitur" as const, label: "Keunggulan" },
              ]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 px-4 sm:px-6 py-4 text-xs sm:text-sm font-semibold transition-colors cursor-pointer border-b-2 ${
                  activeTab === tab.key
                    ? "border-[#1474ED] text-[#0B2545] bg-[#F8FAFC]"
                    : "border-transparent text-[#64748B] hover:text-[#0B1324] hover:bg-[#F8FAFC]/60"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-8 lg:p-10 animate-fade-in" key={activeTab}>
            {activeTab === "deskripsi" && (
              <div className="max-w-[68ch]">
                <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}

            {activeTab === "material" && (
              <div className="max-w-[68ch] space-y-6">
                {product.materials && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2545]">
                      Material &amp; Bahan
                    </h3>
                    <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed">
                      {product.materials}
                    </p>
                  </div>
                )}
                {product.care_instructions && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2545]">
                      Instruksi Perawatan
                    </h3>
                    <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed whitespace-pre-line">
                      {product.care_instructions}
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "fitur" && (
              <div className="max-w-[68ch]">
                {product.features && product.features.length > 0 ? (
                  <ul className="space-y-3">
                    {product.features.map((feature, idx) => (
                      <li
                        key={`feat-${idx}`}
                        className="flex items-start gap-3 text-sm sm:text-[15px] text-[#334155]"
                      >
                        <span className="w-5 h-5 shrink-0 rounded-md bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] flex items-center justify-center mt-0.5">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                            <path
                              fillRule="evenodd"
                              d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </span>
                        <span className="leading-relaxed">{feature}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#64748B]">
                    Informasi fitur belum tersedia untuk produk ini.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================
          4. RELATED PRODUCTS
          ================================================================ */}
      {relatedProducts.length > 0 && (
        <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 mt-14 sm:mt-20">
          <ScrollReveal direction="up">
            <div className="flex items-end justify-between mb-8 pb-4 border-b border-[#E2E8F0]">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-[-0.02em]">
                Pilihan Serupa
              </h2>
              {product.category && (
                <Link
                  href={`/products?category=${product.category.slug}`}
                  className="text-xs sm:text-sm font-semibold text-[#1474ED] hover:underline inline-flex items-center gap-1"
                >
                  <span>Lihat Semua</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                </Link>
              )}
            </div>
            <ProductGrid
              products={relatedProducts}
              staggerReveal={true}
              className="!grid-cols-2 md:!grid-cols-3 lg:!grid-cols-4 gap-3 sm:gap-5"
            />
          </ScrollReveal>
        </section>
      )}
    </div>
  );
}
