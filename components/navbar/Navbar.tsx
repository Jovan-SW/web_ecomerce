"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { SearchBar, Button } from "@/components";
import { createClient } from "@/utils/supabase/client";
import type { User, AuthChangeEvent, Session } from "@supabase/supabase-js";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

export interface NavbarProps {
  wishlistCount?: number;
  cartCount?: number;
  className?: string;
  onSearchSubmit?: (query: string) => void;
}

const PRODUCT_CATEGORIES = [
  { name: "Semua Koleksi", href: "/products", tag: "Katalog" },
  { name: "T-Shirts & Polos", href: "/products?category=t-shirts-polos", tag: "Populer" },
  { name: "Shirts & Flannels", href: "/products?category=shirts-flannels", tag: null },
  { name: "Jackets & Outerwear", href: "/products?category=jackets-outerwear", tag: "Pilihan" },
  { name: "Pants & Denim", href: "/products?category=pants-denim", tag: null },
  { name: "Footwear & Sandals", href: "/products?category=footwear-sandals", tag: "Baru" },
  { name: "Headwear & Accessories", href: "/products?category=accessories-headwear", tag: null },
];

export default function Navbar({
  wishlistCount: propWishlistCount,
  cartCount: propCartCount,
  className = "",
  onSearchSubmit,
}: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { wishlistCount: contextWishlistCount } = useWishlist();
  const wishlistCount =
    propWishlistCount !== undefined ? propWishlistCount : contextWishlistCount;

  const { cartCount: contextCartCount } = useCart();
  const cartCount =
    propCartCount !== undefined ? propCartCount : contextCartCount;

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productDropdownOpen, setProductDropdownOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }: { data: { user: User | null } }) => {
      setUser(data?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event: AuthChangeEvent, session: Session | null) => {
        setUser(session?.user ?? null);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUser(null);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const handleSearchSubmit = (query: string) => {
    if (onSearchSubmit) {
      onSearchSubmit(query);
    } else if (query && query.trim()) {
      router.push(`/products?q=${encodeURIComponent(query.trim())}&category=all`);
      setMobileSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProductDropdownOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const isProductsActive = pathname?.startsWith("/products");

  return (
    <>
      {/* ========================================================
          1. TOP ANNOUNCEMENT STRIP (Clean Editorial, Zero Pulsing Dots)
         ======================================================== */}
      <div className="bg-[#0B2545] text-white/95 text-[11px] font-medium tracking-[0.06em] py-2 px-4 border-b border-white/10 select-none">
        <div className="max-w-[1600px] mx-auto flex items-center justify-center gap-4 sm:gap-6">
          <span className="inline-flex items-center gap-1.5">
            <svg
              className="w-3.5 h-3.5 text-[#60A5FA] shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12"
              />
            </svg>
            <span>Bebas Ongkir Seluruh Indonesia</span>
          </span>

          <span className="hidden sm:inline-block h-3 w-px bg-white/20" aria-hidden="true" />

          <span className="hidden sm:inline-flex items-center gap-1.5 text-white/85">
            <svg
              className="w-3.5 h-3.5 text-[#60A5FA] shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
              />
            </svg>
            <span>100% Orisinal Jovique Official</span>
          </span>

          <span className="hidden md:inline-block h-3 w-px bg-white/20" aria-hidden="true" />

          <span className="hidden md:inline text-white/75">
            Garansi Tukar Ukuran 7 Hari
          </span>
        </div>
      </div>

      {/* ========================================================
          2. MAIN STICKY NAVBAR CONTAINER
         ======================================================== */}
      <header
        className={`sticky top-0 z-40 w-full transition-[background-color,box-shadow,border-color] duration-200 ease-out ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-[0_6px_24px_-8px_rgba(11,37,69,0.1)] border-b border-[#E2E8F0]"
            : "bg-white/90 backdrop-blur-sm border-b border-[#E2E8F0]"
        } ${className}`}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[74px] flex items-center justify-between gap-3 sm:gap-6">
          {/* LEFT: HAMBURGER + BRAND + DESKTOP NAV */}
          <div className="flex items-center gap-3 lg:gap-8 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka navigasi menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-11 h-11 -ml-2 flex items-center justify-center text-[#0B1324] hover:text-[#1474ED] hover:bg-[#F1F5F9] rounded-xl transition-colors duration-200 cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                stroke="currentColor"
                className="w-6 h-6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </button>

            {/* Brand Wordmark */}
            <Link
              href="/"
              className="group flex flex-col items-start select-none shrink-0"
            >
              <span className="font-extrabold text-xl sm:text-2xl tracking-[0.22em] uppercase text-[#0B2545] group-hover:text-[#1474ED] transition-colors duration-200 leading-none">
                JOVIQUE
              </span>
              <span className="text-[8.5px] uppercase tracking-[0.34em] text-[#1474ED] mt-1 font-bold leading-none">
                Official Store
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Navigasi utama"
              className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#334155]"
            >
              <div
                ref={dropdownRef}
                className="relative"
                onMouseEnter={() => setProductDropdownOpen(true)}
                onMouseLeave={() => setProductDropdownOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setProductDropdownOpen((prev) => !prev)}
                  className={`group relative flex items-center gap-1.5 py-2 transition-colors duration-200 cursor-pointer ${
                    isProductsActive || productDropdownOpen
                      ? "text-[#0B2545] font-semibold"
                      : "text-[#334155] hover:text-[#0B2545]"
                  }`}
                  aria-expanded={productDropdownOpen}
                  aria-haspopup="true"
                >
                  <span>Koleksi</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className={`w-4 h-4 transition-transform duration-200 ${
                      productDropdownOpen
                        ? "rotate-180 text-[#1474ED]"
                        : "text-[#64748B] group-hover:text-[#1474ED]"
                    }`}
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span
                    className={`absolute bottom-0 left-0 h-[2px] bg-[#1474ED] transition-all duration-200 ease-out ${
                      isProductsActive || productDropdownOpen
                        ? "w-full"
                        : "w-0 group-hover:w-full"
                    }`}
                  />
                </button>

                {/* Dropdown Panel */}
                {productDropdownOpen && (
                  <div className="absolute top-full left-0 w-72 pt-2.5 z-50 animate-scale-in">
                    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-[0_20px_44px_-12px_rgba(11,37,69,0.16)] p-2">
                      <div className="px-3 py-2 text-[10px] uppercase font-bold tracking-[0.14em] text-[#64748B] border-b border-[#F1F5F9] mb-1 flex items-center justify-between">
                        <span>Kategori Koleksi</span>
                        <span className="text-[#1474ED] font-semibold">7 Kategori</span>
                      </div>
                      <div className="space-y-0.5">
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <Link
                            key={cat.href}
                            href={cat.href}
                            onClick={() => setProductDropdownOpen(false)}
                            className="group/item flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] text-[#0B1324] hover:bg-[#F8FAFC] hover:text-[#1474ED] transition-colors duration-150"
                          >
                            <span className="font-medium">{cat.name}</span>
                            {cat.tag ? (
                              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1474ED] group-hover/item:bg-[#1474ED] group-hover/item:text-white transition-colors duration-150 font-semibold">
                                {cat.tag}
                              </span>
                            ) : (
                              <svg
                                className="w-3.5 h-3.5 text-[#CBD5E1] group-hover/item:text-[#1474ED] group-hover/item:translate-x-0.5 transition-all duration-150"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" d="m9 5 7 7-7 7" />
                              </svg>
                            )}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/products?sort=newest"
                className="relative py-2 text-[#334155] hover:text-[#0B2545] transition-colors duration-200 group"
              >
                <span>Terbaru</span>
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#1474ED] group-hover:w-full transition-all duration-200 ease-out" />
              </Link>

              <Link
                href="/products?sort=rating"
                className="relative py-2 text-[#334155] hover:text-[#0B2545] transition-colors duration-200 group"
              >
                <span>Terpopuler</span>
                <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-[#1474ED] group-hover:w-full transition-all duration-200 ease-out" />
              </Link>
            </nav>
          </div>

          {/* CENTER: DESKTOP SEARCHBAR */}
          <div className="hidden lg:block flex-1 max-w-md xl:max-w-lg mx-4">
            <SearchBar
              size="sm"
              showTrending={false}
              placeholder="Cari kemeja, jaket, celana, atau koleksi Jovique..."
              onSearch={handleSearchSubmit}
              className="w-full"
            />
          </div>

          {/* RIGHT: MOBILE SEARCH, ACCOUNT, WISHLIST, CART */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Mobile/Tablet Search Toggle */}
            <button
              type="button"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              aria-label={mobileSearchOpen ? "Tutup pencarian" : "Buka pencarian"}
              aria-expanded={mobileSearchOpen}
              className={`lg:hidden w-11 h-11 flex items-center justify-center rounded-xl transition-colors duration-200 cursor-pointer ${
                mobileSearchOpen
                  ? "bg-[#EFF6FF] text-[#1474ED]"
                  : "text-[#0B1324] hover:bg-[#F1F5F9] hover:text-[#1474ED]"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.85"
                stroke="currentColor"
                className="w-5 h-5"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>

            {/* User Profile / Login (Desktop & Tablet) */}
            <div className="hidden sm:flex items-center">
              {user ? (
                <div className="relative" ref={userDropdownRef}>
                  <div className="flex items-center rounded-xl border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] transition-colors p-1 group">
                    <Link
                      href="/profile"
                      className="flex items-center gap-2.5 pl-1 pr-2 py-0.5"
                      title="Buka Halaman Profil"
                    >
                      {user.user_metadata?.avatar_url || user.user_metadata?.picture ? (
                        <img
                          src={user.user_metadata.avatar_url || user.user_metadata.picture}
                          alt="Foto Profil"
                          className="w-8 h-8 rounded-lg object-cover ring-1 ring-[#E2E8F0]"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0B2545] to-[#1474ED] text-white flex items-center justify-center font-bold text-xs uppercase">
                          {user.user_metadata?.full_name
                            ? user.user_metadata.full_name[0]
                            : user.email
                            ? user.email[0]
                            : "U"}
                        </div>
                      )}
                      <div className="flex flex-col leading-tight">
                        <span className="text-xs font-semibold text-[#0B1324] group-hover:text-[#1474ED] transition-colors max-w-[105px] truncate">
                          {user.user_metadata?.full_name?.split(" ")[0] ||
                            user.email?.split("@")[0] ||
                            "Akun Saya"}
                        </span>
                        <span className="text-[10px] text-[#64748B]">Profil</span>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                      aria-label="Menu akun"
                      aria-expanded={userDropdownOpen}
                      className="w-7 h-8 flex items-center justify-center text-[#64748B] hover:text-[#0B2545] rounded-lg hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                    >
                      <svg
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          userDropdownOpen ? "rotate-180 text-[#1474ED]" : ""
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#E2E8F0] shadow-[0_20px_44px_-12px_rgba(11,37,69,0.16)] p-2 z-50 animate-scale-in">
                      <div className="px-3 py-2.5 border-b border-[#F1F5F9]">
                        <p className="text-xs font-bold text-[#0B1324] truncate">
                          {user.user_metadata?.full_name || "Member Jovique"}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                          {user.email}
                        </p>
                      </div>

                      <div className="py-1.5 space-y-0.5">
                        <Link
                          href="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#0B1324] hover:text-[#1474ED] hover:bg-[#F8FAFC] rounded-xl transition-colors font-medium"
                        >
                          <svg className="w-4 h-4 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          <span>Halaman Profil</span>
                        </Link>
                        <Link
                          href="/cart"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center justify-between px-3 py-2 text-xs text-[#0B1324] hover:text-[#1474ED] hover:bg-[#F8FAFC] rounded-xl transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg className="w-4 h-4 text-[#64748B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            <span>Keranjang Belanja</span>
                          </span>
                          {cartCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums bg-[#EFF6FF] text-[#1474ED]">
                              {cartCount}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/wishlist"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center justify-between px-3 py-2 text-xs text-[#0B1324] hover:text-[#1474ED] hover:bg-[#F8FAFC] rounded-xl transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <svg className="w-4 h-4 text-[#64748B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                            <span>Wishlist Saya</span>
                          </span>
                          {wishlistCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums bg-[#EFF6FF] text-[#1474ED]">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/profile?tab=orders"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#0B1324] hover:text-[#1474ED] hover:bg-[#F8FAFC] rounded-xl transition-colors"
                        >
                          <svg className="w-4 h-4 text-[#64748B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          <span>Riwayat Pesanan</span>
                        </Link>
                      </div>

                      <div className="pt-1.5 border-t border-[#F1F5F9]">
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors text-left cursor-pointer"
                        >
                          <svg className="w-4 h-4 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          <span>Keluar Akun</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/auth/login">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth="1.8"
                        stroke="currentColor"
                        className="w-4 h-4"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                        />
                      </svg>
                    }
                    className="h-10 px-4 text-xs"
                  >
                    Masuk
                  </Button>
                </Link>
              )}
            </div>

            {/* Wishlist Icon Link (44x44px touch target) */}
            <Link
              href="/wishlist"
              aria-label={`Lihat wishlist (${wishlistCount} produk)`}
              className={`group relative w-11 h-11 flex items-center justify-center rounded-xl border transition-colors duration-200 ${
                pathname === "/wishlist"
                  ? "bg-[#EFF6FF] text-[#1474ED] border-[#BFDBFE]"
                  : "text-[#0B1324] border-transparent hover:text-[#1474ED] hover:bg-[#F8FAFC] hover:border-[#E2E8F0]"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                stroke="currentColor"
                className="w-5 h-5 transition-transform duration-200 group-hover:scale-105"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                />
              </svg>
              {wishlistCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-md bg-[#1474ED] text-white text-[10px] font-bold tabular-nums flex items-center justify-center ring-2 ring-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Icon Link (44x44px touch target) */}
            <Link
              href="/cart"
              aria-label={`Buka keranjang belanja (${cartCount} produk)`}
              className={`group relative w-11 h-11 flex items-center justify-center rounded-xl border transition-colors duration-200 ${
                pathname === "/cart"
                  ? "bg-[#EFF6FF] text-[#1474ED] border-[#BFDBFE]"
                  : "text-[#0B1324] border-transparent hover:text-[#1474ED] hover:bg-[#F8FAFC] hover:border-[#E2E8F0]"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
                stroke="currentColor"
                className="w-5 h-5 transition-transform duration-200 group-hover:scale-105"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007ZM8.625 10.5a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm7.5 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                />
              </svg>
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-md bg-[#0B2545] text-white text-[10px] font-bold tabular-nums flex items-center justify-center ring-2 ring-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* MOBILE & TABLET COLLAPSIBLE SEARCHBAR */}
        {mobileSearchOpen && (
          <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-3.5 animate-sheet-down shadow-[0_10px_24px_-10px_rgba(11,37,69,0.12)]">
            <SearchBar
              size="md"
              showTrending={false}
              placeholder="Cari koleksi busana & aksesori Jovique..."
              onSearch={handleSearchSubmit}
              autoFocus
            />
          </div>
        )}
      </header>

      {/* ========================================================
          3. RESPONSIVE MOBILE & TABLET SLIDE-OVER DRAWER
         ======================================================== */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi Jovique"
        >
          {/* Backdrop */}
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#071324]/45 backdrop-blur-xs animate-fade-in"
          />

          {/* Slide-over Panel */}
          <div className="fixed inset-y-0 left-0 w-[86%] max-w-sm bg-white border-r border-[#E2E8F0] shadow-2xl flex flex-col justify-between animate-drawer-in">
            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex flex-col select-none"
                >
                  <span className="font-extrabold text-xl tracking-[0.22em] uppercase text-[#0B2545] leading-none">
                    JOVIQUE
                  </span>
                  <span className="text-[8px] uppercase tracking-[0.32em] text-[#1474ED] mt-1 font-bold leading-none">
                    Official Store
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0B1324] transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Drawer Search */}
              <SearchBar
                size="sm"
                showTrending={false}
                placeholder="Cari koleksi Jovique..."
                onSearch={handleSearchSubmit}
              />

              {/* Quick Shortcuts: Wishlist & Cart */}
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1474ED] transition-colors"
                >
                  <span className="text-xs font-semibold text-[#0B1324]">Wishlist</span>
                  <span className="text-xs font-bold tabular-nums text-[#1474ED]">{wishlistCount}</span>
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1474ED] transition-colors"
                >
                  <span className="text-xs font-semibold text-[#0B1324]">Keranjang</span>
                  <span className="text-xs font-bold tabular-nums text-[#0B2545]">{cartCount}</span>
                </Link>
              </div>

              {/* Category List */}
              <div className="space-y-2 pt-1">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#64748B] font-bold px-1">
                  Kategori Koleksi
                </p>

                <div className="space-y-1">
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <Link
                      key={`mob-${cat.href}`}
                      href={cat.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between min-h-[44px] px-3 rounded-xl text-sm text-[#334155] hover:bg-[#EFF6FF] hover:text-[#1474ED] transition-colors"
                    >
                      <span className="font-medium">{cat.name}</span>
                      {cat.tag && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#1474ED] font-semibold">
                          {cat.tag}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Footer (Account & Actions) */}
            <div className="p-5 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {user ? (
                <div className="space-y-2.5">
                  <Link
                    href="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#1474ED] transition-colors group"
                  >
                    {user.user_metadata?.avatar_url || user.user_metadata?.picture ? (
                      <img
                        src={user.user_metadata.avatar_url || user.user_metadata.picture}
                        alt="Foto Profil"
                        className="w-10 h-10 rounded-lg object-cover ring-1 ring-[#E2E8F0]"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#0B2545] to-[#1474ED] text-white flex items-center justify-center font-bold text-sm uppercase">
                        {user.user_metadata?.full_name
                          ? user.user_metadata.full_name[0]
                          : user.email
                          ? user.email[0]
                          : "U"}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#0B1324] group-hover:text-[#1474ED] transition-colors truncate">
                        {user.user_metadata?.full_name || "Member Jovique"}
                      </p>
                      <p className="text-xs text-[#1474ED] font-medium">
                        Buka Halaman Profil
                      </p>
                    </div>
                  </Link>

                  <Button
                    variant="destructive"
                    size="md"
                    fullWidth
                    onClick={handleSignOut}
                    leftIcon={
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    }
                  >
                    Keluar dari Akun
                  </Button>
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full"
                >
                  <Button variant="primary" size="md" fullWidth>
                    Masuk / Daftar Akun
                  </Button>
                </Link>
              )}

              <div className="flex items-center justify-between pt-1 text-[11px] text-[#64748B]">
                <Link
                  href="/#faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:text-[#0B2545] transition-colors"
                >
                  Bantuan & FAQ
                </Link>
                <span className="font-mono font-medium">IDR (Rp)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
