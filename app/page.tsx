import React from "react";
import Link from "next/link";
import { HeroSlider, ProductGrid, HomeFaq, Button, ScrollReveal } from "@/components";
import { getActiveBanners, getProducts } from "@/services";

export const revalidate = 60;

const QUICK_CATEGORIES = [
  {
    name: "T-Shirts",
    caption: "Katun premium harian",
    href: "/products?category=t-shirts-polos",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.5 4.5 3 8l2.5 2 1.5-1V20h10V9l1.5 1L21 8l-3.5-3.5-2.5 1a3 3 0 0 1-6 0l-2.5-1Z" />
      </svg>
    ),
  },
  {
    name: "Shirts & Flannel",
    caption: "Kasual hingga formal",
    href: "/products?category=shirts-flannels",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 4h8l4 4-2.5 2.5L16 9v11H8V9l-1.5 1.5L4 8l4-4Zm4 0v16m0-12-2.5-2m2.5 2 2.5-2" />
      </svg>
    ),
  },
  {
    name: "Outerwear",
    caption: "Siluet berstruktur",
    href: "/products?category=jackets-outerwear",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 4h10l3.5 5-2 2.5L17 10v10H7V10l-1.5 1.5L3.5 9 7 4Zm5 0v16M9 13h1.5M13.5 13H15" />
      </svg>
    ),
  },
  {
    name: "Pants & Denim",
    caption: "Potongan presisi",
    href: "/products?category=pants-denim",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 4h10l1 16h-4.5L12 11.5 10.5 20H6L7 4Zm0 4h10" />
      </svg>
    ),
  },
  {
    name: "Footwear",
    caption: "Langkah berkarakter",
    href: "/products?category=footwear-sandals",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16.5V10l3.5 1.5c1.5.6 3.2.2 4.3-1l1-1 3.7 3.7c1 .9 2.1 1.3 3.5 1.5V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2.5Z" />
      </svg>
    ),
  },
  {
    name: "Accessories",
    caption: "Sentuhan akhir elegan",
    href: "/products?category=accessories-headwear",
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.75">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z" />
      </svg>
    ),
  },
];

const TRUST_SIGNALS = [
  {
    label: "Bebas Ongkir se-Indonesia",
    icon: (
      <svg className="w-4 h-4 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
      </svg>
    ),
  },
  {
    label: "100% Orisinal Jovique",
    icon: (
      <svg className="w-4 h-4 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
      </svg>
    ),
  },
  {
    label: "Transaksi Terenkripsi",
    icon: (
      <svg className="w-4 h-4 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
      </svg>
    ),
  },
  {
    label: "Garansi Retur 7 Hari",
    icon: (
      <svg className="w-4 h-4 text-[#1474ED]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
      </svg>
    ),
  },
];

export default async function Home() {
  const [banners, productsResponse] = await Promise.all([
    getActiveBanners().catch(() => []),
    getProducts({ limit: 10, sortBy: "rating" }).catch(() => ({
      data: [],
      totalCount: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
      hasMore: false,
    })),
  ]);

  const topProducts = productsResponse?.data || [];

  return (
    <main className="min-h-screen bg-warm-canvas ambient-glow-mesh relative">
      {/* =========================================================================
          1. HERO SLIDER UTAMA
          ========================================================================= */}
      <HeroSlider initialBanners={banners} />

      {/* =========================================================================
          2. QUICK CATEGORY DISCOVERY STRIP
          ========================================================================= */}
      <section
        aria-label="Jelajahi berdasarkan kategori"
        className="border-b border-[#E2E8F0] bg-white"
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
            {QUICK_CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="group flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-white hover:border-[#1474ED]/50 hover:shadow-[0_8px_20px_-8px_rgba(11,37,69,0.12)] transition-[background-color,border-color,box-shadow] duration-200"
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-white border border-[#E2E8F0] text-[#0B2545] group-hover:bg-[#0B2545] group-hover:border-[#0B2545] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200">
                  {cat.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-[13px] font-semibold text-[#0B1324] group-hover:text-[#1474ED] transition-colors leading-snug">
                    {cat.name}
                  </p>
                  <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                    {cat.caption}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. SECTION: PRODUK TERPOPULER & REKOMENDASI
          ========================================================================= */}
      <section
        className="py-16 sm:py-22 lg:py-24 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10"
        aria-labelledby="featured-products-heading"
      >
        <ScrollReveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-5 pb-6 border-b border-[#E2E8F0]">
            <div className="max-w-2xl">
              <h2
                id="featured-products-heading"
                className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#0B1324] tracking-[-0.025em] leading-[1.15]"
              >
                Koleksi Paling Diminati
              </h2>
              <p className="text-sm sm:text-[15px] text-[#475569] mt-2.5 leading-relaxed">
                Pilihan busana dan aksesori terfavorit dengan material pilihan serta jahitan presisi untuk menyempurnakan gaya harian Anda.
              </p>
            </div>

            <Link href="/products" className="shrink-0 self-start md:self-end">
              <Button
                variant="outline"
                size="md"
                rightIcon={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                }
              >
                Lihat Semua Koleksi
              </Button>
            </Link>
          </div>
        </ScrollReveal>

        <ProductGrid
          products={topProducts}
          staggerReveal={true}
          loadingCount={10}
          emptyTitle="Koleksi Rekomendasi Sedang Dipersiapkan"
          emptyMessage="Daftar koleksi terpopuler sedang diperbarui. Silakan jelajahi katalog lengkap Jovique."
        />

        {/* Bottom CTA & Architectural Trust Bar */}
        <ScrollReveal direction="up" delay={100}>
          <div className="mt-14 sm:mt-16 pt-10 border-t border-[#E2E8F0] flex flex-col items-center text-center gap-6">
            <Link href="/products">
              <Button
                variant="primary"
                size="lg"
                className="px-8"
                rightIcon={
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                  </svg>
                }
              >
                Jelajahi Seluruh Koleksi Jovique
              </Button>
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 w-full max-w-5xl pt-2">
              {TRUST_SIGNALS.map((item) => (
                <div
                  key={item.label}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-medium text-[#334155] whitespace-nowrap"
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* =========================================================================
          4. SECTION: KEUNGGULAN JOVIQUE & FAQ
          ========================================================================= */}
      <HomeFaq />
    </main>
  );
}
