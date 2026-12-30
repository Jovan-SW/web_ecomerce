"use client";

import React, { useState } from "react";
import Link from "next/link";

export interface FooterProps {
  className?: string;
  brandName?: string;
  tagline?: string;
}

interface NavSection {
  title: string;
  links: { label: string; href: string; badge?: string }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Koleksi & Belanja",
    links: [
      { label: "Semua Koleksi", href: "/products", badge: "Katalog" },
      { label: "Koleksi Terbaru", href: "/products?sort=newest", badge: "Baru" },
      { label: "Produk Terpopuler", href: "/products?sort=rating" },
      { label: "Harga Termurah", href: "/products?sort=price-asc" },
    ],
  },
  {
    title: "Akun & Pesanan",
    links: [
      { label: "Profil Saya", href: "/profile" },
      { label: "Riwayat Pesanan", href: "/profile?tab=orders" },
      { label: "Keranjang Belanja", href: "/cart" },
      { label: "Daftar Keinginan", href: "/wishlist" },
    ],
  },
  {
    title: "Bantuan & Informasi",
    links: [
      { label: "Halaman Utama", href: "/" },
      { label: "Pertanyaan Umum (FAQ)", href: "/#faq" },
      { label: "Masuk / Daftar Member", href: "/auth/login" },
    ],
  },
];

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "https://tiktok.com",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-1.01-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
];

export default function Footer({
  className = "",
  brandName = "JOVIQUE",
  tagline = "Official Online Store",
}: FooterProps) {
  const [expandedSection, setExpandedSection] = useState<number | null>(0);

  const toggleSection = (index: number) => {
    setExpandedSection(expandedSection === index ? null : index);
  };

  return (
    <footer
      className={`relative w-full bg-[#071324] text-[#E2E8F0] border-t border-[#1E293B] ${className}`}
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">
        Navigasi Footer {brandName}
      </h2>

      {/* Subtle architectural cobalt top accent hairline */}
      <div
        className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#1474ED]/60 to-transparent"
        aria-hidden="true"
      />

      {/* Main Directory */}
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Identity */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block group">
              <span className="font-extrabold text-2xl sm:text-3xl tracking-[0.24em] uppercase text-white group-hover:text-[#93C5FD] transition-colors block leading-none">
                {brandName}
              </span>
              <span className="block text-[9px] uppercase tracking-[0.38em] text-[#60A5FA] mt-1.5 font-bold">
                {tagline}
              </span>
            </Link>

            <p className="text-[13px] text-[#94A3B8] leading-relaxed max-w-sm">
              Rumah mode kontemporer Jovique menghadirkan koleksi busana dan aksesori eksklusif dengan material pilihan, jahitan presisi, dan layanan langsung dari toko resmi.
            </p>

            {/* Social Channels */}
            <div className="space-y-2.5 pt-1">
              <span className="text-[11px] uppercase tracking-[0.14em] text-[#94A3B8] block font-semibold">
                Kanal Resmi
              </span>
              <div className="flex items-center gap-2.5">
                {SOCIAL_LINKS.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Kunjungi ${soc.name} Jovique Official`}
                    className="w-10 h-10 rounded-xl bg-[#0D1E38] border border-[#1E3A5F] flex items-center justify-center text-[#CBD5E1] hover:text-white hover:bg-[#1474ED] hover:border-[#1474ED] transition-colors duration-200"
                  >
                    {soc.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Directory Columns */}
          <div className="lg:col-span-8 grid grid-cols-1 lg:grid-cols-3 gap-2 lg:gap-8">
            {NAV_SECTIONS.map((section, sIndex) => {
              const isOpen = expandedSection === sIndex;
              return (
                <div
                  key={section.title}
                  className="border-b lg:border-b-0 border-[#1E293B] pb-2 lg:pb-0"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(sIndex)}
                    className="w-full min-h-[44px] lg:min-h-0 lg:cursor-default flex items-center justify-between text-left py-2 lg:py-0 cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-white">
                      {section.title}
                    </h3>
                    <svg
                      className={`w-4 h-4 text-[#94A3B8] lg:hidden transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#60A5FA]" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  <ul
                    className={`mt-1 lg:mt-4 space-y-2 pb-3 lg:pb-0 ${
                      isOpen ? "block" : "hidden lg:block"
                    }`}
                  >
                    {section.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="group inline-flex items-center gap-2 text-[13px] text-[#CBD5E1] hover:text-white transition-colors duration-150 py-1"
                        >
                          <span className="group-hover:translate-x-0.5 transition-transform duration-150">
                            {link.label}
                          </span>
                          {link.badge && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-[#0D1E38] text-[#93C5FD] border border-[#1E3A5F] font-semibold">
                              {link.badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Legal & Trust Strip */}
      <div className="border-t border-[#1E293B] bg-[#040B14] py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-xs text-[#94A3B8]">
            © 2026 <strong className="text-white font-semibold">Jovan Sebastian William</strong>. Seluruh hak cipta dilindungi.
          </p>
          <p className="text-[11px] text-[#94A3B8] flex items-center gap-1.5">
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
                d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
              />
            </svg>
            <span>Dilindungi enkripsi SSL 256-bit</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
