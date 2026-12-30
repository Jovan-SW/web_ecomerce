"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { getUserOrders } from "@/services/orders";
import { sanitizeExternalUrl } from "@/utils/security";
import { Button } from "@/components";
import type { User } from "@supabase/supabase-js";
import type { OrderWithItems } from "@/types/database";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

type ProfileTab = "overview" | "cart" | "wishlist" | "orders";

function getOrderStatusBadge(rawStatus?: string | null) {
  const normalized = (rawStatus || "").trim().toUpperCase();
  switch (normalized) {
    case "PAID":
    case "SETTLED":
      return {
        label: "Lunas (Simulasi)",
        badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
        icon: (
          <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ),
      };
    case "PENDING":
      return {
        label: "Menunggu Pembayaran",
        badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
        icon: (
          <svg className="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        ),
      };
    case "EXPIRED":
      return {
        label: "Kedaluwarsa",
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
        icon: (
          <svg className="w-3.5 h-3.5 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
          </svg>
        ),
      };
    case "CANCELLED":
      return {
        label: "Dibatalkan",
        badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
        icon: (
          <svg className="w-3.5 h-3.5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ),
      };
    default:
      return {
        label: normalized || "Diproses",
        badgeClass: "bg-[#EFF6FF] text-[#1474ED] border-[#BFDBFE]",
        icon: (
          <svg className="w-3.5 h-3.5 text-[#1474ED] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992" />
          </svg>
        ),
      };
  }
}

export default function ProfileClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab") as ProfileTab | null;

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<ProfileTab>(
    tabParam && ["overview", "cart", "wishlist", "orders"].includes(tabParam)
      ? tabParam
      : "overview"
  );
  const activeTab =
    tabParam && ["overview", "cart", "wishlist", "orders"].includes(tabParam)
      ? tabParam
      : selectedTab;

  const setActiveTab = (tab: ProfileTab) => {
    setSelectedTab(tab);
    router.replace(`/profile?tab=${tab}`, { scroll: false });
  };

  const { wishlistItems, removeFromWishlist } = useWishlist();
  const {
    cartItems,
    cartCount,
    subtotal: cartSubtotal,
    updateQuantity: updateCartQuantity,
    removeFromCart: removeCartItem,
  } = useCart();

  const [userOrders, setUserOrders] = useState<OrderWithItems[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const ordersRequestIdRef = useRef(0);
  const activeUserIdRef = useRef<string | null>(null);

  const fetchOrdersForUser = useCallback(async (userId: string) => {
    const reqId = ++ordersRequestIdRef.current;
    setLoadingOrders(true);
    setOrdersError(null);
    try {
      const orders = await getUserOrders(userId);
      if (
        reqId !== ordersRequestIdRef.current ||
        activeUserIdRef.current !== userId
      ) {
        return;
      }
      setUserOrders(orders);
    } catch (err) {
      console.error("Gagal memuat pesanan user:", err);
      if (
        reqId === ordersRequestIdRef.current &&
        activeUserIdRef.current === userId
      ) {
        setOrdersError(
          err instanceof Error
            ? err.message
            : "Gagal memuat riwayat pesanan. Silakan coba lagi."
        );
      }
    } finally {
      if (reqId === ordersRequestIdRef.current) {
        setLoadingOrders(false);
      }
    }
  }, []);

  useEffect(() => {
    const supabase = createClient();

    const syncUser = (currentUser: User | null) => {
      const prevUserId = activeUserIdRef.current;
      const nextUserId = currentUser?.id ?? null;
      activeUserIdRef.current = nextUserId;
      setUser(currentUser);
      setLoading(false);

      if (!nextUserId) {
        ordersRequestIdRef.current++;
        setUserOrders([]);
        setOrdersError(null);
        setLoadingOrders(false);
        return;
      }

      if (prevUserId && prevUserId !== nextUserId) {
        setUserOrders([]);
      }

      fetchOrdersForUser(nextUserId);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchOrdersForUser]);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  };

  const copyUserId = () => {
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Baru Bergabung";
    const d = new Date(dateString);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  };

  // Loading Skeleton (Zero ping dots)
  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 animate-shimmer">
        <div className="h-52 rounded-2xl bg-white border border-[#E2E8F0]" />
        <div className="h-11 w-80 max-w-full rounded-xl bg-[#E2E8F0]" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-64 rounded-2xl bg-white border border-[#E2E8F0]" />
          <div className="h-64 rounded-2xl bg-white border border-[#E2E8F0]" />
        </div>
      </div>
    );
  }

  // Unauthenticated Gate
  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md text-center p-8 bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_14px_34px_-12px_rgba(11,37,69,0.1)] space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] flex items-center justify-center mx-auto">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#0B1324] tracking-tight">
              Akses Dibatasi
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Masuk terlebih dahulu untuk melihat informasi akun, keranjang, wishlist, dan riwayat belanja Anda.
            </p>
          </div>
          <Link href="/auth/login?next=/profile" className="block">
            <Button variant="primary" size="lg" fullWidth>
              Masuk ke Akun
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const avatarUrl =
    user.user_metadata?.avatar_url || user.user_metadata?.picture || null;
  const fullName =
    user.user_metadata?.full_name || user.email?.split("@")[0] || "Member Jovique";
  const userInitial = fullName ? fullName[0].toUpperCase() : "U";
  const wishlistProducts = wishlistItems.map((item) => item.product).filter(Boolean);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* ========================================================
          1. TOP PROFILE SUMMARY CARD
         ======================================================== */}
      <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_2px_10px_-4px_rgba(11,37,69,0.06)] p-5 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            {/* Avatar with Crisp Verified Seal (Zero green bubble dot) */}
            <div className="relative w-fit shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl object-cover ring-2 ring-[#E2E8F0]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-18 h-18 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-br from-[#0B2545] to-[#1474ED] text-white flex items-center justify-center font-extrabold text-2xl sm:text-3xl uppercase">
                  {userInitial}
                </div>
              )}
              <span
                className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-lg bg-[#1474ED] border-2 border-white text-white flex items-center justify-center shadow-xs"
                title="Akun Terverifikasi"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </span>
            </div>

            {/* Identity Details */}
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-[#0B1324] tracking-[-0.02em] truncate">
                  {fullName}
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-[#EFF6FF] text-[#0B2545] border border-[#BFDBFE]">
                  <svg className="w-3 h-3 text-[#1474ED]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z" clipRule="evenodd" />
                  </svg>
                  Gold Member
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#475569] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="truncate">{user.email}</span>
                <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                <span className="text-xs text-[#64748B]">
                  Bergabung {formatDate(user.created_at)}
                </span>
              </p>

              <div className="pt-0.5 flex items-center gap-2 text-[11px] text-[#64748B]">
                <span>ID:</span>
                <code className="px-2 py-0.5 rounded-md bg-[#F1F5F9] font-mono text-[#334155] text-[10px]">
                  {user.id.slice(0, 18)}...
                </code>
                <button
                  type="button"
                  onClick={copyUserId}
                  className="font-semibold text-[#1474ED] hover:underline cursor-pointer"
                  title="Salin ID Lengkap"
                >
                  {copiedId ? "Tersalin" : "Salin"}
                </button>
              </div>
            </div>
          </div>

          <Button
            variant="destructive"
            size="sm"
            onClick={handleSignOut}
            className="self-start md:self-center h-10 px-4"
            leftIcon={
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            }
          >
            Keluar Akun
          </Button>
        </div>

        {/* Interactive Stats Strip */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-7 pt-6 border-t border-[#F1F5F9]">
          <button
            type="button"
            onClick={() => setActiveTab("cart")}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-white hover:border-[#1474ED] transition-colors cursor-pointer group"
          >
            <p className="text-[11px] sm:text-xs text-[#64748B] font-medium">Keranjang</p>
            <p className="text-base sm:text-lg font-bold tabular-nums text-[#0B1324] group-hover:text-[#1474ED] transition-colors mt-0.5">
              {cartCount} <span className="text-xs font-medium text-[#64748B]">Item</span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("wishlist")}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-white hover:border-[#1474ED] transition-colors cursor-pointer group"
          >
            <p className="text-[11px] sm:text-xs text-[#64748B] font-medium">Wishlist</p>
            <p className="text-base sm:text-lg font-bold tabular-nums text-[#0B1324] group-hover:text-[#1474ED] transition-colors mt-0.5">
              {wishlistProducts.length}{" "}
              <span className="text-xs font-medium text-[#64748B]">Koleksi</span>
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className="text-left p-3.5 sm:p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-white hover:border-[#1474ED] transition-colors cursor-pointer group"
          >
            <p className="text-[11px] sm:text-xs text-[#64748B] font-medium">Pesanan</p>
            <p className="text-base sm:text-lg font-bold tabular-nums text-[#0B1324] group-hover:text-[#1474ED] transition-colors mt-0.5">
              {userOrders.length}{" "}
              <span className="text-xs font-medium text-[#64748B]">Riwayat</span>
            </p>
          </button>
        </div>
      </div>

      {/* ========================================================
          2. TAB NAVIGATION
         ======================================================== */}
      <div
        role="tablist"
        aria-label="Navigasi bagian profil"
        className="flex items-center gap-1 sm:gap-2 border-b border-[#E2E8F0] mb-8 overflow-x-auto scrollbar-none"
      >
        {(
          [
            { key: "overview" as const, label: "Ringkasan Profil", count: null },
            { key: "cart" as const, label: "Keranjang", count: cartCount },
            { key: "wishlist" as const, label: "Wishlist", count: wishlistProducts.length },
            { key: "orders" as const, label: "Riwayat Pesanan", count: userOrders.length },
          ]
        ).map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.key)}
              className={`min-h-[44px] pb-3 px-3.5 sm:px-4 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
                isSelected
                  ? "border-[#1474ED] text-[#0B2545]"
                  : "border-transparent text-[#64748B] hover:text-[#0B1324]"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                    isSelected
                      ? "bg-[#0B2545] text-white"
                      : "bg-[#E2E8F0] text-[#475569]"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================
          3. TAB PANELS
         ======================================================== */}

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
              <h2 className="text-base font-bold text-[#0B1324] border-b border-[#F1F5F9] pb-4">
                Informasi Akun Pengguna
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-xs text-[#64748B] font-medium">Nama Lengkap</p>
                  <p className="font-semibold text-[#0B1324] mt-1">{fullName}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-xs text-[#64748B] font-medium">Alamat Email</p>
                  <p className="font-semibold text-[#0B1324] mt-1 break-all">{user.email}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-xs text-[#64748B] font-medium">Status Verifikasi</p>
                  <p className="font-semibold text-emerald-700 mt-1 flex items-center gap-1.5">
                    <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Terverifikasi</span>
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-xs text-[#64748B] font-medium">ID Pengguna (UUID)</p>
                  <p
                    className="font-semibold text-[#0B1324] font-mono text-xs mt-1.5 truncate"
                    title={user.id}
                  >
                    {user.id}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
              <h3 className="text-sm font-bold text-[#0B1324]">Keamanan Akun</h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9]">
                  <div>
                    <p className="font-semibold text-[#0B1324]">Kata Sandi</p>
                    <p className="text-[#64748B] mt-0.5">Enkripsi standar aktif</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1474ED] font-semibold">
                    Aman
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9]">
                  <div>
                    <p className="font-semibold text-[#0B1324]">Google Auth</p>
                    <p className="text-[#64748B] mt-0.5">
                      {avatarUrl ? "Terhubung" : "Dukungan aktif"}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold">
                    Aktif
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#071324] to-[#0B2545] p-6 text-white space-y-3 border border-[#1E3A5F]">
              <h3 className="text-base font-bold">Butuh Bantuan Pesanan?</h3>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                Temukan jawaban terkait pesanan, pengiriman bebas ongkir, dan garansi tukar ukuran 7 hari di pusat bantuan kami.
              </p>
              <div className="pt-1 flex flex-wrap gap-2">
                <Link href="/products">
                  <Button variant="primary" size="sm">
                    Eksplorasi Koleksi
                  </Button>
                </Link>
                <Link href="/#faq">
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:border-white/30 hover:text-white"
                  >
                    Buka FAQ
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CART */}
      {activeTab === "cart" && (
        <div className="animate-fade-in space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0B1324]">
              Keranjang Belanja ({cartCount} Barang)
            </h2>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <Link href="/cart" className="text-[#1474ED] hover:underline">
                Halaman Keranjang Lengkap →
              </Link>
              <Link href="/products" className="text-[#475569] hover:text-[#0B1324]">
                Lanjut Belanja
              </Link>
            </div>
          </div>

          {cartItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-10 sm:p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] mx-auto flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#0B1324]">
                  Keranjang Belanja Kosong
                </h3>
                <p className="text-sm text-[#475569] max-w-md mx-auto">
                  Belum ada produk Jovique yang ditambahkan ke keranjang belanja Anda.
                </p>
              </div>
              <Link href="/products" className="inline-block pt-1">
                <Button variant="primary" size="md">
                  Eksplor Koleksi Jovique
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-8 space-y-4">
                {cartItems.map((item) => {
                  const product = item.product;
                  if (!product) return null;
                  const itemTotal = product.price * item.quantity;
                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center gap-4 hover:border-[#CBD5E1] transition-colors"
                    >
                      <Link
                        href={`/products/${product.slug}`}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#F1F5F9] overflow-hidden shrink-0 border border-[#E2E8F0]"
                      >
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[#64748B]">
                            No Image
                          </div>
                        )}
                      </Link>

                      <div className="flex-1 min-w-0 space-y-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                          {product.category?.name || "Koleksi Jovique"}
                        </span>
                        <Link
                          href={`/products/${product.slug}`}
                          className="block text-sm sm:text-base font-bold text-[#0B1324] hover:text-[#1474ED] transition-colors truncate"
                        >
                          {product.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#334155]">
                            Ukuran: {item.size}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#334155]">
                            Warna: {item.color}
                          </span>
                        </div>
                        <p className="text-sm font-bold tabular-nums text-[#0B1324] pt-0.5">
                          {formatRupiah(itemTotal)}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9]">
                        <div className="inline-flex items-center border border-[#CBD5E1] rounded-xl overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            aria-label="Kurangi kuantitas"
                            className="w-9 h-9 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] font-bold cursor-pointer"
                          >
                            −
                          </button>
                          <span className="w-9 text-center text-xs font-bold tabular-nums text-[#0B1324]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            aria-label="Tambah kuantitas"
                            className="w-9 h-9 flex items-center justify-center text-[#334155] hover:bg-[#F1F5F9] font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeCartItem(item.id)}
                          className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-4 rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-5 lg:sticky lg:top-24">
                <h3 className="text-base font-bold text-[#0B1324] border-b border-[#F1F5F9] pb-3">
                  Ringkasan Pesanan
                </h3>

                <div className="space-y-2.5 text-sm text-[#475569]">
                  <div className="flex justify-between">
                    <span>Total Harga ({cartCount} barang)</span>
                    <span className="font-semibold tabular-nums text-[#0B1324]">
                      {formatRupiah(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ongkos Kirim</span>
                    <span className="text-emerald-700 font-semibold">GRATIS</span>
                  </div>
                  <div className="pt-3 border-t border-[#F1F5F9] flex justify-between text-base font-bold text-[#0B1324]">
                    <span>Total</span>
                    <span className="text-[#1474ED] tabular-nums">
                      {formatRupiah(cartSubtotal)}
                    </span>
                  </div>
                </div>

                <Link href="/checkout" className="block w-full">
                  <Button variant="primary" size="lg" fullWidth>
                    Lanjut ke Checkout
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WISHLIST */}
      {activeTab === "wishlist" && (
        <div className="animate-fade-in space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#0B1324]">
              Koleksi Favorit ({wishlistProducts.length})
            </h2>
            <Link href="/wishlist" className="text-xs font-semibold text-[#1474ED] hover:underline">
              Halaman Wishlist Lengkap →
            </Link>
          </div>

          {wishlistProducts.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-10 sm:p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 mx-auto flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#0B1324]">
                  Belum Ada Koleksi di Wishlist
                </h3>
                <p className="text-sm text-[#475569] max-w-md mx-auto">
                  Simpan produk Jovique yang Anda sukai dengan menekan ikon hati pada kartu produk.
                </p>
              </div>
              <Link href="/products" className="inline-block pt-1">
                <Button variant="primary" size="md">
                  Eksplor Koleksi Jovique
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {wishlistProducts.map((product) => (
                <div
                  key={product.id}
                  className="group rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:border-[#CBD5E1] hover:shadow-[0_12px_26px_-10px_rgba(11,37,69,0.12)] transition-[border-color,box-shadow] flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[3/4] bg-[#F1F5F9] overflow-hidden">
                      {product.images?.[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#64748B]">
                          No Image
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(product.id)}
                        aria-label={`Hapus ${product.name} dari wishlist`}
                        title="Hapus dari Wishlist"
                        className="absolute top-2.5 right-2.5 w-9 h-9 rounded-xl bg-white/92 backdrop-blur-xs border border-[#E2E8F0] text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                        </svg>
                      </button>
                    </div>

                    <div className="p-3.5 sm:p-4 space-y-1">
                      <p className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold truncate">
                        {product.category?.name || "Jovique Official"}
                      </p>
                      <Link
                        href={`/products/${product.slug}`}
                        className="font-semibold text-sm text-[#0B1324] hover:text-[#1474ED] transition-colors line-clamp-1 block"
                      >
                        {product.name}
                      </Link>
                      <p className="text-sm font-bold tabular-nums text-[#0B1324] pt-0.5">
                        {formatRupiah(product.price)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 sm:p-4 pt-0">
                    <Link href={`/products/${product.slug}`} className="block w-full">
                      <Button variant="secondary" size="sm" fullWidth>
                        Lihat Detail
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ORDERS */}
      {activeTab === "orders" && (
        <div className="animate-fade-in space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-[#0B1324]">
                  Riwayat Pesanan ({userOrders.length})
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200">
                  Mode Simulasi Sandbox
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                Seluruh pesanan tersimpan di riwayat transaksi akun Jovique Anda.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => user && fetchOrdersForUser(user.id)}
                disabled={loadingOrders}
                className="inline-flex items-center gap-1.5 text-[#475569] hover:text-[#1474ED] transition-colors cursor-pointer disabled:opacity-50"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                <span>Muat Ulang</span>
              </button>
              <Link href="/products" className="text-[#1474ED] hover:underline">
                Belanja Lagi →
              </Link>
            </div>
          </div>

          {loadingOrders && (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <div key={i} className="h-44 rounded-2xl bg-white border border-[#E2E8F0] animate-shimmer" />
              ))}
            </div>
          )}

          {!loadingOrders && ordersError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-8 text-center space-y-4">
              <p className="text-sm font-semibold text-rose-800">{ordersError}</p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => user && fetchOrdersForUser(user.id)}
              >
                Coba Muat Ulang
              </Button>
            </div>
          )}

          {!loadingOrders && !ordersError && userOrders.length === 0 && (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-10 sm:p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] mx-auto flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" />
                </svg>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#0B1324]">
                  Belum Ada Riwayat Pesanan
                </h3>
                <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                  Anda belum melakukan transaksi pembelian. Coba simulasi checkout instan tanpa uang asli pada koleksi pilihan Anda.
                </p>
              </div>
              <Link href="/products" className="inline-block pt-1">
                <Button variant="primary" size="md">
                  Mulai Belanja Sekarang
                </Button>
              </Link>
            </div>
          )}

          {!loadingOrders && !ordersError && userOrders.length > 0 && (
            <div className="space-y-5">
              {userOrders.map((order) => {
                const rawOrderDate = order.paid_at || order.created_at;
                const orderDate = rawOrderDate
                  ? new Date(rawOrderDate).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Baru saja";

                const statusBadge = getOrderStatusBadge(order.status);
                const displayOrderCode = order.xendit_invoice_id || order.id;
                const items = order.order_items || [];

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-6 space-y-5 hover:border-[#CBD5E1] transition-colors"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3.5 text-xs">
                      <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
                        <span
                          title={order.id}
                          className="font-mono font-bold text-[#0B1324] bg-[#F1F5F9] px-2.5 py-1 rounded-lg max-w-[210px] truncate"
                        >
                          {displayOrderCode}
                        </span>
                        <span className="text-[#64748B]">{orderDate}</span>
                        <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                        <span className="font-medium text-[#334155]">
                          {order.payment_method || "Simulasi"}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${statusBadge.badgeClass}`}
                      >
                        {statusBadge.icon}
                        <span>{statusBadge.label}</span>
                      </span>
                    </div>

                    {/* Items */}
                    <div className="divide-y divide-[#F1F5F9]">
                      {items.map((item, itmIdx) => (
                        <div
                          key={item.id || itmIdx}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-16 h-16 rounded-xl bg-[#F1F5F9] overflow-hidden shrink-0 border border-[#E2E8F0]">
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

                            <div className="space-y-0.5 min-w-0">
                              <p className="font-bold text-sm text-[#0B1324] truncate">
                                {item.product_name}
                              </p>
                              <p className="text-xs text-[#64748B] tabular-nums">
                                {item.quantity} Barang × {formatRupiah(item.price)}
                              </p>
                              <p className="text-[11px] text-emerald-700 font-medium">
                                Bebas Ongkir
                              </p>
                            </div>
                          </div>

                          <div className="sm:text-right w-full sm:w-auto flex sm:block items-center justify-between">
                            <p className="text-xs text-[#64748B]">Subtotal</p>
                            <p className="text-sm font-bold tabular-nums text-[#0B1324]">
                              {formatRupiah(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="pt-3.5 border-t border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xs text-[#64748B]">Total Pembayaran:</span>
                        <span className="text-base font-extrabold tabular-nums text-[#1474ED]">
                          {formatRupiah(order.total_amount)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {sanitizeExternalUrl(order.xendit_invoice_url) && (
                          <a
                            href={sanitizeExternalUrl(order.xendit_invoice_url)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[#1474ED] hover:underline font-semibold"
                          >
                            Invoice Sandbox ↗
                          </a>
                        )}
                        <Link href="/products">
                          <Button variant="secondary" size="sm">
                            Beli Lagi
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
