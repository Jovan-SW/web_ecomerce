"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { Button } from "@/components";
import { getProductById } from "@/services/products";
import { submitServerOrder } from "@/services/orders";
import { PAYMENT_METHODS, parseSafeQuantity } from "@/utils/checkout";
import { getVariantStock } from "@/utils/cart";
import { sanitizeExternalUrl } from "@/utils/security";
import type { ProductWithDetails, OrderWithItems } from "@/types/database";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface CheckoutItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export default function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cartItems, user, isLoading: isCartLoading, refreshCart } = useCart();

  const isBuyNow = searchParams.get("buyNow") === "true";
  const buyNowProductId = searchParams.get("productId");
  const buyNowSize = searchParams.get("size") || "M";
  const buyNowColor = searchParams.get("color") || "Default";
  const buyNowRawQty = searchParams.get("qty");

  const [buyNowProduct, setBuyNowProduct] = useState<ProductWithDetails | null>(
    null
  );
  const [isLoadingBuyNow, setIsLoadingBuyNow] = useState<boolean>(
    Boolean(isBuyNow && buyNowProductId)
  );

  const buyNowStock = useMemo(() => {
    return getVariantStock(buyNowProduct, buyNowSize, buyNowColor);
  }, [buyNowProduct, buyNowSize, buyNowColor]);

  const buyNowQty = useMemo(() => {
    return parseSafeQuantity(buyNowRawQty, buyNowStock);
  }, [buyNowRawQty, buyNowStock]);

  const isBuyNowOutOfStock = Boolean(
    isBuyNow && buyNowProduct && buyNowStock === 0
  );

  const [selectedCategory, setSelectedCategory] = useState<
    "va" | "ewallet" | "qris"
  >("va");
  const [selectedMethodId, setSelectedMethodId] = useState<string>("va_bca");
  const [eWalletPhone, setEWalletPhone] = useState<string>("081234567890");

  const [isCopiedVa, setIsCopiedVa] = useState<boolean>(false);
  const [isCopiedTotal, setIsCopiedTotal] = useState<boolean>(false);

  const [countdownSeconds, setCountdownSeconds] = useState<number>(15 * 60);

  const [isProcessingPayment, setIsProcessingPayment] =
    useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderWithItems | null>(
    null
  );

  useEffect(() => {
    if (!isCartLoading && !user) {
      const redirectUrl = isBuyNow
        ? `/checkout?${searchParams.toString()}`
        : "/checkout";
      router.push(`/auth/login?redirect=${encodeURIComponent(redirectUrl)}`);
    }
  }, [user, isCartLoading, router, isBuyNow, searchParams]);

  useEffect(() => {
    if (isBuyNow && buyNowProductId) {
      let isMounted = true;
      getProductById(buyNowProductId)
        .then((product) => {
          if (isMounted) setBuyNowProduct(product);
        })
        .catch((err) => {
          console.error("Gagal memuat produk Buy Now:", err);
        })
        .finally(() => {
          if (isMounted) setIsLoadingBuyNow(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [isBuyNow, buyNowProductId]);

  const simulatedVaNumber = useMemo(() => {
    const method = PAYMENT_METHODS.find((m) => m.id === selectedMethodId);
    if (method && method.category === "va") {
      const prefix = method.accountPrefix || "80000";
      return `${prefix}08123984572`;
    }
    return "";
  }, [selectedMethodId]);

  useEffect(() => {
    if (selectedCategory !== "qris") return;
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [selectedCategory]);

  const formattedTimer = useMemo(() => {
    const mins = Math.floor(countdownSeconds / 60);
    const secs = countdownSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }, [countdownSeconds]);

  const checkoutItems: CheckoutItem[] = useMemo(() => {
    if (isBuyNow) {
      if (!buyNowProduct || buyNowQty <= 0) return [];
      return [
        {
          id: `buynow-${buyNowProduct.id}`,
          productId: buyNowProduct.id,
          name: buyNowProduct.name,
          image: buyNowProduct.images?.[0] || "",
          price: buyNowProduct.price,
          quantity: buyNowQty,
          size: buyNowSize,
          color: buyNowColor,
        },
      ];
    }

    return cartItems
      .filter((item) => item.product)
      .map((item) => ({
        id: item.id,
        productId: item.product_id,
        name: item.product.name,
        image: item.product.images?.[0] || "",
        price: item.product.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
      }));
  }, [isBuyNow, buyNowProduct, buyNowQty, buyNowSize, buyNowColor, cartItems]);

  const totalAmount = useMemo(() => {
    return checkoutItems.reduce((acc, it) => acc + it.price * it.quantity, 0);
  }, [checkoutItems]);

  const selectedMethod = useMemo(() => {
    return (
      PAYMENT_METHODS.find((m) => m.id === selectedMethodId) ||
      PAYMENT_METHODS[0]
    );
  }, [selectedMethodId]);

  const handleCopyVa = () => {
    if (simulatedVaNumber) {
      navigator.clipboard.writeText(simulatedVaNumber);
      setIsCopiedVa(true);
      setTimeout(() => setIsCopiedVa(false), 2500);
    }
  };

  const handleCopyTotal = () => {
    navigator.clipboard.writeText(totalAmount.toString());
    setIsCopiedTotal(true);
    setTimeout(() => setIsCopiedTotal(false), 2500);
  };

  const handleProcessPayment = async () => {
    if (!user || checkoutItems.length === 0 || isProcessingPayment) return;

    setIsProcessingPayment(true);
    setPaymentError(null);

    try {
      const newOrder = await submitServerOrder({
        userId: user.id,
        paymentMethodId: selectedMethod.id,
        fromCart: !isBuyNow,
        items: isBuyNow
          ? checkoutItems.map((it) => ({
              productId: it.productId,
              size: it.size,
              color: it.color,
              quantity: it.quantity,
            }))
          : undefined,
      });

      if (!isBuyNow) {
        await refreshCart();
      }

      setCompletedOrder(newOrder);
    } catch (error) {
      console.error("Gagal memproses pembayaran:", error);
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Terjadi kendala saat memproses pesanan. Silakan coba kembali."
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Loading Skeleton
  if (isCartLoading || isLoadingBuyNow) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-shimmer">
        <div className="h-8 bg-[#E2E8F0] rounded-lg w-56 mb-3" />
        <div className="h-4 bg-[#F1F5F9] rounded-lg w-80 max-w-full mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-96 bg-white border border-[#E2E8F0] rounded-2xl" />
          <div className="lg:col-span-4 h-96 bg-white border border-[#E2E8F0] rounded-2xl" />
        </div>
      </div>
    );
  }

  // Guest Gate
  if (!user) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-20 text-center">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_14px_34px_-12px_rgba(11,37,69,0.08)] p-8 space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] mx-auto flex items-center justify-center">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#0B1324]">Wajib Masuk Akun</h1>
            <p className="text-sm text-[#475569]">
              Masuk ke akun terlebih dahulu untuk melanjutkan simulasi transaksi koleksi Jovique.
            </p>
          </div>
          <Link href="/auth/login?redirect=/checkout" className="block">
            <Button variant="primary" size="lg" fullWidth>
              Masuk ke Akun Sekarang
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Empty Items Gate
  if (checkoutItems.length === 0 && !completedOrder) {
    return (
      <div className="w-full max-w-lg mx-auto px-4 py-20 text-center">
        <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_14px_34px_-12px_rgba(11,37,69,0.08)] p-10 space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] mx-auto flex items-center justify-center">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
            </svg>
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-[#0B1324]">
              {isBuyNowOutOfStock
                ? "Stok Varian Tidak Tersedia"
                : "Tidak Ada Barang untuk Dicheckout"}
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              {isBuyNowOutOfStock
                ? "Ukuran atau warna produk yang Anda pilih sedang habis. Silakan pilih varian lain."
                : "Keranjang belanja Anda masih kosong atau tidak ada produk yang dipilih."}
            </p>
          </div>
          <Link href="/products" className="inline-block">
            <Button variant="primary" size="md">
              Eksplor Koleksi Jovique
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // ============================================================================
  // SUCCESS RECEIPT VIEW
  // ============================================================================
  if (completedOrder) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 animate-fade-up">
        <div className="rounded-2xl sm:rounded-3xl bg-white border border-[#E2E8F0] shadow-[0_20px_50px_-15px_rgba(11,37,69,0.12)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#065F46] to-[#059669] text-white p-6 sm:p-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 text-white mx-auto flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Pembayaran Berhasil Dikonfirmasi
            </h1>
            <p className="text-xs sm:text-sm text-emerald-50 max-w-md mx-auto">
              Terima kasih telah berbelanja di Jovique Official Store. Pesanan simulasi Anda telah tersimpan di riwayat akun.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Sandbox Notice */}
            <div className="p-4 sm:p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
              <svg className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
              </svg>
              <div className="space-y-1 text-xs sm:text-sm">
                <p className="font-bold text-amber-950">
                  Pemberitahuan Transaksi Simulasi (Sandbox)
                </p>
                <p className="leading-relaxed text-amber-900">
                  Pembayaran ini adalah <strong>simulasi demo</strong> dan <strong>tidak menggunakan uang asli</strong>. Saldo e-wallet maupun rekening bank Anda tidak terpotong.
                </p>
              </div>
            </div>

            {/* Transaction Details */}
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-5 space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between items-center pb-3 border-b border-[#E2E8F0] gap-4">
                <span className="text-[#64748B] shrink-0">ID Pesanan</span>
                <span
                  title={completedOrder.id}
                  className="font-mono font-bold text-[#0B1324] truncate text-right"
                >
                  {completedOrder.xendit_invoice_id || completedOrder.id}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Metode Pembayaran</span>
                <span className="font-semibold text-[#0B1324]">
                  {completedOrder.payment_method}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Status Transaksi</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>LUNAS (SIMULASI)</span>
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#64748B]">Waktu Pembayaran</span>
                <span className="text-[#0B1324] font-medium tabular-nums">
                  {completedOrder.paid_at || completedOrder.created_at
                    ? new Date(
                        (completedOrder.paid_at || completedOrder.created_at)!
                      ).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })
                    : "Baru saja"}
                </span>
              </div>
            </div>

            {/* Purchased Items */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                Barang yang Dibeli ({completedOrder.order_items.length} Item)
              </h2>
              <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0] p-4 bg-white">
                {completedOrder.order_items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="w-14 h-14 rounded-lg bg-[#F1F5F9] overflow-hidden shrink-0 border border-[#E2E8F0]">
                      {item.product_image ? (
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-[#64748B]">
                          Jovique
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#0B1324] truncate">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-[#64748B] tabular-nums">
                        {item.quantity} × {formatRupiah(item.price)}
                      </p>
                    </div>
                    <div className="text-right font-bold tabular-nums text-sm text-[#0B1324]">
                      {formatRupiah(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex justify-between items-center">
              <span className="text-sm font-bold text-[#0B2545]">
                Total Pembayaran
              </span>
              <span className="text-xl font-extrabold tabular-nums text-[#1474ED]">
                {formatRupiah(completedOrder.total_amount)}
              </span>
            </div>

            {sanitizeExternalUrl(completedOrder.xendit_invoice_url) && (
              <div className="text-center">
                <a
                  href={sanitizeExternalUrl(completedOrder.xendit_invoice_url)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#1474ED] hover:underline font-semibold inline-flex items-center gap-1"
                >
                  <span>Lihat Invoice Xendit Sandbox</span>
                  <span>↗</span>
                </a>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link href="/profile?tab=orders" className="flex-1">
                <Button variant="primary" size="lg" fullWidth>
                  Lihat Riwayat Pesanan
                </Button>
              </Link>
              <Link href="/products" className="flex-1">
                <Button variant="outline" size="lg" fullWidth>
                  Belanja Koleksi Lain
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // MAIN CHECKOUT WORKSPACE
  // ============================================================================
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#64748B] mb-5">
        <Link href="/" className="hover:text-[#0B2545] transition-colors">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/cart" className="hover:text-[#0B2545] transition-colors">
          Keranjang
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#0B1324] font-semibold">Simulasi Pembayaran</span>
      </nav>

      {/* Page Header (Zero pulsing dot) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-[#E2E8F0]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0B1324] tracking-[-0.02em]">
              Simulasi Pembayaran
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200">
              <svg className="w-3.5 h-3.5 text-amber-700 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
              </svg>
              <span>Mode Sandbox (Tanpa Uang Asli)</span>
            </span>
          </div>
          <p className="text-sm text-[#475569] mt-1.5">
            Pilih metode pembayaran untuk menyelesaikan pesanan simulasi tanpa memotong saldo asli.
          </p>
        </div>

        <Link
          href={isBuyNow ? "/products" : "/cart"}
          className="text-xs font-semibold text-[#1474ED] hover:underline shrink-0"
        >
          ← Kembali ke {isBuyNow ? "Katalog" : "Keranjang"}
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: PAYMENT SELECTION & INSTRUCTIONS */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B1324]">
                Pilih Metode Pembayaran
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Tersedia simulasi Virtual Account Bank, E-Wallet, dan QRIS Nasional.
              </p>
            </div>

            {/* Category Selector (Crisp SVG Icons, Zero Emojis) */}
            <div
              role="tablist"
              aria-label="Kategori metode pembayaran"
              className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F1F5F9] border border-[#E2E8F0]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "va"}
                onClick={() => {
                  setSelectedCategory("va");
                  setSelectedMethodId("va_bca");
                }}
                className={`min-h-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  selectedCategory === "va"
                    ? "bg-white text-[#0B2545] shadow-[0_1px_3px_rgba(11,19,36,0.08)]"
                    : "text-[#64748B] hover:text-[#0B1324]"
                }`}
              >
                <svg className="w-4 h-4 shrink-0 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z" />
                </svg>
                <span className="truncate">Bank / VA</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "ewallet"}
                onClick={() => {
                  setSelectedCategory("ewallet");
                  setSelectedMethodId("ewallet_gopay");
                }}
                className={`min-h-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  selectedCategory === "ewallet"
                    ? "bg-white text-[#0B2545] shadow-[0_1px_3px_rgba(11,19,36,0.08)]"
                    : "text-[#64748B] hover:text-[#0B1324]"
                }`}
              >
                <svg className="w-4 h-4 shrink-0 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0V9M3 12V9m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9m18 0V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v3" />
                </svg>
                <span className="truncate">E-Wallet</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === "qris"}
                onClick={() => {
                  setSelectedCategory("qris");
                  setSelectedMethodId("qris");
                }}
                className={`min-h-[44px] px-2 sm:px-3 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  selectedCategory === "qris"
                    ? "bg-white text-[#0B2545] shadow-[0_1px_3px_rgba(11,19,36,0.08)]"
                    : "text-[#64748B] hover:text-[#0B1324]"
                }`}
              >
                <svg className="w-4 h-4 shrink-0 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 13.5h1.5v1.5h-1.5v-1.5Zm4.5 0h1.5v1.5H18v-1.5Zm-4.5 4.5h1.5v1.5h-1.5V18Zm4.5 0h1.5v1.5H18V18Zm-2.25-2.25h1.5v1.5h-1.5v-1.5Z" />
                </svg>
                <span className="truncate">QRIS</span>
              </button>
            </div>

            {/* Method List (Accessible Buttons) */}
            <div className="space-y-2.5 pt-1" role="radiogroup" aria-label="Metode pembayaran">
              {PAYMENT_METHODS.filter((m) => m.category === selectedCategory).map(
                (method) => {
                  const isSelected = selectedMethodId === method.id;

                  return (
                    <button
                      key={method.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedMethodId(method.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-3 sm:gap-4 ${
                        isSelected
                          ? "border-[#1474ED] bg-[#EFF6FF]/65 ring-1 ring-[#1474ED]"
                          : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? "border-[#1474ED] bg-[#1474ED]"
                              : "border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </span>

                        <div
                          className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                          style={{ backgroundColor: method.colorHex }}
                        >
                          {method.category === "qris"
                            ? "QRIS"
                            : method.name.slice(0, 3).toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[#0B1324] truncate">
                              {method.name}
                            </p>
                            {method.badge && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#EFF6FF] text-[#1474ED] border border-[#BFDBFE]">
                                {method.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#475569] mt-0.5 line-clamp-1">
                            {method.shortDesc}
                          </p>
                        </div>
                      </div>

                      <span className="text-[11px] text-[#64748B] font-mono hidden sm:inline shrink-0">
                        Simulasi
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          {/* Dynamic Payment Instruction Card */}
          <div className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-7 space-y-5">
            {selectedCategory === "va" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Nomor Akun Virtual
                    </span>
                    <h3 className="text-base font-bold text-[#0B1324]">
                      {selectedMethod.name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#EFF6FF] text-[#1474ED]">
                    Verifikasi Otomatis
                  </span>
                </div>

                <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <span className="text-xs text-[#64748B] block">
                    Nomor Virtual Account Simulasi:
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-lg sm:text-2xl font-bold tracking-wider tabular-nums text-[#0B1324]">
                      {simulatedVaNumber || "8077708123456789"}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyVa}
                      className="h-9 px-3.5 rounded-lg text-xs font-semibold bg-white border border-[#CBD5E1] text-[#0B2545] hover:border-[#1474ED] hover:text-[#1474ED] transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                    >
                      {isCopiedVa ? (
                        <>
                          <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
                          </svg>
                          <span>Salin Nomor</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-[#475569]">
                  <p className="font-bold text-[#0B1324]">
                    Panduan Pembayaran Virtual Account:
                  </p>
                  <ol className="list-decimal list-inside space-y-1.5 leading-relaxed">
                    <li>Buka aplikasi Mobile Banking atau ATM bank pilihan Anda.</li>
                    <li>
                      Pilih menu <strong>Transfer</strong> lalu{" "}
                      <strong>Virtual Account</strong>.
                    </li>
                    <li>
                      Masukkan nomor Virtual Account di atas atas nama{" "}
                      <strong>JOVIQUE OFFICIAL</strong>.
                    </li>
                    <li>
                      Pastikan nominal sesuai{" "}
                      <strong className="tabular-nums">{formatRupiah(totalAmount)}</strong>{" "}
                      lalu tekan <strong>Bayar Sekarang</strong>.
                    </li>
                  </ol>
                </div>
              </div>
            )}

            {selectedCategory === "ewallet" && (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      Simulasi Pembayaran E-Wallet
                    </span>
                    <h3 className="text-base font-bold text-[#0B1324]">
                      {selectedMethod.name}
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700">
                    Instan
                  </span>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="ewallet-phone"
                    className="text-xs font-semibold text-[#0B1324] block"
                  >
                    Nomor Handphone Terdaftar di {selectedMethod.name} (Simulasi)
                  </label>
                  <div className="relative">
                    <input
                      id="ewallet-phone"
                      type="tel"
                      value={eWalletPhone}
                      onChange={(e) => setEWalletPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full h-12 px-4 pr-28 rounded-xl border border-[#CBD5E1] bg-white text-sm font-mono font-semibold text-[#0B1324] focus:outline-none focus:border-[#1474ED] focus:ring-3 focus:ring-[#1474ED]/12"
                    />
                    <span className="absolute right-3.5 inset-y-0 flex items-center gap-1 text-xs text-emerald-700 font-semibold pointer-events-none">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Terhubung
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B]">
                    Dalam mode simulasi ini, Anda tidak perlu membuka aplikasi ponsel. Cukup klik tombol pembayaran.
                  </p>
                </div>
              </div>
            )}

            {selectedCategory === "qris" && (
              <div className="space-y-5 text-center">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4 text-left">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      QR Code Indonesian Standard
                    </span>
                    <h3 className="text-base font-bold text-[#0B1324]">
                      QRIS Nasional (NMID: ID1020039485721)
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold tabular-nums bg-rose-50 text-rose-700 border border-rose-200">
                    Sisa Waktu: {formattedTimer}
                  </span>
                </div>

                <div className="inline-block p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="w-52 h-52 mx-auto bg-[#0B1324] rounded-xl p-3 flex flex-col items-center justify-between">
                    <div className="w-full bg-white rounded-md py-1 px-2 flex justify-between items-center text-[9px] font-extrabold text-rose-700">
                      <span>QRIS</span>
                      <span className="text-[8px] text-[#64748B] font-mono">GPN / ASPI</span>
                    </div>

                    <div className="w-36 h-36 bg-white rounded-lg p-2 grid grid-cols-6 gap-1 my-auto">
                      {Array.from({ length: 36 }).map((_, i) => {
                        const isCorner =
                          i === 0 ||
                          i === 5 ||
                          i === 30 ||
                          i === 35 ||
                          i === 1 ||
                          i === 6 ||
                          i === 29 ||
                          i === 34;
                        return (
                          <div
                            key={i}
                            className={`rounded-[2px] ${
                              isCorner || (i * 7) % 3 === 0
                                ? "bg-[#0B1324]"
                                : "bg-[#E2E8F0]"
                            }`}
                          />
                        );
                      })}
                    </div>

                    <div className="text-[9px] font-mono text-white/80 tracking-wider">
                      JOVIQUE OFFICIAL
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#475569] max-w-md mx-auto leading-relaxed">
                  Pindai kode QR menggunakan aplikasi mobile banking atau e-wallet, lalu tekan Bayar Sekarang untuk menyelesaikan simulasi.
                </p>
              </div>
            )}
          </div>

          {/* Risk-Free Simulation Banner */}
          <div className="p-4 sm:p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3">
            <svg className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
            </svg>
            <div className="text-xs space-y-1">
              <p className="font-bold text-amber-950">
                Simulasi Pembayaran Bebas Risiko
              </p>
              <p className="text-amber-900 leading-relaxed">
                Anda tidak mengeluarkan uang asli. Saat tombol <strong>Bayar Sekarang</strong> ditekan, sistem mencatat pesanan simulasi ke riwayat akun Anda.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: STICKY SUMMARY & PAY CTA */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E2E8F0] p-6 shadow-[0_4px_20px_-8px_rgba(11,37,69,0.06)] space-y-6 lg:sticky lg:top-24">
          <div className="border-b border-[#F1F5F9] pb-4">
            <h2 className="text-lg font-bold text-[#0B1324]">Ringkasan Belanja</h2>
            <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
              {checkoutItems.length} item siap diproses
            </p>
          </div>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {checkoutItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-xs">
                <div className="w-12 h-12 rounded-lg bg-[#F1F5F9] overflow-hidden shrink-0 border border-[#E2E8F0]">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[9px] text-[#64748B]">
                      Jovique
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#0B1324] truncate">{item.name}</p>
                  <p className="text-[#64748B] tabular-nums">
                    {item.size} · {item.color} · {item.quantity} pcs
                  </p>
                </div>
                <span className="font-bold tabular-nums text-[#0B1324] shrink-0">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2.5 text-sm text-[#475569] pt-3 border-t border-[#F1F5F9]">
            <div className="flex justify-between items-center">
              <span>Total Harga Produk</span>
              <span className="font-semibold tabular-nums text-[#0B1324]">
                {formatRupiah(totalAmount)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span>Ongkos Kirim</span>
              <span className="text-emerald-700 font-semibold">GRATIS</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Biaya Layanan</span>
              <span className="text-emerald-700 font-semibold tabular-nums">Rp0</span>
            </div>

            <div className="pt-3.5 border-t border-[#F1F5F9] flex justify-between items-start gap-2">
              <div className="min-w-0">
                <span className="text-sm font-bold text-[#0B1324] block">
                  Total Pembayaran
                </span>
                <span className="text-[11px] text-[#64748B] block truncate">
                  {selectedMethod.name}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xl font-extrabold tabular-nums text-[#1474ED] block">
                  {formatRupiah(totalAmount)}
                </span>
                <button
                  type="button"
                  onClick={handleCopyTotal}
                  className="text-[11px] font-semibold text-[#1474ED] hover:underline cursor-pointer"
                >
                  {isCopiedTotal ? "Nominal Tersalin" : "Salin Nominal"}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {paymentError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium"
              >
                {paymentError}
              </div>
            )}

            <Button
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isProcessingPayment}
              onClick={handleProcessPayment}
              rightIcon={
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
              }
            >
              {isProcessingPayment ? "Memverifikasi..." : "Bayar Sekarang (Simulasi)"}
            </Button>

            <p className="text-[11px] text-center text-[#64748B] flex items-center justify-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-[#1474ED] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
              <span>Simulasi sandbox aman tanpa biaya asli</span>
            </p>
          </div>

          <div className="pt-4 border-t border-[#F1F5F9] space-y-2 text-xs text-[#475569]">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>Koleksi 100% Asli Jovique Official</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-[#1474ED] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>Tersimpan otomatis di Riwayat Pesanan</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
