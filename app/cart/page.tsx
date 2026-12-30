import React, { Suspense } from "react";
import type { Metadata } from "next";
import CartClient from "./CartClient";

export const metadata: Metadata = {
  title: "Keranjang Belanja | Jovique Official Store",
  description:
    "Periksa dan kelola item pilihan busana eksklusif Anda di keranjang belanja resmi Jovique sebelum melanjutkan ke proses pembayaran.",
};

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-shimmer">
          <div className="h-8 bg-[#E2E8F0] rounded-lg w-48 mb-3" />
          <div className="h-4 bg-[#F1F5F9] rounded-lg w-72 mb-8" />
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-4">
              <div className="h-32 bg-white border border-[#E2E8F0] rounded-2xl" />
              <div className="h-32 bg-white border border-[#E2E8F0] rounded-2xl" />
            </div>
            <div className="lg:col-span-4 h-72 bg-white border border-[#E2E8F0] rounded-2xl" />
          </div>
        </div>
      }
    >
      <CartClient />
    </Suspense>
  );
}
