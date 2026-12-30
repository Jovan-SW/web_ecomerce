"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CartClient() {
  const router = useRouter();
  const {
    cartItems,
    cartCount,
    subtotal,
    isLoading,
    user,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  // 1. Loading Skeleton
  if (isLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-shimmer">
        <div className="h-8 bg-[#E2E8F0] rounded-lg w-56 mb-3" />
        <div className="h-4 bg-[#F1F5F9] rounded-lg w-80 max-w-full mb-8" />
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <div className="h-32 bg-white border border-[#E2E8F0] rounded-2xl" />
            <div className="h-32 bg-white border border-[#E2E8F0] rounded-2xl" />
          </div>
          <div className="lg:col-span-4 h-72 bg-white border border-[#E2E8F0] rounded-2xl" />
        </div>
      </div>
    );
  }

  // 2. Guest State
  if (!user) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_14px_34px_-12px_rgba(11,37,69,0.08)] p-8 sm:p-12 space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] mx-auto flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-8 h-8"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-[-0.02em]">
              Masuk untuk Melihat Keranjang
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Masuk ke akun Jovique untuk menyimpan item pilihan, mengelola jumlah, dan melanjutkan ke proses checkout yang aman.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/login?redirect=/cart" className="w-full sm:w-auto">
              <Button variant="primary" size="md" fullWidth>
                Masuk ke Akun
              </Button>
            </Link>
            <Link href="/auth/register" className="w-full sm:w-auto">
              <Button variant="outline" size="md" fullWidth>
                Daftar Akun Baru
              </Button>
            </Link>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9]">
            <Link
              href="/products"
              className="text-xs font-semibold text-[#1474ED] hover:underline"
            >
              ← Jelajahi Koleksi Jovique
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Empty Cart State
  if (cartItems.length === 0) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_14px_34px_-12px_rgba(11,37,69,0.08)] p-8 sm:p-12 space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] mx-auto flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-8 h-8"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-[-0.02em]">
              Keranjang Belanja Kosong
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Anda belum menambahkan item busana ke keranjang. Temukan rancangan eksklusif Jovique yang sesuai dengan karakter Anda.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/products" className="w-full sm:w-auto">
              <Button variant="primary" size="md" fullWidth>
                Eksplor Koleksi Jovique
              </Button>
            </Link>
            <Link href="/wishlist" className="w-full sm:w-auto">
              <Button variant="outline" size="md" fullWidth>
                Lihat Wishlist Saya
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 4. Active Cart Workspace
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748B] mb-5">
        <Link href="/" className="hover:text-[#0B2545] transition-colors">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#0B1324] font-semibold">Keranjang Belanja</span>
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E2E8F0]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-[-0.02em]">
              Keranjang Belanja
            </h1>
            <span className="px-2.5 py-1 rounded-lg text-xs font-bold tabular-nums bg-[#EFF6FF] text-[#1474ED] border border-[#BFDBFE]">
              {cartCount} Barang
            </span>
          </div>
          <p className="text-sm text-[#475569] mt-1.5">
            Periksa kembali ukuran, warna, dan jumlah item sebelum melanjutkan ke pembayaran.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <Link href="/products" className="text-[#1474ED] hover:underline">
            ← Lanjut Belanja
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="text-rose-600 hover:underline cursor-pointer"
          >
            Kosongkan Keranjang
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => {
            const product = item.product;
            if (!product) return null;
            const itemTotal = product.price * item.quantity;
            const imageUrl = product.images?.[0] || null;

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-[#E2E8F0] p-4 sm:p-5 hover:border-[#CBD5E1] transition-colors flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5"
              >
                <Link
                  href={`/products/${product.slug}`}
                  className="relative w-24 h-28 sm:w-26 sm:h-28 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] overflow-hidden shrink-0 group"
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-[#64748B]">
                      No Image
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-bold tracking-[0.12em] text-[#64748B] block">
                      {product.category?.name || "Koleksi Jovique"}
                    </span>
                    <Link
                      href={`/products/${product.slug}`}
                      className="block text-sm sm:text-base font-bold text-[#0B1324] hover:text-[#1474ED] transition-colors truncate"
                    >
                      {product.name}
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#F1F5F9] text-[#334155]">
                      <span className="text-[#64748B]">Ukuran:</span> {item.size}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-[#F1F5F9] text-[#334155]">
                      <span className="text-[#64748B]">Warna:</span> {item.color}
                    </span>
                  </div>

                  <p className="text-xs text-[#64748B] tabular-nums">
                    Satuan:{" "}
                    <span className="font-semibold text-[#0B1324]">
                      {formatRupiah(product.price)}
                    </span>
                  </p>
                </div>

                {/* Quantity & Subtotal */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9]">
                  <div className="inline-flex items-center border border-[#CBD5E1] rounded-xl overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label="Kurangi kuantitas"
                      className="w-9 h-9 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] transition-colors font-bold cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-9 text-center text-xs font-bold tabular-nums text-[#0B1324]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label="Tambah kuantitas"
                      className="w-9 h-9 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] transition-colors font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] text-[#64748B]">Subtotal</p>
                    <p className="text-sm sm:text-base font-bold tabular-nums text-[#0B1324]">
                      {formatRupiah(itemTotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer inline-flex items-center gap-1"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
                      <path
                        fillRule="evenodd"
                        d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 1 .75.748l.25 7a.75.75 0 1 1-1.498.054l-.25-7a.75.75 0 0 1 .748-.802Zm3.588.748a.75.75 0 1 0-1.498-.054l-.25 7a.75.75 0 1 0 1.498.054l.25-7Z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Summary */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-[0_4px_20px_-8px_rgba(11,37,69,0.06)] space-y-6 lg:sticky lg:top-24">
          <div className="border-b border-[#F1F5F9] pb-4">
            <h2 className="text-lg font-bold text-[#0B1324]">Ringkasan Pesanan</h2>
            <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
              Berdasarkan {cartCount} item di keranjang
            </p>
          </div>

          <div className="space-y-3 text-sm text-[#475569]">
            <div className="flex justify-between items-center">
              <span>Total Harga Produk</span>
              <span className="font-semibold tabular-nums text-[#0B1324]">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span>Ongkos Kirim</span>
              <span className="text-emerald-700 font-semibold">GRATIS</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Asuransi Pengiriman</span>
              <span className="text-emerald-700 font-semibold">Termasuk</span>
            </div>

            <div className="pt-4 border-t border-[#F1F5F9] flex justify-between items-baseline">
              <div>
                <span className="text-sm font-bold text-[#0B1324] block">
                  Total Pembayaran
                </span>
                <span className="text-[11px] text-[#64748B]">Termasuk PPN 11%</span>
              </div>
              <span className="text-xl font-extrabold tabular-nums text-[#1474ED]">
                {formatRupiah(subtotal)}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              }
              onClick={() => {
                if (!user) router.push("/auth/login?redirect=/checkout");
                else router.push("/checkout");
              }}
            >
              Lanjut ke Pembayaran
            </Button>
            <p className="text-[11px] text-center text-[#64748B] flex items-center justify-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-[#1474ED] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
              <span>Transaksi aman &amp; terenkripsi Jovique</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] space-y-2.5 text-xs text-[#475569]">
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <span>Garansi 100% Original Jovique Official</span>
            </div>
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-[#1474ED] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
              </svg>
              <span>Kemasan Eksklusif Jovique Box</span>
            </div>
            <div className="flex items-center gap-2.5">
              <svg className="w-4 h-4 text-[#0B2545] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
              <span>Garansi Tukar Ukuran 7 Hari</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
