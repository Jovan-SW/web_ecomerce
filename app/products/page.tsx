import React, { Suspense } from "react";
import type { Metadata } from "next";
import ProductsClient from "./ProductsClient";
import { ProductGridSkeleton } from "@/components";
import { getProducts, getAllCategories, parseProductSortOption } from "@/services";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Koleksi Busana & Produk Lengkap | Jovique Official Store",
  description:
    "Katalog lengkap pakaian pria & wanita Jovique Official. Temukan kemeja kasual, jaket outerwear, celana formal, dan kaos katun premium dengan jaminan originalitas & diskon spesial.",
  keywords: [
    "katalog busana jovique",
    "baju pria wanita original",
    "beli kemeja online",
    "jaket outerwear branded",
    "celana formal modern",
    "toko fashion online indonesia",
    "koleksi busana jovique",
  ],
  alternates: {
    canonical: "/products",
  },
  openGraph: {
    title: "Koleksi Lengkap Fashion Pria & Wanita | Jovique Official Store",
    description:
      "Jelajahi seluruh koleksi busana eksklusif Jovique Official. Material premium, desain kontemporer, dan gratis ongkir ke seluruh Indonesia.",
    url: "/products",
    type: "website",
  },
};

interface PageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ProductsPage(props: PageProps) {
  const searchParams = (await props.searchParams) || {};
  const query = typeof searchParams.q === "string" ? searchParams.q : "";
  const category =
    typeof searchParams.category === "string" ? searchParams.category : "all";
  const sort = parseProductSortOption(
    typeof searchParams.sort === "string" ? searchParams.sort : null
  );

  const [productsResponse, categories] = await Promise.all([
    getProducts({ limit: 100 }).catch(() => ({
      data: [],
      totalCount: 0,
      page: 1,
      limit: 100,
      totalPages: 0,
      hasMore: false,
    })),
    getAllCategories().catch(() => []),
  ]);

  const initialProducts = productsResponse?.data || [];

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-10">
          <div className="max-w-[1600px] mx-auto">
            <ProductGridSkeleton count={8} showHeader={true} />
          </div>
        </div>
      }
    >
      <ProductsClient
        initialProducts={initialProducts}
        categories={categories}
        initialQuery={query}
        initialCategory={category}
        initialSort={sort}
      />
    </Suspense>
  );
}
