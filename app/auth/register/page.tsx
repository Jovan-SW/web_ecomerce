import { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components";

export const metadata: Metadata = {
  title: "Daftar Akun Baru | Jovique Official Store",
  description:
    "Daftar akun member baru di Jovique. Nikmati akses koleksi eksklusif, jaminan produk original, dan pengiriman cepat.",
};

export default function RegisterPage() {
  return (
    <main className="min-h-[calc(100vh-80px)] flex items-center justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC]">
      <Suspense
        fallback={
          <div className="w-full max-w-5xl min-h-[600px] rounded-2xl sm:rounded-3xl bg-white border border-[#E2E8F0] overflow-hidden grid grid-cols-1 lg:grid-cols-12 animate-shimmer">
            <div className="hidden lg:block lg:col-span-5 bg-[#0B2545]/10" />
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
              <div className="h-11 rounded-xl bg-[#F1F5F9]" />
              <div className="h-7 w-48 rounded-lg bg-[#E2E8F0]" />
              <div className="h-12 rounded-xl bg-[#F1F5F9]" />
              <div className="h-12 rounded-xl bg-[#F1F5F9]" />
              <div className="h-12 rounded-xl bg-[#E2E8F0]" />
            </div>
          </div>
        }
      >
        <AuthCard initialMode="register" />
      </Suspense>
    </main>
  );
}
