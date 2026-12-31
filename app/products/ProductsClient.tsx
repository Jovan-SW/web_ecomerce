"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SearchBar, ProductGrid, Button } from "@/components";
import type { ProductWithDetails, Category } from "@/types/database";
import { parseProductSortOption, type ProductSortOption } from "@/services/products";
import {
  searchProducts,
  shouldSyncSearchInputFromUrl,
  DEFAULT_TRENDING_KEYWORDS,
} from "@/utils/search";

export interface ProductsClientProps {
  initialProducts: ProductWithDetails[];
  categories: Category[];
  initialQuery?: string;
  initialCategory?: string;
  initialSort?: ProductSortOption;
}

const TRENDING_KEYWORDS = DEFAULT_TRENDING_KEYWORDS;

const SORT_OPTIONS: { value: ProductSortOption; label: string }[] = [
  { value: "newest", label: "Terbaru" },
  { value: "price-asc", label: "Harga: Termurah" },
  { value: "price-desc", label: "Harga: Tertinggi" },
  { value: "rating", label: "Rating Tertinggi" },
  { value: "name-asc", label: "Nama (A–Z)" },
];

export default function ProductsClient({
  initialProducts,
  categories,
  initialQuery = "",
}: ProductsClientProps) {
  const searchParams = useSearchParams();
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selfDispatchedQueriesRef = useRef<Map<string, number>>(new Map());

  const urlQuery = searchParams.get("q") ?? "";
  const selectedCategory = searchParams.get("category") || "all";
  const selectedSort = parseProductSortOption(searchParams.get("sort"), "newest");

  const [searchQuery, setSearchQuery] = useState(urlQuery || initialQuery);
  const currentInputRef = useRef<string>(searchQuery);
  currentInputRef.current = searchQuery;

  useEffect(() => {
    if (
      shouldSyncSearchInputFromUrl({
        urlQuery,
        currentInput: currentInputRef.current,
        selfDispatchedQueries: selfDispatchedQueriesRef.current,
        hasPendingDebounce: debounceTimerRef.current !== null,
      })
    ) {
      setSearchQuery(urlQuery);
    }
  }, [urlQuery]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const updateUrlParams = (newQuery: string, newCat: string, newSort: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const baseSearch =
      typeof window !== "undefined"
        ? window.location.search
        : searchParams.toString();
    const currentWindowQ = new URLSearchParams(baseSearch).get("q") ?? "";

    const params = new URLSearchParams(baseSearch);
    const trimmedQuery = newQuery.trim();

    if (trimmedQuery) params.set("q", trimmedQuery);
    else params.delete("q");

    if (newCat && newCat !== "all") params.set("category", newCat);
    else params.delete("category");

    if (newSort && newSort !== "newest") params.set("sort", newSort);
    else params.delete("sort");

    const queryString = params.toString();
    const newPath = queryString ? `/products?${queryString}` : "/products";

    if (trimmedQuery !== currentWindowQ) {
      selfDispatchedQueriesRef.current.set(trimmedQuery, Date.now() + 4000);
    }

    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", newPath);
    }
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      updateUrlParams(val, selectedCategory, selectedSort);
    }, 300);
  };

  const handleSearchSubmit = (val: string) => {
    setSearchQuery(val);
    updateUrlParams(val, "all", selectedSort);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    updateUrlParams("", selectedCategory, selectedSort);
  };

  const handleCategorySelect = (slug: string) => {
    updateUrlParams(searchQuery, slug, selectedSort);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sortVal = parseProductSortOption(e.target.value, "newest");
    updateUrlParams(searchQuery, selectedCategory, sortVal);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    updateUrlParams("", "all", "newest");
  };

  const categoryCounts = useMemo(() => {
    const baseList =
      searchQuery.trim() !== ""
        ? searchProducts(initialProducts, searchQuery)
        : initialProducts;

    const counts: Record<string, number> = { all: baseList.length };
    baseList.forEach((prod) => {
      const slug = prod.category?.slug;
      if (slug) counts[slug] = (counts[slug] || 0) + 1;
    });
    return counts;
  }, [initialProducts, searchQuery]);

  const filteredProducts = useMemo(() => {
    let result =
      searchQuery.trim() !== ""
        ? searchProducts(initialProducts, searchQuery)
        : [...initialProducts];

    if (selectedCategory !== "all") {
      result = result.filter((prod) => prod.category?.slug === selectedCategory);
    }

    if (selectedSort !== "newest" || !searchQuery.trim()) {
      switch (selectedSort) {
        case "price-asc":
          result.sort((a, b) => a.price - b.price);
          break;
        case "price-desc":
          result.sort((a, b) => b.price - a.price);
          break;
        case "rating":
          result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
        case "name-asc":
          result.sort((a, b) => a.name.localeCompare(b.name, "id"));
          break;
        case "newest":
        default:
          result.sort((a, b) => {
            if (!a.created_at || !b.created_at) return 0;
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
          });
          break;
      }
    }

    return result;
  }, [initialProducts, selectedCategory, searchQuery, selectedSort]);

  const hasActiveFilters = searchQuery.trim() !== "" || selectedCategory !== "all";
  const activeCategoryName = categories.find((c) => c.slug === selectedCategory)?.name;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 sm:pb-24">
      {/* =========================================================================
          1. CATALOG HEADER & BREADCRUMB
          ========================================================================= */}
      <section className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-7 sm:pt-10 pb-7 sm:pb-9">
          <nav aria-label="Breadcrumb" className="mb-3.5">
            <ol className="flex items-center gap-2 text-xs text-[#64748B]">
              <li>
                <Link href="/" className="hover:text-[#0B2545] transition-colors">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#0B1324] font-semibold" aria-current="page">
                Koleksi Jovique
              </li>
            </ol>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold text-[#0B1324] tracking-[-0.025em] leading-[1.15]">
                {activeCategoryName || "Koleksi Eksklusif Jovique"}
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#475569] leading-relaxed">
                Temukan rangkaian busana dan aksesori pilihan dengan siluet modern dan material berkualitas tinggi untuk gaya harian Anda.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-[#475569] shrink-0">
              <span className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] font-semibold tabular-nums text-[#0B1324]">
                {filteredProducts.length} Koleksi
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. SEARCH & FILTER WORKSPACE
          ========================================================================= */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8">
        {/* Search Surface */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-[0_1px_2px_rgba(11,19,36,0.03)]">
          <SearchBar
            size="md"
            value={searchQuery}
            onChange={handleSearchChange}
            onSearch={handleSearchSubmit}
            onClear={handleClearSearch}
            placeholder="Cari busana, kemeja, jaket, celana, atau aksesori Jovique..."
            showTrending={true}
            trendingKeywords={TRENDING_KEYWORDS}
            className="w-full"
          />
        </div>

        {/* Mobile Category Filter Strip */}
        <div className="lg:hidden mt-5 space-y-2.5 pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B2545]">
              Kategori
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-[#1474ED] hover:underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => handleCategorySelect("all")}
              className={`shrink-0 min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                selectedCategory === "all"
                  ? "bg-[#0B2545] text-white"
                  : "bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#0B2545]"
              }`}
            >
              Semua ({categoryCounts.all || 0})
            </button>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.slug;
              const count = categoryCounts[cat.slug] || 0;
              return (
                <button
                  key={`mob-cat-${cat.id}`}
                  type="button"
                  onClick={() => handleCategorySelect(cat.slug)}
                  className={`shrink-0 min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                    isSelected
                      ? "bg-[#0B2545] text-white"
                      : "bg-white border border-[#E2E8F0] text-[#334155] hover:border-[#0B2545]"
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-Column Layout: Desktop Sidebar + Main Catalog */}
        <div className="mt-6 sm:mt-8 flex flex-col lg:flex-row items-start gap-8">
          {/* DESKTOP SIDEBAR */}
          <aside className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-24">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-[0_1px_2px_rgba(11,19,36,0.03)] space-y-6">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#F1F5F9]">
                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                    stroke="currentColor"
                    className="w-4 h-4 text-[#0B2545]"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75"
                    />
                  </svg>
                  <h2 className="text-sm font-bold text-[#0B1324]">Filter Koleksi</h2>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-[#1474ED] hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Categories */}
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#64748B] font-bold mb-2.5 px-1">
                  Kategori
                </p>

                <button
                  type="button"
                  onClick={() => handleCategorySelect("all")}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-colors cursor-pointer text-left ${
                    selectedCategory === "all"
                      ? "bg-[#0B2545] text-white font-semibold"
                      : "text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0B1324]"
                  }`}
                >
                  <span>Semua Koleksi</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-md font-mono tabular-nums ${
                      selectedCategory === "all"
                        ? "bg-white/15 text-white"
                        : "bg-[#F1F5F9] text-[#475569]"
                    }`}
                  >
                    {categoryCounts.all || 0}
                  </span>
                </button>

                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat.slug;
                  const count = categoryCounts[cat.slug] || 0;

                  return (
                    <button
                      key={`side-cat-${cat.id}`}
                      type="button"
                      onClick={() => handleCategorySelect(cat.slug)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] transition-colors cursor-pointer text-left ${
                        isSelected
                          ? "bg-[#0B2545] text-white font-semibold"
                          : "text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0B1324]"
                      }`}
                    >
                      <span className="truncate pr-2">{cat.name}</span>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-md font-mono tabular-nums shrink-0 ${
                          isSelected
                            ? "bg-white/15 text-white"
                            : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Sort List */}
              <div className="pt-4 border-t border-[#F1F5F9] space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#64748B] font-bold mb-2 px-1">
                  Urutkan
                </p>
                {SORT_OPTIONS.map((opt) => {
                  const isSortActive = selectedSort === opt.value;
                  return (
                    <button
                      key={`side-sort-${opt.value}`}
                      type="button"
                      onClick={() => updateUrlParams(searchQuery, selectedCategory, opt.value)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer text-left ${
                        isSortActive
                          ? "text-[#0B2545] font-semibold bg-[#EFF6FF]"
                          : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0B1324]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isSortActive && (
                        <svg className="w-4 h-4 text-[#1474ED] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* MAIN PRODUCT RESULTS */}
          <div className="flex-1 min-w-0 w-full">
            {/* Results Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2 flex-wrap text-xs sm:text-[13px] text-[#475569]">
                <span className="tabular-nums">
                  Menampilkan{" "}
                  <strong className="text-[#0B1324] font-semibold">
                    {filteredProducts.length}
                  </strong>{" "}
                  dari {initialProducts.length} produk
                </span>

                {searchQuery.trim() && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#0B2545] font-medium text-xs">
                    <span>&ldquo;{searchQuery.trim()}&rdquo;</span>
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Hapus kata kunci"
                      className="text-[#64748B] hover:text-rose-600 cursor-pointer"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}

                {selectedCategory !== "all" && activeCategoryName && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B2545]/8 border border-[#0B2545]/15 text-[#0B2545] font-medium text-xs">
                    <span>{activeCategoryName}</span>
                    <button
                      type="button"
                      onClick={() => handleCategorySelect("all")}
                      aria-label="Hapus filter kategori"
                      className="text-[#64748B] hover:text-rose-600 cursor-pointer"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </span>
                )}
              </div>

              {/* Sort Select */}
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="product-sort-select"
                  className="text-xs text-[#64748B] font-medium shrink-0"
                >
                  Urutkan:
                </label>
                <div className="relative">
                  <select
                    id="product-sort-select"
                    value={selectedSort}
                    onChange={handleSortChange}
                    className="appearance-none h-10 bg-white border border-[#E2E8F0] rounded-xl pl-3.5 pr-8 text-xs font-semibold text-[#0B1324] hover:border-[#CBD5E1] focus:outline-none focus:border-[#1474ED] cursor-pointer transition-colors"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-[#64748B]">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                      <path
                        fillRule="evenodd"
                        d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Grid or Empty State */}
            <div className="mt-6">
              {filteredProducts.length > 0 ? (
                <ProductGrid
                  products={filteredProducts}
                  staggerReveal={true}
                  className="!grid-cols-2 md:!grid-cols-3 lg:!grid-cols-3 xl:!grid-cols-4 gap-3 sm:gap-5"
                />
              ) : (
                <div className="py-16 sm:py-20 px-6 text-center bg-white rounded-2xl border border-[#E2E8F0] max-w-xl mx-auto">
                  <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#1474ED] flex items-center justify-center mx-auto mb-5">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="11" cy="11" r="7" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-[#0B1324] tracking-tight mb-2">
                    Tidak Ada Koleksi yang Cocok
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed mb-6">
                    {searchQuery.trim() ? (
                      <>
                        Kami tidak menemukan produk untuk kata kunci &ldquo;
                        <strong className="text-[#0B1324] font-semibold">
                          {searchQuery}
                        </strong>
                        &rdquo;. Coba kata kunci populer di bawah ini atau tampilkan seluruh koleksi.
                      </>
                    ) : (
                      "Belum ada produk untuk kategori ini. Silakan jelajahi kategori Jovique lainnya."
                    )}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                    {DEFAULT_TRENDING_KEYWORDS.slice(0, 5).map((kw) => (
                      <button
                        key={`empty-sugg-${kw}`}
                        type="button"
                        onClick={() => handleSearchSubmit(kw)}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] hover:border-[#1474ED] hover:text-[#1474ED] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>

                  <Button variant="primary" size="md" onClick={handleResetFilters}>
                    Tampilkan Semua Koleksi ({initialProducts.length})
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
