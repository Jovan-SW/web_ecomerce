import React, { Suspense } from "react";
import type { Metadata } from "next";
import CheckoutClient from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Simulasi Pembayaran | Jovique Official Store",
  description:
    "Selesaikan pesanan busana eksklusif Jovique dengan simulasi pembayaran aman menggunakan E-Wallet, Virtual Account Bank, atau QRIS.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-shimmer">
          <div className="h-8 bg-[#E2E8F0] rounded-lg w-56 mb-3" />
          <div className="h-4 bg-[#F1F5F9] rounded-lg w-80 max-w-full mb-8" />
          <div className="grid lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 h-96 bg-white border border-[#E2E8F0] rounded-2xl" />
            <div className="lg:col-span-4 h-96 bg-white border border-[#E2E8F0] rounded-2xl" />
          </div>
        </div>
      }
    >
      <CheckoutClient />
    </Suspense>
  );
}
