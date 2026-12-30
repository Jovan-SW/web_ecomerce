"use client";

import React from "react";
import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import { ProductCard, Button, ProductCardSkeleton } from "@/components";

export default function WishlistClient() {
  const { wishlistItems, wishlistCount, isLoading, user } = useWishlist();

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F8FAFC] pb-20 sm:pb-24">
      {/* Header */}
      <section className="bg-white border-b border-[#E2E8F0] pt-7 sm:pt-10 pb-7 sm:pb-9 px-4 sm:px-6 lg:px-10">
        <div className="max-w-[1600px] mx-auto">
          <nav aria-label="Breadcrumb" className="mb-3.5">
            <ol className="flex items-center gap-2 text-xs text-[#64748B]">
              <li>
                <Link href="/" className="hover:text-[#0B2545] transition-colors">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0B1324] font-semibold" aria-current="page">
                Wishlist
              </li>
            </ol>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-4xl font-bold text-[#0B1324] tracking-[-0.025em] leading-[1.15]">
                Wishlist Koleksi Saya
              </h1>
              <p className="text-sm sm:text-[15px] text-[#475569] mt-2 leading-relaxed">
                Koleksi busana dan aksesori Jovique pilihan yang Anda simpan untuk ditinjau dan dipesan kapan saja.
              </p>
            </div>

            {user && (
              <div className="shrink-0">
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] text-xs sm:text-sm font-semibold tabular-nums text-[#0B1324]">
                  {wishlistCount} Koleksi Tersimpan
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-10">
        {isLoading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <ProductCardSkeleton key={`wishlist-skel-${i}`} />
            ))}
          </div>
        )}

        {!isLoading && !user && (
          <div className="py-14 sm:py-20 px-6 text-center bg-white rounded-2xl border border-[#E2E8F0] max-w-xl mx-auto shadow-[0_14px_34px_-12px_rgba(11,37,69,0.08)] space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B1324] tracking-tight">
                Masuk untuk Mengakses Wishlist
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed max-w-md mx-auto">
                Simpan koleksi favorit Anda, pantau ketersediaan ukuran, dan sinkronkan daftar impian Anda di semua perangkat.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
              <Link href="/auth/login?redirect=/wishlist" className="w-full sm:w-auto">
                <Button variant="primary" size="md" fullWidth className="px-7">
                  Masuk ke Akun
                </Button>
              </Link>
              <Link href="/auth/register" className="w-full sm:w-auto">
                <Button variant="outline" size="md" fullWidth className="px-6">
                  Daftar Member Baru
                </Button>
              </Link>
            </div>
          </div>
        )}

        {!isLoading && user && wishlistItems.length === 0 && (
          <div className="py-14 sm:py-20 px-6 text-center bg-white rounded-2xl border border-[#E2E8F0] max-w-xl mx-auto shadow-[0_14px_34px_-12px_rgba(11,37,69,0.08)] space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
            </div>
            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0B1324] tracking-tight">
                Wishlist Anda Masih Kosong
              </h2>
              <p className="text-sm text-[#475569] leading-relaxed max-w-md mx-auto">
                Klik ikon hati pada kartu produk di katalog atau halaman detail untuk menyimpannya di sini.
              </p>
            </div>

            <Link href="/products" className="inline-block">
              <Button variant="primary" size="md" className="px-8">
                Jelajahi Koleksi Jovique
              </Button>
            </Link>
          </div>
        )}

        {!isLoading && user && wishlistItems.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <span className="text-xs sm:text-sm font-medium text-[#475569] tabular-nums">
                Menampilkan {wishlistItems.length} produk tersimpan
              </span>
              <Link
                href="/products"
                className="text-xs sm:text-sm font-semibold text-[#1474ED] hover:underline"
              >
                Tambah Koleksi Lain →
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
              {wishlistItems.map((item) => {
                if (!item.product) return null;
                return <ProductCard key={item.id} product={item.product} />;
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
